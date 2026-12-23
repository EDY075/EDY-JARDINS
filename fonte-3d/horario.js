import * as THREE from 'three'

const {lerp,smoothstep}=THREE.MathUtils
const tint=new THREE.Color()

export function interiorLights(group,floor){
  const points=[[6.6,-4.14,3.12],[5.32,floor===18?-.65:.73,3.52],[-6.38,.62,2.45],[-2.65,-4.2,2.57],[-1.72,1.31,2.43],[-7.1,-4.15,2.9],[1.5,-4.08,2.75],
    [floor===18?-1.26:5.46,floor===18?3.8:4.84,2.6]]
  return points.map(([x,z,power],i)=>{
    const lamp=new THREE.PointLight(0xffdfad,0,4.6)
    lamp.position.set(x,2.08,z)
    group.add(lamp)
    return {lamp,power,evening:i===points.length-1}
  })
}

// Arco ilustrativo sobre a fachada envidraçada. A câmera permanece independente.
export function illuminate({renderer,sun,ambient,lamps,sky,finish}){
  const hour=window.EDYLight.hour
  const walk=!!sky,original=hour===null
  const time=hour??(document.querySelector('#inicio.noite')?19:17)
  const arc=original?null:window.EDYLight.solar(time)
  const high=arc?.altitude??0
  const dusk=arc?.dusk??Number(time===19)
  const low=original?0:1-smoothstep(high,0,.83)
  const warmth=original?0:low*(1-dusk)
  const mix=(a,b)=>lerp(a,b,dusk)
  function tone(color,day,noon,amber,night){
    color.setHex(day).lerp(tint.setHex(noon),high)
      .lerp(tint.setHex(amber),warmth).lerp(tint.setHex(night),dusk)
  }
  if(original)sun.position.set(...(walk?[-6.8,4.25,19]:[-7,14,8]))
  else {
    // O disco, a projeção de sombras e o reflexo usam o mesmo vetor no espaço.
    const bearing=.92*(1-2*arc.phase)
    const elevation=.074+high*.81-.23*smoothstep(time,17.38,18.56)
    sun.position.setFromSphericalCoords(22,Math.PI/2-elevation,bearing)
  }
  tone(sun.color,walk?0xffda9a:0xfff3da,0xfff7de,0xffb270,walk?0xaccbff:0xc4d9ff)
  sun.intensity=mix(walk?2.66+high*.53:1.75+high*.34,walk?.39:.86)
  if(arc){
    const aboveHorizon=smoothstep(sun.position.y,0,1.6)
    sun.intensity*=arc.visibility*aboveHorizon*(.65+.35*smoothstep(high,0,.28))
  }
  tone(ambient.color,walk?0xfff5ed:0xfff9f0,0xe3f1ff,0xffecdf,walk?0xc6d3ff:0xc6d9ff)
  tone(ambient.groundColor,walk?0xdebd9b:0xd5c4b1,0xe4d7c6,0xe3ab80,walk?0xe4b284:0xd8a878)
  ambient.intensity=mix((walk?1.55:1.8)+.22*high-.22*low,walk?.93:1.23)
  if(arc)ambient.intensity+=(walk?.11:.24)*(1-arc.visibility)
  for(const {lamp,power,evening} of lamps){
    lamp.intensity=power*mix(walk?.66-.25*high:0,1.48)*(evening?dusk:1)
    lamp.color.setHex(0xffdfad).lerp(tint.setHex(0xffcc94),dusk)
    lamp.distance=mix(4.6,5.4)
  }
  if(walk){
    sky.solarDirection.value.copy(sun.position).normalize()
    sky.solarPower.value=arc?.visibility??0
    sky.night.value=dusk
    sky.daylight.value=high
    sky.sunset.value=warmth
    finish.warmth.value=mix(.69-.24*high,1.14)
    finish.opening.value=mix(.23+.075*high,.015)
  }
  renderer.shadowMap.needsUpdate=true
}

// Os diálogos cobertos recebem a última hora apenas quando voltam à frente.
export function observeClock(dialog,update){
  const covers=dialog.id==='unit'?['tour','walk']:['tour']
  const overlays=covers.map(id=>document.getElementById(id))
  let pending=false
  function refresh(){
    if(pending && dialog.open && !overlays.some(el=>el.open)){
      pending=false
      update()
    }
  }
  const stop=window.EDYLight.subscribe(()=>{pending=true;refresh()})
  const observer=new MutationObserver(refresh)
  for(const el of overlays)observer.observe(el,{attributes:true,attributeFilter:['open']})
  return ()=>{observer.disconnect();stop()}
}
