import { interiorLights, illuminate, observeClock } from './horario.js'
import { coat } from './revestimentos.js'
import * as THREE from 'three'
import { createModel } from './model.js'

const clamp = THREE.MathUtils.clamp
const eye = 1.49, height = 2.91
const pattern = Array.from({length:6},(_,k)=>[0,2,1,2,3,1].map(i=>i+4*k)).flat()

// Expande os cortes de alvenaria da planta, preservando os móveis.
function extendWalls(group,front,seam) {
  for (const mesh of group.children) {
    if (!['solid','glass'].includes(mesh.name)) continue
    const g=mesh.geometry, pos=g.attributes.position, idx=g.index.array
    const keep=[]
    for(let t=0;t<idx.length;){
      const start=idx[t]
      if (!pattern.every((v,i)=>idx[t+i]===start+v)) {
        keep.push(idx[t],idx[t+1],idx[t+2])
        t+=3
        continue
      }
      let lo=Infinity,hi=-Infinity,left=Infinity,right=-Infinity,back=Infinity,face=-Infinity
      for(let i=start;i<start+24;i++){
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
        lo=Math.min(lo,y); hi=Math.max(hi,y)
        left=Math.min(left,x); right=Math.max(right,x)
        back=Math.min(back,z); face=Math.max(face,z)
      }
      const z=(back+face)/2, d=face-back, w=right-left
      const window = (Math.abs(z-front)<.002 || Math.abs(z-seam)<.002) && d<.06 && hi<1.44
      const cap=lo>1.12 && Math.abs(hi-lo-.016)<.001 && Math.min(w,d)<.17
      if (!window && !cap) {
        const wall=lo<.001 && hi>1.12 && Math.min(w,d)>.098 && Math.min(w,d)<.16 && Math.max(w,d)>.4 && mesh.name==='solid'
        if(wall){
          for(let i=start;i<start+24;i++)if(pos.getY(i)>1)pos.setY(i,height)
        }
        for(let i=t;i<t+36;i++)keep.push(idx[i])
      }
      t+=36
    }
    g.setIndex(keep)
    if(mesh.name==='glass')mesh.material.opacity=.1
  }
}

