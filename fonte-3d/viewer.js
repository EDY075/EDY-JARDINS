import * as THREE from 'three'
import { createModel } from './model.js'
import { interiorLights, illuminate, observeClock } from './horario.js'
import { startWalk } from './walk.js'

const clamp = THREE.MathUtils.clamp
const motion = window.WedgeMotion
const home = { yaw: Math.atan2(6,24), pitch: .746, zoom: 1, x: 0, y: 0 }
const view = { ...home }, goal = { ...home }
const properties = Object.keys(home)
const pointers = new Map()
const focus = new THREE.Vector3(0,.87,0)
const point = new THREE.Vector3()
const camera = new THREE.OrthographicCamera(-1,1,1,-1,.5,90)
const scene = new THREE.Scene()
const host = document.getElementById('canvas')
let renderer, model, report, current, shadow, lamps, stopClock
const sun = new THREE.DirectionalLight()
const ambient = new THREE.HemisphereLight()
let width = 0, height = 0, raf = 0, last = 0, active = false
let top = false, previousPitch = home.pitch, timer

function init(){
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!context) throw new Error('WebGL 2 indisponível')
  renderer = new THREE.WebGLRenderer({canvas, context, alpha:true, antialias:true})
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  sun.position.set(-7,14,8)
  sun.castShadow = true
  const size = context.getParameter(context.MAX_TEXTURE_SIZE) < 4096 ? 1024 : 2048
  sun.shadow.mapSize.set(size,size)
  sun.shadow.normalBias = .015
  sun.shadow.bias = -.0003
  sun.shadow.radius = 2
  Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:40})
  sun.shadow.camera.updateProjectionMatrix()
  scene.add(sun,ambient)

  // Sombra difusa da base sobre o fundo transparente.
  shadow = new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v; void main(){vec2 d=max(abs(v-.5)-vec2(.35,.30),vec2(0.));gl_FragColor=vec4(.01,.018,.025,.58*exp(-225.*dot(d,d)));}'
  }))
  shadow.rotation.x = -Math.PI/2
  shadow.renderOrder = -1
  scene.add(shadow)
  Object.assign(canvas.style,{width:'100%',height:'100%',display:'block',touchAction:'none',cursor:'grab'})
  host.replaceChildren(canvas)
  canvas.oncontextmenu = e => e.preventDefault()
  canvas.addEventListener('pointerdown', e=>{
    if(!active || pointers.size >= 2) return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    canvas.style.cursor='grabbing'
  })
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('lostpointercapture',e=>{
    pointers.delete(e.pointerId)
    if(!pointers.size) canvas.style.cursor='grab'
  })
  canvas.addEventListener('wheel',e=>{
    if(!active) return
    e.preventDefault()
    const delta = e.deltaY * (e.deltaMode===1 ? 16 : e.deltaMode===2 ? height : 1)
    magnify(Math.exp(clamp(-delta*.0018,-.5,.5)),e.offsetX-width/2,e.offsetY-height/2)
    request()
  },{passive:false})
  canvas.addEventListener('webglcontextrestored',()=>{
    renderer.shadowMap.enabled=true
    renderer.shadowMap.autoUpdate=false
    renderer.shadowMap.needsUpdate=true
    request()
  })
  new ResizeObserver(()=>{if(active && resize()) request()}).observe(host)
}

function resize(){
  const w=host.clientWidth, h=host.clientHeight
  if(!w || !h || (width===w && height===h)) return false
  width=w
  height=h
  const ratio=Math.min(window.devicePixelRatio||1,2.25,Math.sqrt(2500000/(w*h)))
  renderer.setDrawingBufferSize(w,h,ratio)
  return true
}

function request(){
  if(active && !raf) raf=requestAnimationFrame(draw)
}

function draw(time){
  raf=0
  if(!active || !width || !height) return
  const dt=last?clamp(time-last,1,50):16
  last=time
  const ease=motion.matches ? 1 : 1-Math.exp(-dt/(pointers.size ? 33 : 98))
  let moving=false
  for(const key of properties){
    const distance=goal[key]-view[key]
    if(Math.abs(distance)<.0003 || ease===1) view[key]=goal[key]
    else { view[key]+=distance*ease; moving=true }
  }
  // A projeção acompanha os limites da laje durante a rotação.
  const {yaw,pitch,zoom,x,y}=view
  const sy=Math.sin(yaw), cy=Math.cos(yaw), sp=Math.sin(pitch), cp=Math.cos(pitch)
  const depth=current===18?13:12.2
  const w=20.2*Math.abs(cy)+depth*Math.abs(sy)
  const h=(20.2*Math.abs(sy)+depth*Math.abs(cy))*sp+3*cp
  const factor=Math.max(w/width,h/height)/(.94*zoom)
  camera.position.set(sy*cp,sp,cy*cp).multiplyScalar(36).add(focus)
  camera.lookAt(focus)
  camera.left=(-.5-x)*width*factor
  camera.right=(.5-x)*width*factor
  camera.top=(.5+y)*height*factor
  camera.bottom=(-.5+y)*height*factor
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  report(model.points.map(p=>{
    point.copy(p).project(camera)
    return {x:(point.x+1)*width*.5,y:(1-point.y)*height*.5}
  }))
  if(moving) request()
  else last=0
}

