// Maquete em metros. As faces comuns são agrupadas por material.
import * as THREE from 'three'

export function createModel(floor = 1) {
  floor = Math.min(18, Math.max(1, Number(floor) || 1))
  const group = new THREE.Group()
  const mirrored = floor%2===0 && floor<18
  let seed = floor * 337
  const rnd = () => ((seed = seed * 16807 % 2147483647) / 2147483647)
  const pent = floor === 18, garden = floor <= 6, four = floor >= 13 && !pent
  const front = garden ? 3.1 : four ? 3.45 : 3.7
  const seam = pent ? 1.45 : front
  const edge = pent ? 6.8 : 6
  const palette = [0x847f63,0x9e6142,0x647e77,0xbd875f,0x566554,0x977762]
  const accent = palette[(floor-1)%6]
  const wood = [0xb6865e,0x956843,0xb28768,0x99674b][floor%4]
  const oak = [0xdeb993,0xd4a579,0xc99e7b,0xd4ad88][floor%4]
  const milk=0xfff7e9, linen=0xe7d9c6, metal=0x453c34, bronze=0xaa8259
  const shade = (c,f)=>new THREE.Color(c).multiplyScalar(f)
  const cube = new THREE.BoxGeometry(), pillow = new THREE.BoxGeometry(1,1,1,3,3,3)
  const cylinder = new THREE.CylinderGeometry(.5,.5,1,20)
  const thin = new THREE.CylinderGeometry(.5,.5,1,10)
  const pot = new THREE.CylinderGeometry(.5,.364,1,14)
  const orb = new THREE.SphereGeometry(.5,10,7)
  const turned=(profile,n=12)=>new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n)
  const vessel=turned([[.24,0],[.39,.08],[.5,.42],[.465,.59],[.21,.83],[.21,1],[.175,1],[.16,.79]],16)
  const bowl=turned([[.001,0],[.25,.035],[.5,.93],[.485,1],[.35,.54],[.001,.31]],16)
  const spindle=turned([[.46,0],[.5,.04],[.43,.29],[.28,.88],[.28,1]],16)
  const pad=turned([[.001,0],[.42,0],[.482,.11],[.5,.42],[.49,.72],[.448,.91],[.26,.99],[.001,1]],16)
  // Encosto contínuo, com braços rebaixados e curvatura lombar.
  const shell=new THREE.PlaneGeometry(1,1,14,7)
  const profile=[[.27,.14],[.279,.78],[.305,.936],[.349,1],[.403,.976],[.443,.837],[.433,.138],[.38,0]]
  for(let i=0;i<shell.attributes.position.count;i++){
    const t=(i%15-7)/7, [radius,h]=profile[Math.floor(i/15)]
    const a=t*2.15, r=radius*(1-.13*Math.abs(t)**7)
    shell.attributes.position.setXYZ(i,Math.sin(a)*r,h*(1-.42*t*t),Math.cos(a)*r)
  }
  const shellIndex=[...shell.index.array]
  for(let i=1;i<7;i++){
    shellIndex.push(0,15*i+15,15*i,14,15*i+14,15*i+29)
  }
  shell.setIndex(shellIndex)
  shell.computeVertexNormals()
  // A dobra central da folha e a ponta arqueada recebem luz em ângulos distintos.
  const leaf = new THREE.BufferGeometry()
  leaf.setAttribute('position',new THREE.Float32BufferAttribute([
    0,-.5,0, -.24,-.21,-.11, 0,-.20,-.14, .24,-.21,-.11,
    -.50,.08,-.095, 0,.10,-.152, .50,.08,-.095,
    -.32,.326,.026, 0,.345,-.011, .32,.326,.026, 0,.50,.28
  ],3))
  leaf.setIndex([0,2,1,0,3,2, 1,2,4,4,2,5,2,3,5,5,3,6, 4,5,7,7,5,8,5,6,8,8,6,9, 7,8,10,8,9,10])
  leaf.computeVertexNormals()
  // Contorno estofado com cantos cheios e leve vinco na costura.
  const cushion=new THREE.SphereGeometry(.5,16,8)
  const cp=cushion.attributes.position
  const puff=v=>Math.sign(v)*Math.abs(v*2)**.43*.5
  for(let i=0;i<cp.count;i++){
    const y=cp.getY(i), x=puff(cp.getX(i)), z=puff(cp.getZ(i))
    const edge=Math.abs(y)<.001?.097:0
    const fold=Math.sin(x*22+z*11)*.008
    cp.setXYZ(i,x*(1+edge),puff(y)*(1+fold)+x*z*.105,z*(1+edge))
  }
  cushion.computeVertexNormals()
  for(let i=0;i<cp.count;i++){
    if(Math.abs(cp.getY(i))>.499) cushion.attributes.normal.setXYZ(i,0,Math.sign(cp.getY(i)),0)
  }
  const plane = new THREE.PlaneGeometry()
  const vec = new THREE.Vector3(), norm = new THREE.Vector3(), rot=new THREE.Euler()
  const buckets = {}
  const colors = new Map()
  // Une a geometria já no referencial do pavimento e preserva normais nas quinas.
  function part(g,c,x,y,z,w,h,d,turn=0,tilt=0,roll=0,layer,r=0) {
    layer??=c===metal||c===bronze?'metal':'solid'
    const b=buckets[layer] ??= {p:[],n:[],c:[],idx:[],uv:[]}
    const {position:p,normal:n,uv} = g.attributes
    const start=b.p.length/3
    if (!colors.has(c)) colors.set(c,new THREE.Color(c))
    const color=colors.get(c)
    const rotated=turn||tilt||roll
    rot.set(tilt,turn,roll,'YXZ')
    const q=new THREE.Quaternion().setFromEuler(rot)
    for(let i=0;i<p.count;i++) {
      vec.fromBufferAttribute(p,i)
      norm.fromBufferAttribute(n,i)
      if(r){
        norm.set(Math.sign(vec.x)*+(Math.abs(vec.x)>.4),Math.sign(vec.y)*+(Math.abs(vec.y)>.4),Math.sign(vec.z)*+(Math.abs(vec.z)>.4)).normalize()
        vec.set(Math.sign(vec.x)*(w/2-r),Math.sign(vec.y)*(h/2-r),Math.sign(vec.z)*(d/2-r)).addScaledVector(norm,r)
      } else {
        vec.x*=w;vec.y*=h;vec.z*=d
        norm.x/=w;norm.y/=h;norm.z/=d;norm.normalize()
      }
      if(layer==='fabric'||layer==='stone'||layer==='metal'||layer==='leaf'){
        // Projeção em metros, antes da rotação de cada peça.
        const u=Math.abs(n.getX(i)),v=Math.abs(n.getY(i)),a=Math.abs(n.getZ(i))
        if(g.userData.drape)b.uv.push(uv.getX(i)*w,uv.getY(i)*g.userData.length)
        else if(g===shell)b.uv.push(uv.getX(i)*1.61,uv.getY(i)*1.28)
        else if(g===leaf)b.uv.push(vec.x,vec.y)
        else if(g===cushion)b.uv.push(vec.x,vec.z)
        else if(v>=a&&v>=u)b.uv.push(vec.x,vec.z)
        else b.uv.push(u>=a?vec.z:vec.x,vec.y)
      }
      if(rotated){vec.applyQuaternion(q);norm.applyQuaternion(q)}
      const f=layer==='occlusion'||layer==='pool'?1:0.86+THREE.MathUtils.clamp(vec.y/h*.28,-.14,.14)
      b.p.push(vec.x+x,vec.y+y,vec.z+z)
      b.n.push(norm.x,norm.y,norm.z)
      b.c.push(color.r*f,color.g*f,color.b*f)
      if(layer==='occlusion'||layer==='pool') b.uv.push(uv.getX(i),uv.getY(i))
      if(layer==='timber') b.uv.push((vec.x+vec.y*.04)*.35+.5,(vec.z+vec.y*.6)*.8+.5)
    }
    const indices=g.index.array
    for(let i=0;i<indices.length;i++) b.idx.push(indices[i]+start)
  }
  function box(c,x,y,z,w,h,d,t=0,layer){ part(cube,c,x,y,z,w,h,d,t,0,0,layer) }
  function timber(c,x,y,z,w,h,d,t=0){box(c,x,y,z,w,h,d,t,'timber')}
  function stone(c,x,y,z,w,h,d){box(c,x,y,z,w,h,d,0,'stone')}
  function soft(c,x,y,z,w,h,d,t=0,r=.085,tilt=0,roll=0,layer='fabric'){
    part(pillow,c,x,y,z,w,h,d,t,tilt,roll,layer,Math.min(r,w*.49,h*.49,d*.49))
  }
  function disc(c,x,y,z,w,h,d=w,layer){part(w<.38?thin:cylinder,c,x,y,z,w,h,d,0,0,0,layer)}
  function ao(x,z,w,d,y=.014,t=0){part(plane,0xffffff,x,y,z,w+.48,d+.48,1,t,-Math.PI/2,0,'occlusion')}
  // A trama acompanha a dobra sobre a borda da peça.
  function drape(c,x,y,z,width,length,drop,turn=0){
    const cloth=new THREE.PlaneGeometry(1,1,12,7)
    const path=[[.014,-length],[.012,-length*.56],[.012,-.045],[.002,-.008],[-.035,.016],[-drop*.57,.024],[-drop+.023,.034],[-drop,.038]]
    cloth.userData={drape:true,length:length+drop}
    for(let i=0;i<cloth.attributes.position.count;i++){
      const row=Math.floor(i/13),u=(i%13-6)/12,[v,q]=path[row]
      const wave=Math.sin(u*24+.7*row)+.38*Math.cos(u*34-.21*row)
      const fold=.012*wave
      cloth.attributes.position.setXYZ(i,u+.028*Math.sin(row+u),v+(row<4?.009+fold:u*.028),q+(row<4?.014*u:fold*1.5))
      cloth.attributes.uv.setY(i,(v-q+drop)/(length+drop))
    }
    cloth.computeVertexNormals()
    part(cloth,c,x,y,z,width,1,1,turn,0,0,'fabric')
  }
  function ceramics(x,y,z,t=0){
    const dx=Math.cos(t),dz=Math.sin(t)
    part(vessel,0xd8c5aa,x,y,z,.244,.353,.244)
    disc(0x544036,x,y+.317,z,.077,.008)
    part(vessel,0x78543c,x+.216*dx,y,z+.216*dz,.185,.228,.185)
    disc(0x36271b,x+.216*dx,y+.207,z+.216*dz,.058,.008)
  }
  function plant(x,z,size,y=0){
    ao(x,z,size*.34,size*.34,y+.012)
    const glaze=rnd()>.45?0xb59574:0xe2d8c3
    part(pot,glaze,x,y+size*.16,z,size*.36,size*.32,size*.36)
    disc(0x382d24,x,y+size*.319,z,size*.321,.009)
    for(let j=0;j<14;j++) {
      const a=j*2.4, h=(.35+rnd()*.47)*size
      const angle=.14+j*.065+.058*Math.cos(j+x)
      const offset=Math.sin(angle)*h*.5
      const color=[0x6b803e,0x384f31,0x5e733d,0x799148][j%4]
      part(leaf,color,x+Math.sin(a)*offset,y+size*.318+h*.5*Math.cos(angle),z+Math.cos(a)*offset,h*(.235+.056*Math.sin(j+z)),h,h*.48,a,angle,0,'leaf')
    }
  }
  function lamp(x,z,y=.55){
    disc(bronze,x,y+.014,z,.14,.025)
    disc(bronze,x,y+.16,z,.065,.3)
    disc(0xffe8ae,x,y+.34,z,.32,.27,.32,'fabric')
    disc(bronze,x,y+.218,z,.322,.009)
    disc(0xfff6e2,x,y+.482,z,.29,.012)
  }
  function books(x,z,y,t=0){
    for(const [color,width,depth,thick,angle] of [[0x524134,.4,.27,.07,t],[0xbca688,.35,.24,.05,t+.16]]){
      box(milk,x,y+thick*.5,z,width-.012,thick-.01,depth-.01,angle)
      for(const dy of [.003,thick-.003])box(color,x,y+dy,z,width,.006,depth,angle)
      box(color,x-Math.cos(angle)*width*.49,y+thick*.5,z+Math.sin(angle)*width*.49,.009,thick,depth,angle)
      y+=thick
    }
  }
  function rug(x,z,w,d,c=linen) {
    ao(x,z,w-.14,d-.14)
    box(c,x,.026,z,w,.025,d,0,'fabric')
    const trim=shade(c,.72)
    for(const s of [-1,1]){
      box(trim,x,.04,z+s*(d/2-.1),w-.2,.004,.016)
      box(trim,x+s*(w/2-.1),.04,z,.016,.004,d-.2)
      for(let i=0;i<18;i++) box(trim,x+(i/17-.5)*(w-.11),.032,z+s*d/2,.024,.008,.08)
    }
  }
  function wall(x,z,w,d,h=1.45,c=0xeee5d9){
    ao(x,z,w,d)
    box(c,x,h/2,z,w,h,d)
    box(milk,x,h+.008,z,w+.004,.016,d+.004)
    box(0xc8b399,x,.05,z,w+.018,.1,d+.018)
  }
  function rail(x1,x2,z,h=1.07,windows=false) {
    const width=x2-x1,x=(x1+x2)/2,n=Math.ceil(width/(windows?1.32:1.75))
    box(windows?0xbed0d3:0x98bcc3,x,h/2,z,width,h,.023,0,'glass')
    // As esquadrias da planta são substituídas no passeio.
    const layer=windows?'solid':'metal'
    for(let i=0;i<=n;i++)box(metal,x1+width*i/n,h/2,z,.036,h,.048,0,layer)
    box(metal,x,h,z,width+.04,.032,.054,0,layer)
    box(metal,x,.047,z,width+.04,.065,.058,0,layer)
  }
  function planks(x1,x2,z1,z2,col,y=0,width=.19){
    const n=Math.ceil((z2-z1)/width)
    const d=(z2-z1)/n
    for(let i=0;i<n;i++){
      let from=x1
      while(from<x2-.001){
        const to=Math.min(x2,from+1.8+2*rnd())
        timber(shade(col,.88+.2*rnd()),(from+to)/2,y-.02,z1+(i+.5)*d,to-from-.006,.04,d-.006)
        from=to
      }
    }
  }
  function art(x,z,w=1,h=1,y=1.14,ink=accent){
    timber(0x65462e,x,y,z,w,h,.05)
    box(metal,x,y,z+.027,w-.026,h-.026,.008)
    box(linen,x,y,z+.035,w-.04,h-.04,.01,0,'fabric')
    const field=new THREE.Shape()
    field.moveTo(-.45,-.425)
    field.lineTo(-.45,.372)
    field.bezierCurveTo(-.182,.274,-.197,.012,.089,.023)
    field.lineTo(.33,.028)
    field.quadraticCurveTo(.12,-.056,.188,-.425)
    field.closePath()
    part(new THREE.ShapeGeometry(field,6),ink,x,y,z+.043,w,h,1,0,0,0,'fabric')
    const arc=new THREE.Shape()
    arc.moveTo(.45,.425)
    arc.lineTo(.45,-.408)
    arc.quadraticCurveTo(.372,-.117,.402,.184)
    arc.bezierCurveTo(.27,.073,-.034,.086,-.09,.425)
    arc.closePath()
    part(new THREE.ShapeGeometry(arc,6),0x744a2c,x,y,z+.044,w,h,1,0,0,0,'fabric')
  }
  function bath(x,z,w,d){
    stone(0xcfc4b2,x+w/2,.012,z+d/2,w,.022,d)
    wall(x+w,z+d*.5,.115,d,1.34)
    wall(x+w*.26,z+d,w*.52,.11,1.15)
    box(0x94adb2,x+w/2, .76,z+.97,w,1.5,.03,0,'glass')
    box(bronze,x+w/2,1.52,z+.97,w,.024,.04)
    disc(bronze,x+w*.48,1.36,z+.41,.3,.043)
    box(bronze,x+w*.48,1.38,z+.2,.04,.043,.42)
    timber(wood,x+.3,.48,z+d-.65,.5,.69,1.04)
    ao(x+.3,z+d-.65,.35,.81,.028)
    soft(milk,x+.31,.835,z+d-.65,.56,.07,1.08,0,.015,0,0,'stone')
    disc(bronze,x+.121,.978,z+d-.65,.03,.227)
    box(bronze,x+.212,1.076,z+d-.65,.184,.03,.032)
    disc(metal,x+.34,.913,z+d-.65,.047,.008)
    box(bronze,x+.558,.718,z+d-.65,.023,.019,.358)
    ao(x+w-.32,z+1.44,.305,.43,.028)
    disc(0xbdbcae,x+.34,.886,z+d-.65,.34,.03,.49)
    disc(milk,x+.34,.904,z+d-.65,.305,.013,.45)
    soft(milk,x+w-.32,.24,z+1.44,.47,.45,.65,0,.085,0,0,'solid')
    soft(0xf2eee8,x+w-.32,.46,z+1.44,.5,.08,.67,0,.04,0,0,'solid')
  }
  function bed(x,z,w,master=false,fabric){
    const mid=z+1.18
    rug(x,mid+.2,w+.78,2.62,master?0xd4c1a7:0xcab9a2)
    ao(x,mid,w,2.3,.046)
    timber(wood,x,.64,z+.12,master?2.65:w+.94,1.26,.18)
    const panels=master?5:4, panelWidth=(w+.09)/panels
    for(let i=0;i<panels;i++)soft(0xb5a48a,x+(i-(panels-1)*.5)*panelWidth,.632,z+.245,panelWidth-.004,.96,.165,0,.046)
    soft(wood,x,.22,mid,w+.04,.26,2.25,0,.04,0,0,'timber')
    soft(milk,x,.455,mid,w,.3,2.22)
    soft(0xfcf6ed,x,.595,mid+.36,w+.055,.18,1.57)
    soft(milk,x,.68,mid-.34,w+.05,.135,.26)
    const linenColor=fabric??(rnd()>.43?accent:0xaba38b)
    soft(linenColor,x,.63,mid+.77,w+.095,.168,.53)
    for(let i=0;i<3;i++)box(shade(linenColor,.62),x,.715,mid+.606+.013*i,w-.04,.003,.006,0,'fabric')
    for(const s of [-1,1]){
      drape(linenColor,x+s*(w*.5+.046),.706,mid+.77,.507,.233,.426,s*Math.PI*.5)
      const px=x+s*w*.23
      part(cushion,milk,px,.754,z+.521,w*.417,.231,.478,-s*.07,.38,0,'fabric')
      part(cushion,linenColor,px,.818,z+.748,w*.29,.205,.404,s*.09,1.29,s*.05,'fabric')
      const nx=x+s*(w*.5+(master?.174:.265))
      ao(nx,z+.35,.304,.348,.048)
      timber(oak,nx,.3,z+.35,.435,.52,.46)
      box(wood,nx,.293,z+.583,.42,.008,.007)
      for(const dy of [.224,.476])box(bronze,nx,dy,z+.597,.14,.011,.035)
      lamp(nx,z+.35,.56)
    }
    if(master) {
      art(x,z+.112,1.473,1.021,1.919)
      for(const s of [-1,1]){
        timber(wood,x+s*w*.365,.218,mid+1.53,.057,.343,.403)
        disc(bronze,x+s*1.106,1.668,z+.163,.068,.39)
        box(bronze,x+s*1.106,1.668,z+.103,.058,.072,.127)
      }
      timber(wood,x,.375,mid+1.53,w*.82,.063,.46)
      soft(0x986a4c,x,.443,mid+1.53,w*.83,.1,.48,0,.037)
      ao(x,mid+1.53,w*.81,.48,.04)
    }
  }
  function chair(x,z,turn,c=accent){
    const a=Math.sin(turn),b=Math.cos(turn)
    ao(x,z,.42,.4,.014,turn)
    for(const dx of [-.2,.2])for(const dz of [-.2,.2])box(metal,x+dx*b+dz*a,.22,z+dz*b-dx*a,.045,.44,.045,turn)
    soft(c,x,.46,z,.55,.13,.54,turn,.065)
    soft(c,x+.24*a,.67,z+.24*b,.565,.52,.113,turn,.056)
    timber(wood,x+.303*a,.7,z+.303*b,.55,.32,.035,turn)
  }
  function dining(x,z,round){
    const len=round?2.15:3.29
    ao(x,z,len,round?1.95:1.05)
    if(round){
      disc(wood,x,.39,z,.84,.73,.84,'timber')
      disc(oak,x,.793,z,len,.1,len,'timber')
    }else{
      for(const s of [-1,1]) timber(wood,x+.97*s,.4,z,.17,.74,.82)
      soft(oak,x,.78,z,len,.11,1.22,0,.05,0,0,'timber')
    }
    for(let i=0;i<8;i++){
      const a=round?i*Math.PI/4:i<3?0:i<6?Math.PI:i===6?Math.PI*.5:-Math.PI*.5
      const dx=round?Math.sin(a)*1.32:i<6?(i%3-1)*1.02:Math.sin(a)*1.92
      const dz=Math.cos(a)*(round?1.32:.88)
      chair(x+dx,z+dz,a,0xd5c5ad)
      const tx=x+dx*(round?.59:.50),tz=z+dz*(round?.59:.455),ty=round?.843:.835
      part(cylinder,milk,tx,ty+.011,tz,.295,.022,.295)
      disc(0xeadfca,tx,ty+.024,tz,.207,.009)
      const ca=Math.cos(a),sa=Math.sin(a)
      for(const s of [-1,1]){
        const u=tx+.188*ca*s, v=tz-.188*sa*s
        box(bronze,u,ty+.006,v,.012,.008,.231,a)
        box(bronze,u-.081*sa,ty+.01,v-.081*ca,s>0?.021:.027,.007,.077,a)
      }
      box(i%2?0xcaba9d:0xb8aa97,tx,ty+.04,tz,.098,.022,.17,a,'fabric')
    }
    plant(x,z,.53,round?.843:.835)
  }
  function kitchen(){
    const x=6.7
    for(let i=0;i<9;i++){
      const dx=3.88+i*.66
      timber(wood,dx,.45,-5.5,.65,.9,.77)
      timber(i>6?wood:oak,dx,1.64,-5.69,.648,.68,.425)
      if(i>6){
        box(metal,dx,1.03,-5.48,.65,1.95,.78)
        box(0x786f62,dx,1.024,-5.075,.635,1.921,.023,0,'metal')
        box(bronze,dx+(i===7?.252:-.252),1.079,-5.041,.026,.748,.051)
      }else{
        box(bronze,dx,.78,-5.1,.2,.024,.032)
        box(wood,dx,1.318,-5.473,.619,.018,.015)
      }
    }
    // O tampo contorna a cuba, deixando visíveis as laterais internas.
    stone(linen,4.11,.948,-5.5,1.12,.085,.82)
    stone(linen,6.95,.948,-5.5,2.44,.085,.82)
    stone(linen,5.2,.948,-5.82,1.06,.085,.18)
    stone(linen,5.2,.948,-5.17,1.06,.085,.16)
    stone(linen,5.86,1.153,-5.872,4.62,.335,.041)
    box(0x958f82,5.2,.905,-5.49,1.06,.014,.48,0,'metal')
    for(const s of [-1,1]){
      box(0x756e63,5.2+s*.519,.951,-5.49,.022,.085,.48,0,'metal')
      box(0x756e63,5.2,.951,-5.49+s*.229,1.016,.085,.022,0,'metal')
    }
    disc(metal,5.2,.913,-5.49,.093,.005)
    disc(bronze,5.2,1.014,-5.76,.07,.048)
    disc(bronze,5.2,1.198,-5.76,.041,.321)
    part(thin,bronze,5.2,1.339,-5.62,.04,.315,.04,0,Math.PI/2)
    disc(bronze,5.2,1.302,-5.482,.042,.103)
    plant(7.74,-5.53,.53,1)
    ceramics(6.92,.991,-5.529,.42)
    soft(wood,6.6,1.128,-5.718,.315,.295,.032,-.12,.015,-.21,0,'timber')
    timber(wood,6.6,1.302,-5.755,.073,.128,.029,-.12)
    ao(5.86,-5.52,4.5,.74)
    ao(x,-3.28,4.77,1.48)
    timber(wood,x,.48,-3.28,4.22,.96,1.05)
    for(let i=-3;i<=3;i++){
      timber(oak,x+i*.599,.496,-3.816,.591,.807,.022)
      box(bronze,x+i*.599,.822,-3.841,.227,.017,.031)
    }
    stone(linen,x,.482,-2.712,4.32,.877,.089)
    for(const s of [-1,1])stone(linen,x+s*2.22,.47,-3.23,.135,.93,1.42)
    soft(milk,x,.96,-3.23,4.58,.11,1.42,0,.018,0,0,'stone')
    drape(0xc9b697,x+1.733,1.015,-2.52,.364,.681,.439)
    plant(x-1.728,-3.304,.665,1.015)
    box(0x231f1e,x+.92,1.024,-3.28,1.1,.02,.7)
    for(const i of [-1,1])for(const j of [-1,1])disc(0x4d4846,x+.92+.23*i,1.036,-3.28+.16*j,.26,.01)
    part(bowl,wood,x-.91,1.016,-3.35,.613,.122,.613,0,0,0,'timber')
    for(let i=0;i<7;i++){
      const r=i===6?0:.158,a=i*Math.PI/3
      part(orb,i%2?0xc47a2a:0x9ca74c,x-.91+r*Math.cos(a),1.164,-3.35+r*Math.sin(a),.15,.14,.151)
    }
    for(let i=-1;i<2;i++){
      part(spindle,0x72472d,x+i*.9,.01,-2.22,.396,.669,.396,0,0,0,'timber')
      part(pad,wood,x+i*.9,.655,-2.22,.507,.123,.458,0,0,0,'timber')
      box(bronze,x+i*.9,.248,-2.39,.028,.029,.117)
      box(bronze,x+i*.9,.248,-2.445,.291,.029,.026)
      ao(x+i*.9,-2.22,.292,.292)
    }
  }
  function lounge(x,z,c,t=0){
    ao(x,z,.81,.88,.045,t)
    disc(wood,x,.107,z,.626,.152,.626,'timber')
    part(pad,c,x,.145,z,.862,.322,.899,t,0,0,'fabric')
    part(shell,c,x,.276,z,1,.642,1,t,0,0,'fabric')
    part(cushion,linen,x+.167*Math.sin(t),.601,z+.167*Math.cos(t),.434,.19,.323,t,1.32,0,'fabric')
  }
  function living(x,z,compact=false){
    const count=compact?2:3
    rug(x+.1,z,5.06,compact?2.93:3.71,0xe5d4ba)
    const sofa= floor%3===0 ? 0xded3ba : 0xf7efe3
    const l=count*.92
    ao(x+1.71,z,1.22,l+.12,.047)
    soft(wood,x+1.7,.165,z,1.01,.23,l+.1,0,.05,0,0,'timber')
    soft(sofa,x+2.14,.54,z,.28,.74,l+.26)
    for(let i=0;i<count;i++) {
      const zi=z+(i-(count-1)/2)*.925
      soft(sofa,x+1.59,.35,zi,.966,.39,.922,0,.144)
      soft(sofa,x+1.93,.69,zi,.285,.55,.902,0,.115,0,-.15)
      if (i!==1||compact)part(cushion,i===0?accent:oak,x+1.63,.752,zi,.47,.226,.446,(i-.5)*.23,.08,1.29,'fabric')
    }
    for(const s of [-1,1])soft(sofa,x+1.7,.47,z+s*(l/2+.107),1.14,.538,.21)
    const side=floor%2?1:-1
    if(!compact){
      soft(sofa,x+.765,.335,z+side*.923,.714,.422,.922)
      ao(x+.765,z+side*.923,.616,.815,.046)
      drape(0xb3987e,x+.414,.544,z+side*.923,.498,.691,.362,-Math.PI*.5)
      ao(x+1.63,z-side*1.81,.369,.369,.046)
      disc(wood,x+1.63,.304,z-side*1.81,.505,.608)
      plant(x+1.63,z-side*1.81,.48,.61)
    }
    lounge(x-.975,z+.91,accent,-.98)
    lounge(x-1.12,z-.74,floor%2?accent:wood,-2.21)
    ao(x+.1,z,1.21,1.21,.052)
    disc(wood,x+.1,.196,z,.753,.29)
    part(pad,0xf2e6d5,x+.1,.313,z,1.149,.11,1.149,0,0,0,'stone')
    books(x+.08,z+.21,.418,.245)
    plant(x-.044,z-.224,.466,.417)
    disc(wood,x+.49,.21,z-.57,.51,.417)
    disc(bronze,x+.49,.45,z-.57,.665,.07)
    const media=-3.73
    ao(media+.21,z,.36,2.485)
    ceramics(media+.209,.526,z-.973,Math.PI*.5)
    for(let i=0;i<24;i++) {
      const zz=z+(i-11.5)*.099
      timber(wood,media,.81,zz,.086,1.603,.087)
    }
    timber(oak,media+.21,.28,z,.417,.488,2.53)
    box(0x2a2522,media+.105,1.124,z,.082,1.059,1.89)
    box(0x373533,media+.152,1.124,z,.011,.976,1.8)
    // O monograma permanece legível também nas plantas espelhadas.
    const mark=new THREE.Shape()
    const point=(u,v)=>[(u-36)/72*(mirrored?-1:1),(36-v)/72]
    mark.moveTo(...point(3,4))
    mark.lineTo(...point(69,4))
    mark.lineTo(...point(69,7))
    mark.quadraticCurveTo(...point(62,7),...point(62,12))
    mark.lineTo(...point(62,42))
    mark.quadraticCurveTo(...point(62,67),...point(33,68))
    mark.quadraticCurveTo(...point(17,68),...point(6,59))
    mark.quadraticCurveTo(...point(20,64),...point(33,63))
    mark.quadraticCurveTo(...point(53,62),...point(53,42))
    mark.lineTo(...point(53,12))
    mark.quadraticCurveTo(...point(53,8),...point(48,8))
    mark.lineTo(...point(20,8))
    mark.lineTo(...point(20,26))
    mark.lineTo(...point(31,26))
    mark.quadraticCurveTo(...point(37,26),...point(37,19))
    mark.lineTo(...point(40,19))
    mark.lineTo(...point(40,37))
    mark.lineTo(...point(37,37))
    mark.quadraticCurveTo(...point(37,30),...point(31,30))
    mark.lineTo(...point(20,30))
    mark.lineTo(...point(20,49))
    mark.lineTo(...point(32,49))
    mark.quadraticCurveTo(...point(42,49),...point(44,39))
    mark.lineTo(...point(47,39))
    mark.lineTo(...point(45,53))
    mark.lineTo(...point(3,53))
    mark.lineTo(...point(3,50))
    mark.quadraticCurveTo(...point(10,50),...point(10,45))
    mark.lineTo(...point(10,12))
    mark.quadraticCurveTo(...point(10,7),...point(3,7))
    mark.closePath()
    part(new THREE.ShapeGeometry(mark,5),0xe1bd80,media+.161,1.124,z,.286,.286,1,Math.PI/2,0,0,'metal')
    plant(media+.23,z+1.076,.355,.548)
  }
  function greenery(x,z,w,d,n){
    ao(x,z,w-.16,d-.092)
    timber(wood,x,.216,z,w,.42,d)
    box(0x533820,x,.435,z,w-.06,.018,d-.06)
    for(let i=0;i<n;i++)plant(x+(i-(n-1)/2)*w/n,z+(rnd()-.5)*d*.37,.38+rnd()*.58,.345)
  }
  function deckChair(x,z){
    ao(x,z,.75,1.89)
    for(const s of [-1,1])timber(wood,x,.083,z+s*.748,.694,.135,.057)
    timber(wood,x,.21,z,.824,.15,1.875)
    soft(milk,x,.357,z+.35,.77,.177,1.15)
    soft(milk,x,.516,z-.573,.77,.172,.826,0,.07,.436)
    soft(accent,x,.74,z-.733,.577,.15,.305,0,.055,.436)
    drape(linen,x+.413,.448,z+.57,.351,.809,.315,Math.PI*.5)
  }
  function terrace(){
    if(pent){
      planks(-3.8,9.94,seam,edge,oak,.003)
      const px=5.73,pz=5.56
      const w=8.265,d=2.295
      for(const s of [-1,1]){
        stone(milk,px+s*w/2,.076,pz,.161,.14,d)
        stone(milk,px,.076,pz+s*d/2,w+.155,.14,.14)
      }
      part(plane,0xffffff,px,.106,pz,w,d,1,0,-Math.PI*.5,0,'pool')
      for(let i=0;i<3;i++)box(0x90c4bf,2.57+i*.24,.115,pz,.23,.014,d-.1)
      for(let i=0;i<4;i++) deckChair(3.35+1.376*i,2.983)
      for(let i=0;i<3;i++)disc(bronze,4.029+1.376*i,.185,2.84,.406,.37)
      for(const x of [-3.55,1.08])for(const z of [1.8,5.7])timber(wood,x,1.255,z,.115,2.5,.118)
      for(const z of [1.8,5.7])timber(wood,-1.24,2.449,z,5.009,.152,.145)
      for(let i=0;i<14;i++) timber(wood,-3.614+i*.366,2.585,3.75,.103,.154,4.435)
      dining(-1.25,3.78,true)
      greenery(-1.314,6.372,4.944,.49,10)
      plant(9.174,2.32,1.76)
    }else {
      planks(-3.8,9.94,seam,edge,oak,.003)
      const z=(seam+edge)/2
      if(garden) {
        greenery(-1,5.706,4.628,.5,9)
        greenery(6.8,5.706,5.853,.5,11)
        plant(2.428,5.232,1.238)
      }
      if(floor%2){
        lounge(-2.415,z,0xaca690,-1.13)
        lounge(.828,z,0xaca690,1.13)
        disc(wood,-.84,.21,z,.93,.415)
        ao(-.84,z,.726,.726)
        disc(milk,-.84,.444,z,1.038,.062,1.038,'stone')
        plant(-.84,z,.43,.479)
      }else{
        ao(-.942,z,2.556,.761)
        ao(1.178,z,.701,.701)
        soft(accent,-.942,.32,z,2.715,.482,.853)
        soft(accent,-.942,.642,z-.35,2.72,.578,.231)
        for(const s of [-1,1])part(cushion,linen,-.942+s*.858,.735,z-.115,.469,.197,.414,s*.24,-1.306,0,'fabric')
        disc(oak,1.178,.209,z,.838,.416)
        books(1.178,z,.422,.21)
      }
      const dx=four?5.93:5.54
      timber(wood,dx,.421,z,2.56,.786,.687)
      ao(dx,z,2.474,.635)
      soft(wood,dx,.85,z,2.71,.097,.804,0,.024,0,0,'timber')
      drape(linen,dx-1.348,.9,z,.398,.751,.482,-Math.PI*.5)
      part(bowl,bronze,dx+.653,.9,z,.357,.081,.357)
      for(let j=0;j<3;j++)part(orb,j===1?0xaaae54:0xc7913f,dx+.653+.071*Math.cos(j*2.1),.999,z+.071*Math.sin(j*2.1),.118,.117,.117)
      for(let i=0;i<3;i++)chair(dx+(i-1)*.817,z+(garden?-.656:.676),garden?Math.PI:0,wood)
      plant(dx,z,.492,.9)
      plant(3.46,seam+.616,.982)
      timber(wood,9.43,.468,z,.77,.887,1.987)
      ao(9.43,z,.69,1.83)
      stone(milk,9.43,.946,z,.806,.089,2.01)
      box(metal,9.43,.998,z-.368,.688,.028,.831)
      for(let i=0;i<8;i++)box(0x999386,9.43,1.018,z-.687+i*.092,.591,.019,.024,0,'metal')
      plant(9.445,z+.655,.538,1)
    }
    planks(-9.92,-3.8,front,edge,oak,.003)
    const mid=(edge+front)/2
    if(pent||garden){
      greenery(-8.093,edge-.344,3.422,.56,7)
      plant(-9.279,front+.671,1.272)
    }
    if(pent){
      deckChair(-7.677,mid-.284)
      deckChair(-6.367,mid-.284)
    } else {
      lounge(-7.982,mid,0xebe3d7,-1.42)
      lounge(-5.37,mid,0xebe3d7,1.42)
      disc(wood,-6.656,.203,mid,.717,.395)
      ao(-6.656,mid,.555,.555)
      books(-6.656,mid,.413,-.423)
    }
    plant(-4.351,edge-.609,1.17)
    for(const s of [-1,1]){
      const start=s<0?front:seam
      const z=(start+edge)/2
      box(0x98bcc3,s*9.94,.532,z,.023,1.06,edge-start,0,'glass')
      box(metal,s*9.94,1.067,z,.04,.037,edge-start)
    }
    rail(-9.94,9.94,edge-.043)
  }

  // Laje contínua e recortes por família de planta.
  const mid=(edge-6)/2
  box(0x4c3d30,0,-.244,mid,19.854,.175,edge+5.862)
  box(0xb2a393,0,-.123,mid,20.163,.159,edge+6.126)
  box(0xf4e7d5,0,-.172,mid,20.198,.078,edge+6.168)
  planks(-9.94,-3.8,-6,front,oak)
  planks(-3.8,four?3.2:-1.2,-6,-1.5,oak)
  const start=four?3.2:-1.2
  const slab=0xebdfcb
  stone(slab,start/2+5,-.021,-3.75,10-start,.042,4.5)
  stone(slab,3.1,-.021,(seam-1.5)/2,13.8,.042,seam+1.5)
  for(let x=-3.8;x<10;x+=1.24){
    const z=x>=start?-5.925:-1.5
    box(0xd8cab6,x,.003,(z+seam)/2,.009,.005,seam-z)
  }
  for(let z=seam;z>-6;z-=1.24) {
    const x=z<-1.5?start:-3.8
    box(0xd8cab6,(x+10)/2,.003,z,10-x,.005,.01)
  }
  wall(0,-5.941,20,.154,2.162)
  wall(-9.924,(front-6)/2,.154,front+6,1.553)
  wall(9.924,(seam-6)/2,.154,seam+6,1.468)
  for(let i=0;i<(four?3:2);i++){
    const x=-10+4.4*i
    bath(x+.102,-5.852,1.529,2.536)
    wall(x+4.4,-3.75,.135,4.5,1.51)
    wall(x+.296,-1.5,.59,.116,1.135)
    wall(x+2.94,-1.5,2.917,.116,1.135)
    const bx=x+3.022
    const textile=palette[(floor+i*2)%palette.length]
    bed(bx,-5.82,1.486,false,textile)
    if(i===2){
      art(bx-.32,-5.815,.56,.69,1.75,textile)
      art(bx+.32,-5.815,.56,.69,1.75,0xbda07d)
    }else art(bx,-5.815,1.115,.593,1.684,textile)
    for(let j=0;j<3;j++) timber(wood,x+2.158+j*.728,.595,-1.837,.718,1.186,.483)
    plant(x+.465,-2.796,.869)
  }
  wall(-7.513,-.48,4.956,.133,1.524)
  wall(-4.032,-.48,.464,.133,1.524)
  wall(-3.8,(front-.48)/2,.154,front+.48,1.58)
  bath(-9.842,-.374,2.037,2.588)
  bed(-6.39,-.371,1.953,true)
  plant(-4.46,front-.589,1.14)
  if(garden)plant(-9.212,front-.484,.657)
  rail(-9.869,-3.812,front,1.411,true)
  rail(-3.79,9.869,seam,1.411,true)
  if(pent)rail(-3.79,-3.79+.03,front)
  if(!four) {
    const desk=floor%2===1
    if(desk||garden){
      ao(.944,-5.298,3.518,.832)
      timber(oak,.944,.797,-5.298,3.65,.089,.964)
      timber(wood,-.544,.406,-5.29,.621,.762,.815)
      timber(wood,2.44,.406,-5.29,.621,.762,.815)
      box(metal,1.014,1.206,-5.514,1.079,.638,.074)
      box(0x232524,1.014,1.206,-5.474,1.044,.605,.009)
      box(metal,1.014,.896,-5.527,.091,.103,.042)
      soft(0x675645,1.014,.855,-5.036,.517,.021,.156,0,.009,0,0,'metal')
      box(metal,1.014,.862,-5.27,.777,.021,.234)
      books(-.221,-5.31,.852,-.15)
      chair(.99,-4.39,0)
      plant(2.229,-5.263,.581,.853)
    }else{
      soft(0xb6a893,.868,.332,-5.11,2.664,.426,.918)
      ao(.868,-5.11,2.48,.714)
      ao(.917,-3.9,.835,.835)
      part(cushion,accent,-.012,.689,-5.234,.432,.21,.415,.21,-1.24,0,'fabric')
      soft(0xb6a893,.623,.646,-5.458,2.956,.714,.234)
      art(.848,-5.792,1.522,.905,1.339)
      disc(oak,.917,.206,-3.9,1.003,.41)
      books(.917,-3.9,.423,.166)
    }
    if(garden) {
      wall(2.99,-3.74,.146,4.418,1.447)
      wall(-.041,-1.501,2.335,.125,1.219)
    }
    plant(-.592,-2.256,1.129)
  }
  kitchen()
  const livingZ=pent?-.142:(seam-.535)/2
  living(-.896,livingZ,pent)
  dining(four?5.543:5.321,pent?-.347:1.104,!pent&&floor%3===1)
  if(!pent){
    timber(wood,9.479,.413,.204,.62,.826,3.177)
    ao(9.479,.204,.58,3.001)
    stone(milk,9.479,.84,.204,.64,.064,3.221)
    plant(9.404,1.162,.695,.88)
    books(9.422,-.626,.885,1.55)
    plant(8.73,seam-.746,1.466)
  }
  terrace()

  function texture(layer) {
    const side=layer==='occlusion'?48:128
    const bytes=new Uint8Array(side*side*4)
    for(let j=0;j<side;j++)for(let i=0;i<side;i++){
      const x=i/side,z=j/side,p=(j*side+i)*4
      let red=255,green=255,blue=255,alpha=255
      if(layer==='occlusion'){
        const r=Math.hypot(Math.max(0,Math.abs(2*x-1)-.591),Math.max(0,Math.abs(2*z-1)-.591))
        alpha=209*Math.max(0,1-r/.407)**1.76
      }else if(layer==='timber'){
        const y=z+.003*Math.sin(6.283*x+12*z)+.005*Math.sin(12.566*x-13*z)
        const noise=Math.sin(227*y)+Math.sin(88*y)+Math.sin(63*y)+Math.sin(y*294)
        red=green=blue=234+4.1*noise+6*(rnd()-.5)
      }else{
        const shine=Math.abs(Math.sin(23*x+4*Math.sin(23*z))+.42*Math.sin(31*z+3*Math.cos(37*x)))
        const ref=shine<.15?53:0
        red=21+ref+21*x; green=124+ref+32*shine+31*x;blue=135+ref+28*shine+31*x
      }
      bytes.set([red,green,blue,alpha],p)
    }
    const tex=new THREE.DataTexture(bytes,side,side)
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping
    tex.magFilter=THREE.LinearFilter
    tex.minFilter=THREE.LinearMipmapLinearFilter
    tex.generateMipmaps=true
    if(layer==='pool') tex.colorSpace=THREE.SRGBColorSpace
    tex.needsUpdate=true
    return tex
  }
  for(const [layer,b] of Object.entries(buckets)){
    const geometry=new THREE.BufferGeometry()
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3))
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3))
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3))
    if(b.uv.length)geometry.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2))
    geometry.setIndex(b.idx)
    const glass=layer==='glass', shadow=layer==='occlusion'
    let mat
    if(shadow)mat=new THREE.MeshBasicMaterial({transparent:true,map:texture(layer),color:0x391e0d,depthWrite:false,opacity:.52})
    else if(glass)mat=new THREE.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,opacity:.19})
    else mat=new THREE.MeshStandardMaterial({
      vertexColors:true,
      roughness:({pool:.28,stone:.45,fabric:.94,metal:.34,leaf:.59})[layer]??.81,
      metalness:layer==='metal'?.42:0,
      side:layer==='leaf'?THREE.DoubleSide:THREE.FrontSide,
      map:layer==='timber'||layer==='pool'?texture(layer):null
    })
    const mesh=new THREE.Mesh(geometry,mat)
    mesh.castShadow=mesh.receiveShadow=!glass&&!shadow
    mesh.name=layer
    if(glass)mesh.renderOrder=2
    group.add(mesh)
  }
  const points=[
    [-.221,1.087,livingZ],[6.714,1.463,-3.262],[-6.208,1.111,1.265],[-2.58,1.202,-4.26],
    [pent?5.684:5.349,pent?.697:1.359,pent?5.604:(edge+front)*.5]
  ].map(p=>new THREE.Vector3(...p))
  // A ala íntima alterna de lado junto com os pontos de visita.
  if (mirrored) {
    group.scale.x = -1
    for (const point of points) point.x *= -1
  }
  return {group,points}
}