// Agrupa revestimentos, perfis e iluminação de embutir.
function fitOut(group, floor, front, seam, edge){
  const stone=0xf2e8db,oak=0x936342,walnut=0x61402d,bronze=0x4e3b2e,white=0xfff2de
  const geometry=new THREE.BoxGeometry()
  const batches=new Map()
  function add(color,x,y,z,w,h,d,light=false){
    const key=light?'light':[oak,walnut,0x886044].includes(color)?'timber':color===bronze?'metal':'solid'
    if(!batches.has(key))batches.set(key,[])
    batches.get(key).push([color,x,y,z,w,h,d])
  }
  const line=(...v)=>add(0xffdb99,...v,true)
  const pent=floor===18
  // Forro com tabicas e sancas sobre a área social.
  const roof=pent?seam:edge
  add(stone,0,height+.075,(roof-6)/2,20,.15,6+roof)
  if(pent)add(stone,-6.9,height+.075,(front+seam)/2,6.2,.15,front-seam)
  for(const x of [-3.38,9.63]){
    add(bronze,x,height-.022,(seam-5.8)/2,.058,.047,seam+5.5)
    line(x,height-.05,(seam-5.8)/2,.019,.01,seam+5.42)
  }
  for(const z of [seam-.38,-5.48]){
    add(bronze,3.12,height-.021,z,12.93,.044,.056)
    line(3.12,height-.047,z,12.86,.012,.02)
  }
  for(const z of [-4.45,-1.02,.54])for(const x of [-8.94,-6,-2.18,.7,3.77,6.62,8.55]){
    add(bronze,x,height-.02,z,.099,.041,.099)
    line(x,height-.043,z,.075,.008,.075)
  }
  for(const [x,z,len] of [[floor>=13&&!pent?5.54:5.32,pent?-.35:1.10,2.04],[6.72,-3.28,3.34]]){
    for(const a of [-1,1])add(bronze,x+len*.33*a,2.48,z,.012,.85,.012)
    add(bronze,x,2.055,z,len,.05,.067)
    line(x,2.024,z,len-.045,.015,.047)
  }
  const pane=new THREE.PlaneGeometry()
  const glazing=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,
    vertexShader:`varying vec3 v; varying vec3 n;
      void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying vec3 v;varying vec3 n;
      void main(){float f=1.-abs(dot(normalize(n),normalize(v)));
        gl_FragColor=vec4(.63,.75,.78,.032+.19*f*f*f);}`})
  // Esquadrias abertas na direção do terraço.
  for(const [x1,x2,z,gap1,gap2] of [[-9.87,-3.81,front,-5.71,-4.39],[-3.79,9.87,seam,1.59,3.34]]){
    const x=(x1+x2)/2,w=x2-x1
    add(bronze,x,.016,z,w,.025,.053)
    add(bronze,x,2.845,z,w,.13,.083)
    for(const [a,b] of [[x1,gap1],[gap2,x2]]){
      const glass=new THREE.Mesh(pane,glazing)
      glass.position.set((a+b)/2,1.395,z)
      glass.scale.set(b-a,2.76,1)
      glass.renderOrder=3
      group.add(glass)
      const n=Math.ceil((b-a)/1.75)
      for(let j=0;j<=n;j++)add(bronze,a+(b-a)*j/n,1.39,z,.034,2.78,.051)
    }
    for(const sign of [-1,1]){
      const cx=sign<0?x1+.335:x2-.335
      add(walnut,cx,2.82,z-.17,.65,.12,.22)
      for(let j=0;j<11;j++)add(j%2?0xcbbba6:stone,cx+(j-5)*.058,1.39,z-.17+.027*Math.cos(j*2),.063,2.74,.072)
    }
  }
  if(pent)add(stone,-3.80,height/2,(front+seam)/2,.156,height,front-seam)
  // Painel de cabeceira e portas.
  for(let j=0;j<28;j++)add(j%2?oak:0x886044,-7.66+j*.094,1.32,-.361,.089,2.64,.076)
  line(-6.39,2.652,-.332,2.62,.021,.033)
  for(const [x,z,w] of [[-4.65,-.48,.76],[-8.96,-1.5,.89],[-4.56,-1.5,.89],...(floor>=13&&!pent?[[ -.16,-1.5,.89]]:[])]){
    add(stone,x,2.575,z,w+.07,.67,.125)
    add(walnut,x,2.23,z,w+.08,.04,.16)
    for(const s of [-1,1])add(walnut,x+s*w*.5,1.11,z,.041,2.22,.16)
  }
  // Díptico na parede lateral da suíte.
  for (const s of [-1,1]) {
    const z=.97+s*.295
    add(walnut,-7.717,1.58,z,.049,.91,.548)
    add(0xf5edda,-7.69,1.58,z,.009,.875,.51)
    add(s<0?0xa85b36:0x4e563e,-7.683,1.58-s*.108,z,.008,.45,.371)
    for(let j=0;j<8;j++)add(0xe3c18a,-7.677,1.58+s*.059,z+j*.033-.12,.007,.472,.009)
  }
  // Iluminação de bancada e detalhes da marcenaria.
  line(5.85,1.289,-5.505,4.49,.015,.031)
  add(stone,5.85,2.46,-5.67,4.49,.84,.51)
  add(walnut,8.81,2.46,-5.478,1.965,.84,.824)
  add(0xe8d7be,5.83,1.12,-5.83,4.43,.32,.04)
  for(let i=0;i<24;i++){
    const z=(pent?-.142:(seam-.535)/2)+(i-11.5)*.099
    add(oak,-3.73,2.24,z,.086,1.277,.087)
  }
  if(!pent){
    for(let j=0;j<24;j++)add(j%2?walnut:oak,9.804,1.46,-1.175+j*.12,.079,2.92,.106)
    for(let j=0;j<3;j++){
      add(oak,9.61,1.38+j*.47,.203,.45,.036,2.87)
      line(9.46,1.35+j*.47,.203,.023,.012,2.84)
      for(let k=0;k<6;k++)add([0xe3cec0,0x695846,0x565442][k%3],9.59,1.54+j*.47,-.9+j*.78+k*.065,.186,.274,.059)
    }
  }
  const mat=new THREE.Matrix4()
  for(const [key,items] of batches){
    const lit=key==='light'
    const mesh=new THREE.InstancedMesh(geometry,lit?new THREE.MeshBasicMaterial():new THREE.MeshStandardMaterial({roughness:.8}),items.length)
    items.forEach(([c,x,y,z,w,h,d],i)=>{
      mesh.setMatrixAt(i,mat.makeScale(w,h,d).setPosition(x,y,z))
      mesh.setColorAt(i,new THREE.Color(c))
    })
    mesh.name=key
    mesh.castShadow=mesh.receiveShadow=!lit
    group.add(mesh)
  }
}