function pan(dx=0,dy=0){
  const bound=(goal.zoom-1)*.48
  goal.x=clamp(goal.x+dx/width,-bound,bound)
  goal.y=clamp(goal.y+dy/height,-bound,bound)
}

function magnify(scale,x=0,y=0){
  const old=goal.zoom
  goal.zoom=clamp(old*scale,1,3.75)
  const bias=1-goal.zoom/old
  pan((x-goal.x*width)*bias,(y-goal.y*height)*bias)
}

function move(e){
  const p=pointers.get(e.pointerId)
  if(!p || !active) return
  const dx=e.clientX-p.x,dy=e.clientY-p.y
  if(pointers.size===2){
    const other=[...pointers.values()].find(v=>v!==p)
    const bounds=host.getBoundingClientRect()
    const d=Math.max(1,Math.hypot(p.x-other.x,p.y-other.y))
    magnify(Math.hypot(e.clientX-other.x,e.clientY-other.y)/d,
      (p.x+other.x-width)/2-bounds.left,(p.y+other.y-height)/2-bounds.top)
    pan(dx/2,dy/2)
  }else if(e.shiftKey || e.buttons===2 || (top && goal.zoom>1)){
    pan(dx,dy)
  }else{
    goal.yaw-=dx*4.5/width
    if(!top) goal.pitch=clamp(goal.pitch+dy*2/height,.32,1.54)
  }
  p.x=e.clientX
  p.y=e.clientY
  request()
}

function adjust(action){
  if(!active) return
  switch(action){
    case 'out': magnify(1/1.3); break
    case 'in': magnify(1.3); break
    case 'spin': goal.yaw+=Math.PI/4; break
    case 'top':
      if(!top) previousPitch=goal.pitch
      top=!top
      goal.pitch=top ? Math.PI/2-.0001 : previousPitch
      goal.yaw=top ? Math.round(goal.yaw/(2*Math.PI))*2*Math.PI : goal.yaw+home.yaw
      goal.x=goal.y=0
      break
    case 'home':
      top=false
      view.yaw-=Math.round((view.yaw-home.yaw)/(2*Math.PI))*2*Math.PI
      Object.assign(goal,home)
      break
    default: return
  }
  request()
}

function release(){
  if(!model) return
  scene.remove(model.group)
  model.group.traverse(o=>{
    if(!o.isMesh) return
    o.material.map?.dispose()
    o.material.dispose()
    o.geometry.dispose()
  })
  lamps=null
  model=null
}

function show(floor,onPoints){
  clearTimeout(timer)
  if(!renderer) init()
  active=true
  top=false
  report=onPoints
  resize()
  floor=Number(floor)
  if(!model || current!==floor){
    release()
    current=floor
    model=createModel(floor)
    lamps=interiorLights(model.group,floor)
    scene.add(model.group)
    focus.z=floor===18?.4:0
    shadow.position.set(.12,-.39,focus.z+.15)
    shadow.scale.set(27,floor===18?19.8:19,1)
    renderer.shadowMap.needsUpdate=true
  }
  stopClock?.()
  const light=()=>illuminate({renderer,sun,ambient,lamps})
  light()
  stopClock=observeClock(host.closest('dialog'),()=>{light();request()})
  Object.assign(goal,home)
  Object.assign(view,home)
  if(!motion.matches) view.yaw-=.105
  cancelAnimationFrame(raf)
  last=0
  draw(performance.now())
}

function pause(){
  active=false
  stopClock?.()
  pointers.clear()
  cancelAnimationFrame(raf)
  raf=last=0
  report=null
  clearTimeout(timer)
  timer=setTimeout(()=>{
    release()
    if(renderer) {
      renderer.setDrawingBufferSize(1,1,1)
      width=height=0
    }
  },15000)
}

window.Wedge3D={show,adjust,pause}
window.WedgeWalk={startWalk}