// Barras em metros, no referencial anterior ao espelhamento da planta.
function layout(floor){
  const pent=floor===18, four=floor>=13&&!pent, garden=floor<=6
  const front=garden?3.1:four?3.45:3.7, seam=pent?1.45:front, edge=pent?6.8:6
  const living=pent?-.142:(seam-.535)/2, deck=(seam+edge)/2
  const obstacles=[]
  const radius=.18
  function block(x1,x2,z1,z2,extra=0){
    obstacles.push({x1,x2,z1,z2,r:radius+extra})
  }
  const disc=(x,z,r)=>block(x,x,z,z,r)
  block(-11,-9.84,-7,edge+1)
  block(9.84,11,-7,edge+1)
  block(-11,11,-7,-5.86)
  block(-11,11,edge-.07,edge+1)
  for(const [x1,x2,z] of [[-10,-5.71,front],[-4.39,-3.78,front],[-3.8,1.59,seam],[3.34,10,seam]])block(x1-.017,x2+.017,z-.026,z+.026)
  for(const [x,z] of [[-9.535,front],[-4.145,front],[-3.455,seam],[9.535,seam]])block(x-.33,x+.33,z-.235,z-.09)
  // Suítes, banheiros e corredor.
  function bath(x,z,w,d){
    block(x,x+w,z,z+.99)
    block(x+w-.058,x+w+.058,z,z+d)
    block(x,x+w*.52,z+d-.055,z+d+.055)
    block(x,x+.59,z+d-1.19,z+d-.11)
    block(x+w-.57,x+w-.07,z+1.105,z+1.775)
  }
  block(-3.89,-3.71,-.56,front)
  block(-10,-5.01,-.56,-.4)
  block(-4.29,-3.8,-.56,-.4)
  bath(-9.842,-.374,2.037,2.588)
  block(-7.75,-7.67,.4,1.55)
  block(-7.39,-5.37,-.4,1.94)
  block(-7.20,-5.58,2.04,2.58)
  block(-7.76,-5.02,-.4,.28)
  disc(-4.46,front-.589,.21)
  if(garden)disc(-9.212,front-.484,.12)
  for(let i=0;i<(four?3:2);i++){
    const x=-10+i*4.4
    block(x,x+.616,-1.58,-1.42)
    block(x+1.464,x+4.45,-1.58,-1.42)
    block(x+4.33,x+4.47,-6,-1.5)
    block(x+1.72,x+3.96,-2.1,-1.58)
    bath(x+.102,-5.852,1.529,2.536)
    block(x+2.22,x+3.82,-6,-3.52)
    block(x+1.79,x+4.25,-6,-5.22)
    disc(x+.465,-2.796,.16)
  }
  // Cozinha, estar e jantar.
  if(!four){
    if(garden||floor%2){
      block(-.89,2.77,-5.79,-4.81)
      block(.71,1.27,-4.67,-4.05)
    }else{
      block(-.86,2.21,-5.58,-4.65)
      disc(.917,-3.9,.502)
    }
    disc(-.592,-2.256,.21)
    if(garden){block(-1.2,1.13,-1.58,-1.43);block(2.91,3.08,-5.98,-1.52)}
  }
  block(3.52,9.96,-6,-5.03)
  block(4.33,9.08,-3.98,-2.49)
  for(let i=0;i<3;i++)disc(5.8+i*.9,-2.22,.218)
  const dx=four?5.543:5.321,dz=pent?-.347:1.104
  if(!pent&&floor%3===1)disc(dx,dz,1.675)
  else{
    block(dx-1.65,dx+1.65,dz-.61,dz+.61)
    block(dx-2.25,dx+2.25,dz-.28,dz+.28)
    block(dx-1.31,dx+1.31,dz-1.21,dz+1.21)
  }
  if(!pent){
    block(9.14,9.96,-1.41,1.87)
    disc(8.73,seam-.746,.28)
    const side=floor%2?1:-1
    block(-.49,.23,living+side*.923-.461,living+side*.923+.461)
    disc(.734,living-side*1.81,.253)
  }
  block(-3.82,-3.28,living-1.27,living+1.27)
  const span=pent?1.14:1.6
  block(.21,1.39,living-span,living+span)
  disc(-2.016,living-.74,.63)
  disc(-1.871,living+.91,.63)
  disc(-.796,living,.575)
  disc(-.406,living-.57,.333)
  // Terraço e proteção da piscina.
  disc(-4.351,edge-.609,.215)
  if(pent||garden){
    disc(-9.279,front+.671,.23)
    block(-9.81,-6.38,edge-.63,edge-.06)
  }
  if(pent){
    block(1.51,10,4.34,edge)
    block(2.93,7.9,1.99,3.93)
    disc(-1.25,3.78,1.675)
    for(const x of [-7.677,-6.367])block(x-.412,x+.412,3.95,5.91)
    block(-3.76,1.14,6.07,edge)
    for(const x of [-3.55,1.08])for(const z of [1.8,5.7])block(x-.08,x+.08,z-.08,z+.08)
    block(8.78,9.53,1.95,2.7)
  }else{
    for(const x of [-7.982,-5.37])block(x-.55,x+.55,deck-.54,deck+.54)
    disc(-6.656,deck,.36)
    if(floor%2){
      for(const x of [-2.415,.828])disc(x,deck,.63)
      disc(-.84,deck,.52)
    }else{
      block(-2.31,.42,deck-.47,deck+.43)
      disc(1.178,deck,.42)
    }
    const island=four?5.93:5.54
    block(island-1.36,island+1.36,deck-.41,deck+.41)
    block(island-1.1,island+1.1,deck-(garden?1:.41),deck+(garden?.41:1.01))
    block(8.91,9.98,deck-1.02,deck+1.02)
    disc(3.46,seam+.616,.18)
    if(garden){
      block(-10,-6.3,5.34,edge)
      block(-3.3,1.32,5.42,edge)
      block(3.84,10,5.42,edge)
      block(2.18,2.67,4.97,5.47)
    }
  }
  // O círculo do visitante toca o ponto mais próximo de cada obstáculo.
  function canEnter(x,z,contact){
    if(Math.abs(x)>10 || z< -6 || z>edge)return false
    let deepest=0
    for(const {x1,x2,z1,z2,r} of obstacles){
      if(x<=x1-r || x>=x2+r || z<=z1-r || z>=z2+r)continue
      const vx=x-Math.max(x1,Math.min(x2,x))
      const vz=z-Math.max(z1,Math.min(z2,z))
      const squared=vx*vx+vz*vz
      if(squared>=r*r)continue
      if(!contact)return false
      // A tangente no ponto de partida mantém a velocidade nas quinas.
      const px=Math.max(x1,Math.min(x2,contact.startX))
      const pz=Math.max(z1,Math.min(z2,contact.startZ))
      const nx=contact.startX-px,nz=contact.startZ-pz
      const distance=Math.sqrt(nx*nx+nz*nz)
      const depth=r-((x-px)*nx+(z-pz)*nz)/distance
      if(depth<=deepest)continue
      deepest=depth
      contact.x=nx*(depth+1e-7)/distance
      contact.z=nz*(depth+1e-7)/distance
    }
    return !deepest
  }
  function room(x,z){
    if(x<-3.8 && z>front)return 7
    if(x>=-3.8 && z>seam)return pent&&x<1.08?8:4
    if(z<-1.5){
      if(x<-5.6)return 5
      if(x<-1.2)return 3
      if(x>=(four?3.2:3))return 1
      if(!pent||z<-2)return 6
    }
    return x<-3.8 && z>-.48?2:0
  }
  const poses=[
    [2.62,pent?-1.74:-.91,-1.28,living+.98,1.014],
    [8.84,-1.63,6.03,-4.3,1.095],
    [-4.34,front-1.11,-6.53,.478,1.044],
    [-3.83,-2.34,-2.49,-4.78,1.1],
    pent?[1.86,3.9,5.48,5.84,.86]:[1.94,seam+.43,5.41,deck+.73,1.04],
    [-8.04,-2.36,-6.92,-4.76,1.08],
    four?[.76,-2.36,1.87,-4.79,1.08]:[2.22,-2.16,.86,-5.19,1.05],
    [-4.21,front+.63,-6.91,(front+edge)/2+.38,1.02]
  ]
  if(pent)poses.push([.66,2,-1.25,4.19,1.12])
  return {canEnter,room,poses,front,seam,edge}
}


// A água e a vista da cidade usam a mesma gradação da luz.
const cityColor=`
  uniform sampler2D city;
  uniform sampler2D cityNight;
  uniform float night,daylight,sunset,solarPower;
  uniform vec3 solarDirection;
  uniform bool hasDay,hasNight;
  vec3 cityColor(vec2 p,vec3 ray,bool water){
    vec3 evening=texture2D(cityNight,vec2(p.x,.594+(p.y-.54)*.59)).rgb;
    vec3 day=hasDay?texture2D(city,p).rgb:evening*2.5+vec3(.12,.14,.16);
    // A luminância e a faixa do horizonte separam o céu das fachadas.
    float skyMask=hasDay?smoothstep(.41,.63,day.r)*smoothstep(.475,.53,p.y):0.;
    skyMask=mix(skyMask,1.,smoothstep(.56,.605,p.y));
    float skyWeight=smoothstep(.48,.76,p.y);
    vec3 noon=day*vec3(.89,1.14,1.49)+vec3(.01,.046,.11)*skyWeight;
    day=mix(day,noon,daylight);
    day*=mix(vec3(1.),vec3(1.04,.77,.57),sunset);
    vec3 color=mix(day,hasNight?evening:day*vec3(.09,.14,.25),night);
    if(!water){
      color=mix(color,mix(vec3(.072,.14,.196),vec3(.004,.016,.054),night),smoothstep(.91,1.35,p.y));
      color=mix(color,vec3(.029,.044,.031)*(1.-night*.75),smoothstep(.02,.49,-p.y));
    }
    if(solarPower>0.){
      // O ângulo do raio evita repetir o sol na emenda do panorama.
      float chord=distance(ray,solarDirection);
      float radius=mix(.009,.015,sunset);
      float aa=water?.003:max(.0007,.5*fwidth(chord));
      float disk=1.-smoothstep(radius-aa,radius+aa,chord);
      float corona=exp(-chord*47.)*.85+exp(-chord*9.)*.31;
      vec3 tint=mix(vec3(1.,.92,.78),vec3(1.,.44,.10),sunset);
      color+=solarPower*skyMask*(tint*corona+disk*vec3(1.,.89,.60)*(water?8.:1.37));
    }
    return color;
  }`

// Vista de fundo sem paralaxe, com horizonte ajustado à altura da unidade.
function exterior(scene,floor,refresh){
  const loader=new THREE.TextureLoader()
  function panorama(source){
    const texture=loader.load(source,refresh)
    texture.colorSpace=THREE.SRGBColorSpace
    texture.wrapS=THREE.MirroredRepeatWrapping
    return {value:texture}
  }
  const day=window.WedgeVista&&panorama(window.WedgeVista)
  const night=window.WedgeNoite&&panorama(window.WedgeNoite)
  const material=new THREE.ShaderMaterial({
    uniforms:{
      city:day||night,cityNight:night||day,hasDay:{value:!!day},hasNight:{value:!!night},
      solarPower:{value:0},solarDirection:{value:new THREE.Vector3()},
      horizon:{value:.49+floor*.0085},night:{value:0},daylight:{value:0},sunset:{value:0}
    },
    vertexShader:`varying vec3 dir;
      void main(){ dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`${cityColor}
      uniform float horizon; varying vec3 dir;
      void main(){
        vec3 d=normalize(dir);
        vec2 p=vec2(.5+atan(d.x,d.z)/3.14159265, horizon+d.y*.91);
        vec3 color=cityColor(p,d,false);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
    side:THREE.BackSide,depthWrite:false
  })
  const sky=new THREE.Mesh(new THREE.SphereGeometry(61,40,28),material)
  sky.renderOrder=-2
  scene.add(sky)
  return sky
}

// Ondas cruzadas alteram a normal refletida sem deslocar a borda.
function poolSurface(group,sky,grain){
  const pool=group.getObjectByName('pool')
  if(!pool)return
  pool.material.map.dispose()
  pool.material.dispose()
  pool.material=new THREE.ShaderMaterial({
    uniforms:{...sky.material.uniforms,grain:{value:grain},seconds:{value:0}},
    vertexShader:`varying vec3 point; varying vec2 xy;
      void main(){
        xy=uv;
        point=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
      }`,
    fragmentShader:`${cityColor}
      uniform sampler2D grain;
      uniform float seconds;
      uniform float horizon; varying vec3 point; varying vec2 xy;
      float ripples(vec2 p){
        vec2 current=vec2(.005,-.008)*seconds;
        float a=texture2D(grain,p*vec2(.046,.084)+current).r;
        float b=texture2D(grain,p*vec2(.12,.13)+current.yx*1.65).r;
        return a*.025+b*.006+.004*sin(dot(p,vec2(3.7,8.2))-seconds*1.75);
      }
      void main(){
        vec2 p=point.xz;
        float a=ripples(p);
        vec2 grad=(vec2(ripples(p+vec2(.028,0.)),ripples(p+vec2(0.,.028)))-a)*3.4;
        vec3 n=normalize(vec3(grad.x,1.,grad.y));
        vec3 v=normalize(cameraPosition-point);
        vec3 r=reflect(-v,n);
        vec2 uvReflection=vec2(.5+atan(r.x,r.z)/3.14159265,horizon+.91*r.y);
        vec3 reflection=cityColor(uvReflection,r,true);
        float fresnel=.07+.91*pow(1.-clamp(dot(n,v),0.,1.),2.65);
        // Guarda-corpo refletido no plano da água.
        float glassDist=min((6.8-point.z)/max(.001,r.z),(9.94-point.x)/max(.001,r.x));
        float reflectedHeight=point.y+glassDist*r.y;
        float rail=1.-smoothstep(.012,.093,abs(reflectedHeight-1.07));
        reflection*=1.-.28*rail;
        float wall=1.-smoothstep(.0,.13,min(min(xy.x,1.-xy.x)*3.6,min(xy.y,1.-xy.y)));
        vec2 grid=abs(fract((p+grad*.57)*5.)-.5);
        float joint=smoothstep(.46,.5,max(grid.x,grid.y));
        vec3 body=mix(vec3(.004,.052,.067),vec3(.022,.295,.268),.14+15.*a+wall*.3);
        body*=1.-.08*joint+.1*sin(p.x*9.+p.y*7.+grad.x*30.-seconds*.95);
        body*=mix(vec3(1.),vec3(.17,.36,.54),night);
        float dx=mod(point.x+grad.x*.9-1.6,2.06)-1.03;
        vec2 delta=vec2(dx,6.64-point.z+grad.y*.88);
        float cone=exp(-dot(delta,delta)*2.75);
        body+=vec3(.025,.4,.48)*cone*night*(.92+.08*sin(p.x*21.+seconds*2.5+grad.y*38.));
        gl_FragColor=vec4(mix(body,reflection,fresnel),1.);
        #include <colorspace_fragment>
      }`
  })
  pool.renderOrder=1
  return pool
}

// Ruído exclusivo da ondulação da piscina na cobertura.
function waterNoise(){
  let seed=3471
  const noise=new Uint8Array(256*256)
  for(let i=0;i<noise.length;i++){
    seed=(seed*16807)%2147483647
    noise[i]=Math.floor(256*seed/2147483647)
  }
  const grain=new THREE.DataTexture(noise,256,256,THREE.RedFormat)
  grain.wrapS=grain.wrapT=THREE.RepeatWrapping
  grain.magFilter=THREE.LinearFilter
  grain.minFilter=THREE.LinearMipmapLinearFilter
  grain.generateMipmaps=true
  grain.needsUpdate=true
  return grain
}

export function startWalk(host,floor,onRoom=()=>{},onPosition=()=>{},first=0){
  floor=clamp(Math.round(Number(floor)||1),1,18)
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(67,1,.038,90)
  const renderer=new THREE.WebGLRenderer({antialias:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.needsUpdate=true
  const canvas=renderer.domElement
  canvas.tabIndex=-1
  canvas.setAttribute('aria-label','Passeio em 3D. Setas para caminhar, Q e E para girar, R e F para olhar para cima e para baixo. G abre os ambientes.')
  Object.assign(canvas.style,{display:'block',width:'100%',height:'100%',cursor:'grab',touchAction:'none'})
  host.replaceChildren(canvas)
  const {canEnter,poses,room,front,seam,edge}=layout(floor)
  const {group}=createModel(floor)
  const mirror=group.scale.x
  // Nas varandas, o enquadramento inicial contempla o nascente nas duas plantas.
  if(mirror<0){
    poses[4]=[8.28,seam+.43,5.36,(seam+edge)/2+.7,1.08]
    poses[7][3]+=.41
  }else poses[7]=[-8.67,front+.36,-6.34,(front+edge)/2+.72,1.15]
  if(floor===18)poses[8]=[-3.02,2.1,-.58,4.37,1.18]
  extendWalls(group,front,seam)
  fitOut(group,floor,front,seam,edge)
  const grain=floor===18?waterNoise():null
  scene.add(group)
  const finish={warmth:{value:.69},opening:{value:.23}}
  const release=coat(group,request,finish)
  const sun=new THREE.DirectionalLight()
  sun.castShadow=true
  sun.shadow.normalBias=.012
  sun.shadow.bias=-.00016
  sun.shadow.radius=3.2
  const compact=matchMedia("(pointer:coarse)").matches && Math.min(innerWidth,innerHeight)<760
  const size=compact?1024:2048
  sun.shadow.mapSize.set(size,size)
  Object.assign(sun.shadow.camera,{left:-12.5,right:12.5,top:12.5,bottom:-12.5,near:2,far:43})
  sun.shadow.camera.updateProjectionMatrix()
  const ambient=new THREE.HemisphereLight()
  scene.add(sun,ambient)
  const lamps=interiorLights(group,floor)
  let x=0,z=0,yaw=0,pitch=0,aim=0,tilt=0,travel=0,sideway=0
  let frame=0,then=0,active=-1,drag=null,dead=false
  const reduced=window.WedgeMotion
  const keys=new Set()
  const sky=exterior(scene,floor,request)
  const light=()=>illuminate({renderer,sun,ambient,lamps,sky:sky.material.uniforms,finish})
  light()
  const stopClock=observeClock(host.closest('dialog'),()=>{light();request()})
  const pool=poolSurface(group,sky,grain)
  const overlays=['tour','destinations','walkHelp'].map(id=>document.getElementById(id)).filter(Boolean)
  const gl=renderer.getContext()
  let query=null,checkWater=false,idle=0,lastWave=0
  const canRipple=()=>pool&&!reduced.matches&&!dead&&!document.hidden&&!overlays.some(el=>el.open)&&host.clientWidth&&host.clientHeight
  if(pool){
    // O teste de profundidade exclui a piscina atrás de paredes e móveis.
    pool.onBeforeRender=()=>{
      if(!checkWater)return
      query=gl.createQuery()
      if(query)gl.beginQuery(gl.ANY_SAMPLES_PASSED,query)
    }
    pool.onAfterRender=()=>{if(checkWater&&query)gl.endQuery(gl.ANY_SAMPLES_PASSED)}
  }
  function stopWater(){
    clearTimeout(idle)
    if(query)gl.deleteQuery(query)
    query=null
    lastWave=0
  }
  function updateWaves(time){
    if(!lastWave)lastWave=time
    pool.material.uniforms.seconds.value+=Math.min(.1,(time-lastWave)*.001)
    lastWave=time
  }
  function animateWater(){
    if(!canRipple()||gl.isContextLost())return stopWater()
    if(query){
      if(!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)){
        idle=setTimeout(animateWater,24)
        return
      }
      const visible=gl.getQueryParameter(query,gl.QUERY_RESULT)
      gl.deleteQuery(query)
      query=null
      if(!visible)return stopWater()
    }
    updateWaves(performance.now())
    renderer.render(scene,camera)
    idle=setTimeout(animateWater,42)
  }
  function request(){
    if(dead||frame)return
    if(pool&&idle){clearTimeout(idle);idle=0}
    if(query){gl.deleteQuery(query);query=null}
    frame=requestAnimationFrame(draw)
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight
    if(!w||!h||dead)return
    const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt((compact?1150000:2200000)/(w*h)))
    renderer.setDrawingBufferSize(w,h,ratio)
    camera.aspect=w/h
    camera.fov=clamp(90-23*(camera.aspect-.5),55,82)
    camera.updateProjectionMatrix()
    request()
  }
  function step(frontStep,rightStep){
    if(!frontStep&&!rightStep)return
    const n=Math.ceil(Math.hypot(frontStep,rightStep)/.045)
    const dx=mirror*(Math.sin(yaw)*frontStep+Math.cos(yaw)*rightStep)/n
    const dz=(-Math.cos(yaw)*frontStep+Math.sin(yaw)*rightStep)/n
    const contact={x:0,z:0,startX:0,startZ:0}
    for(let i=0;i<n;i++){
      const start=mirror*x
      contact.startX=start
      contact.startZ=z
      let u=start+dx,v=z+dz
      // Retira apenas a penetração normal, mantendo o deslizamento tangencial.
      for(let j=0;j<5;j++){
        if(canEnter(u,v,contact)){
          if((u-start)*dx+(v-z)*dz<=0)return
          x=u*mirror
          z=v
          break
        }
        if(j===4)return
        u+=contact.x
        v+=contact.z
      }
    }
  }
  function draw(time){
    frame=0
    if(dead)return
    const dt=then?clamp((time-then)/1000,.001,.046):.016
    then=time
    const smooth=reduced.matches?1:1-Math.exp(-dt*30)
    yaw+=(aim-yaw)*smooth
    pitch+=(tilt-pitch)*smooth
    const pressed=(a,b)=>Number(keys.has(a)||keys.has(b))
    let f=pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown')
    let s=pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft')
    aim+=dt*1.43*(Number(keys.has('KeyE'))-Number(keys.has('KeyQ')))
    tilt=clamp(tilt+dt*(Number(keys.has('KeyR'))-Number(keys.has('KeyF'))),-1.27,1.22)
    const speed=dt*1.58/Math.max(1,Math.hypot(f,s))
    const portion=reduced.matches?1:1-Math.exp(-dt*12)
    step(f*speed+travel*portion,s*speed+sideway*portion)
    travel*=1-portion
    sideway*=1-portion
    camera.position.set(x,eye,z)
    camera.rotation.set(pitch,-yaw,0,'YXZ')
    sky.position.copy(camera.position)
    const moving=keys.size || Math.abs(travel)+Math.abs(sideway)>.001 || Math.abs(aim-yaw)+Math.abs(tilt-pitch)>.00004
    if(canRipple()){
      updateWaves(time)
      checkWater=!moving
    }
    renderer.render(scene,camera)
    checkWater=false
    if(query)idle=setTimeout(animateWater,42)
    onPosition(x,z,yaw)
    const index=room(x*mirror,z)
    if(active!==index){ active=index; onRoom(active) }
    if(moving)request()
    else then=0
  }
  function reset(){keys.clear();drag=null;travel=sideway=0;canvas.style.cursor='grab'}
  function go(i){
    if(!poses[i]||dead)return
    reset()
    const [cx,cz,tx,tz,ty]=poses[i]
    x=cx*mirror
    z=cz
    aim=yaw=Math.atan2((tx-cx)*mirror,cz-tz)
    tilt=pitch=Math.atan2(ty-eye,Math.hypot(tx-cx,tz-cz))
    if(active!==i){active=i;onRoom(i)}
    if(!reduced.matches)canvas.animate([{opacity:.55},{opacity:1}],{duration:280,easing:'ease-out'})
    request()
  }
  function move(forward=0,side=0){
    if(dead)return
    travel=clamp(travel+forward*.61,-1.65,1.65)
    sideway=clamp(sideway+side*.61,-1.65,1.65)
    request()
  }
  const events=new AbortController(),options={signal:events.signal}
  const controls=['KeyW','KeyS','KeyD','KeyA','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','KeyQ','KeyE','KeyR','KeyF']
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||!controls.includes(e.code)||e.target.matches?.('input,textarea,select,[contenteditable]'))return
    if(!host.clientWidth||!host.clientHeight||!host.closest('#walk[open]')||!e.target.closest?.('#walk'))return
    e.preventDefault()
    keys.add(e.code)
    request()
  },options)
  window.addEventListener('keyup',e=>keys.delete(e.code),options)
  window.addEventListener('blur',reset,options)
  document.addEventListener('focusin',e=>{if(!e.target.closest?.('#walk')||e.target.closest?.('select,.lightBar')) reset()},options)
  document.addEventListener('visibilitychange',reset,options)
  let galleryObserver
  if(pool){
    const checkPlayback=()=>{
      stopWater()
      if(canRipple())request()
    }
    reduced.addEventListener('change',checkPlayback,options)
    document.addEventListener('visibilitychange',checkPlayback,options)
    galleryObserver=new MutationObserver(checkPlayback)
    for(const el of overlays)galleryObserver.observe(el,{attributes:true,attributeFilter:['open']})
  }
  canvas.addEventListener('pointerdown',e=>{
    if(drag||e.button!==0)return
    canvas.focus({preventScroll:true})
    drag={id:e.pointerId,x:e.clientX,y:e.clientY}
    canvas.setPointerCapture(e.pointerId)
    canvas.style.cursor='grabbing'
  },options)
  canvas.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const scale=2.48/Math.max(420,Math.min(canvas.clientWidth,canvas.clientHeight))
    aim-=(e.clientX-drag.x)*scale
    tilt=clamp(tilt+(e.clientY-drag.y)*scale,-1.27,1.22)
    drag.x=e.clientX
    drag.y=e.clientY
    request()
  },options)
  canvas.addEventListener('lostpointercapture',e=>{
    if(drag?.id===e.pointerId){drag=null;canvas.style.cursor='grab'}
  },options)
  canvas.addEventListener('webglcontextrestored',()=>{
    renderer.shadowMap.needsUpdate=true
    request()
  },options)
  const observer=new ResizeObserver(resize)
  observer.observe(host)
  resize()
  go(first)
  function destroy(){
    if(dead)return
    dead=true
    cancelAnimationFrame(frame)
    stopWater()
    galleryObserver?.disconnect()
    events.abort()
    observer.disconnect()
    stopClock()
    const {city,cityNight}=sky.material.uniforms
    city.value.dispose()
    if(cityNight!==city)cityNight.value.dispose()
    release()
    grain?.dispose()
    sun.shadow.dispose()
    const disposed=new Set()
    scene.traverse(obj=>{
      if(!obj.isMesh)return
      if(obj.isInstancedMesh)obj.dispose()
      if(!disposed.has(obj.geometry)){obj.geometry.dispose();disposed.add(obj.geometry)}
      obj.material.map?.dispose()
      obj.material.dispose()
    })
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  }
  return {go,move,destroy}
}
