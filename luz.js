// Reiluminação ilustrativa em coordenadas da fotografia. Nenhum cálculo geográfico.
;(() => {
  const photo=document.getElementById('photo')
  const pass=document.getElementById('lightPass')
  const W=360,H=203
  // Sentido, abertura, áreas receptoras e, quando presente, plano vertical.
  const scenes={
    jardim:[-1,[234,0,126,116],[[35,131,166,122,302,146,360,163,360,203,108,203],[187,91,306,95,315,150,240,123]], [0,7,90,24,86,126,0,148]],
    living:[1,[0,34,106,113],[[0,164,115,125,248,139,359,181,359,203,32,203],[93,109,211,103,244,133,109,135]], [262,34,358,0,358,179,262,121]],
    panorama:[-1,[211,15,149,103],[[0,158,171,130,274,155,348,203,0,203],[210,88,360,114,360,200,242,166]], [0,0,88,31,88,127,0,198]],
    cobertura:[1,[0,18,105,107],[[0,124,92,115,160,168,293,169,338,203,9,203],[21,110,116,125,57,186,0,155]], [257,35,360,0,360,155,253,114]],
    kitchen:[1,[0,14,58,131],[[0,141,60,114,87,183,328,176,360,203,0,203],[79,109,309,107,328,120,79,121]], [80,121,328,121,329,172,80,181]],
    master:[-1,[176,27,139,96],[[132,203,194,164,236,138,306,117,327,203],[48,117,153,105,215,113,189,132,58,131]], [16,22,152,45,152,107,25,118]],
    suite:[-1,[265,0,95,123],[[36,128,131,120,190,203,0,203],[163,146,277,130,360,172,360,203,184,203]], [0,6,57,26,57,115,0,106]],
    balcony:[-1,[232,30,128,139],[[24,203,133,144,208,163,303,143,355,203],[123,139,213,112,247,138,173,151]], [0,1,110,60,110,148,0,202]],
    pool:[-1,[165,0,195,133],[[0,203,120,131,207,125,292,203],[187,116,360,141,360,203,289,203]], [0,0,113,57,113,139,0,166]],
    chegada:[1,[0,12,127,156],[[45,203,121,148,244,148,337,203]], [78,73,279,73,279,147,78,147]],
    hall:[1,[0,0,118,150],[[21,203,158,132,240,132,360,203]], [246,43,360,0,360,166,246,122]],
    elevadores:[-1,[331,0,29,169],[[0,203,65,160,344,164,360,203]], [0,0,69,26,69,153,0,183]]
  }
  // Amostras de cor e direção. A interpolação mantém as sombras em movimento contínuo.
  const times=[
    [7, [.905,.814,.85],[.022,.023,.05],'#ffbf79','#f6bd99',2.32,329,.47,25,.38],
    [9, [.98,1.074,1.22],[.011,.02,.04],'#fff2d1','#d2edff',1.18,284,.52,14,.26],
    [12,[1.09,1.18,1.32],[.008,.012,.022],'#fff9ec','#c1e6ff',.32,155,.44,3,.21],
    [15,[1.08,1.075,1.045],[.006,.008,.009],'#ffdf99','#fff4d9',1.68,238,.59,-18,.26],
    [17,[.94,.865,.89],[.014,.009,.025],'#ffbc6f','#ffcc8f',2.58,340,.67,-28,.5],
    [18,[.825,.72,.787],[.015,.015,.045],'#ffa160','#e39383',3.1,365,.36,-36,.51],
    [19,[.565,.572,.701],[.014,.023,.062],'#ff9957','#537bc9',3.55,385,0,-43,.35]
  ]
  function sample(hour){
    const i=times.findIndex(row=>row[0]>=hour)
    const a=times[Math.max(0,i-1)],b=times[i]
    const u=(hour-a[0])/(b[0]-a[0]||1)
    const mix=(x,y)=>x+(y-x)*u
    const at=k=>mix(a[k],b[k])
    const rgb=k=>a[k].map((v,c)=>mix(v,b[k][c]))
    const hex=k=>'#'+[1,3,5].map(j=>Math.round(mix(...[a,b].map(r=>parseInt(r[k].slice(j,j+2),16)))).toString(16).padStart(2,'0')).join('')
    return {rgb:rgb(1),lift:rgb(2),sun:hex(3),sky:hex(4),slope:at(5),reach:at(6),power:at(7),offset:at(8),shade:at(9)}
  }
  const element=tag=>document.createElementNS('http://www.w3.org/2000/svg',tag)
  const svg=element('svg'),filter=element('filter'),transfer=element('feComponentTransfer')
  svg.setAttribute('aria-hidden','true')
  svg.style.cssText='position:absolute;width:0;height:0;pointer-events:none'
  filter.id='edyHour'
  filter.setAttribute('color-interpolation-filters','sRGB')
  const channels=[...'RGB'].map(c=>{
    const fn=element('feFunc'+c)
    fn.setAttribute('type','table')
    transfer.append(fn)
    return fn
  })
  filter.append(transfer)
  svg.append(filter)
  document.body.append(svg)
  function grade(t){
    channels.forEach((fn,c)=>{
      const values=Array.from({length:17},(_,i)=>{
        const value=t.lift[c]+i/16*t.rgb[c]
        return value<.8?value:.8+.2*(1-Math.exp(-5*(value-.8)))
      })
      fn.setAttribute('tableValues',values.join(' '))
    })
    photo.style.filter='url(#edyHour)'
  }
  const scratch=document.createElement('canvas')
  const scale=2
  pass.width=scratch.width=W*scale;pass.height=scratch.height=H*scale
  const ctx=scratch.getContext('2d'),out=pass.getContext('2d')
  ctx.scale(scale,scale)
  let current
  function project(zone,vertical,dir,t,source){
    ctx.save()
    ctx.beginPath()
    for(let i=0;i<zone.length;i+=2)ctx.lineTo(zone[i],zone[i+1])
    ctx.closePath()
    ctx.clip()
    const y0=Math.min(...zone.filter((_,i)=>i%2))
    const start=source+t.offset*dir
    const reach=vertical?W:t.reach
    const light=ctx.createLinearGradient(source,0,source+dir*reach,0)
    light.addColorStop(0,t.sun)
    light.addColorStop(.7,t.sun+'bf')
    light.addColorStop(1,t.sun+'00')
    ctx.globalAlpha=t.power*(vertical?.87:1)
    ctx.fillStyle=light
    const slope=vertical?.18:t.slope
    // As sombras dos caixilhos mudam de direção entre piso e paredes.
    const step=vertical?40:50
    for(let i=-9;i<=10;i++){
      const x=start+i*step*dir,shift=dir*slope*(H-y0)
      ctx.beginPath()
      ctx.moveTo(x,y0)
      ctx.lineTo(x+dir*(step-5),y0)
      ctx.lineTo(x+shift+dir*(step-5),H)
      ctx.lineTo(x+shift,H)
      ctx.closePath()
      ctx.fill()
    }
    ctx.restore()
  }
  function render(){
    const hour=current?window.EDYLight.hour:null
    window.EDYSky.render(current,hour)
    window.lente.sunFocus(hour&&window.EDYSkyMasks?current:null)
    pass.hidden=!hour
    if(!hour)photo.style.filter=''
    if(current==='cobertura')document.getElementById('detail').textContent=hour
      ?'O estar se estende até o deque da piscina.'
      :'No fim do dia, o estar se estende até o deque da piscina.'

    if(!hour||!current)return
    const [dir,[x,y,w,h],planes,wall]=scenes[current]
    const t=sample(hour),cx=x+w/2,cy=y+h/2
    const {visibility,dusk}=window.EDYLight.solar(hour)
    t.power*=visibility
    grade(t)
    ctx.clearRect(0,0,W,H)
    ctx.save()
    ctx.translate(cx,cy)
    ctx.scale(w*.91,h*.94)
    const sky=ctx.createRadialGradient(0,0,0,0,0,1)
    sky.addColorStop(0,t.sky+'cc')
    sky.addColorStop(.56,t.sky+'71')
    sky.addColorStop(1,t.sky+'00')
    ctx.fillStyle=sky;ctx.fillRect(-1,-1,2,2)
    ctx.restore()
    const far=dir===1?W:0
    const shade=ctx.createLinearGradient(cx,0,far,0)
    shade.addColorStop(0,'#1d273000')
    shade.addColorStop(1,'rgba(29,42,61,'+t.shade+')')
    ctx.fillStyle=shade;ctx.fillRect(0,0,W,H)
    for(const plane of planes)project(plane,false,dir,t,cx)
    if(wall){
      const edge=dir===1?W*.52:W*.48
      project(wall,true,dir,t,cx+(edge-cx)*Math.min(1,Math.abs(hour-12)/3))
    }
    if(current==='balcony'&&dusk){
      ctx.save()
      ctx.globalAlpha=dusk
      for(const [u,v,size] of [[175,54,38],[168,116,63],[253,83,23]]){
        const lamp=ctx.createRadialGradient(u,v,0,u,v,size)
        lamp.addColorStop(0,'#ffe8bae0')
        lamp.addColorStop(.45,'#ffbe757a')
        lamp.addColorStop(1,'#ffb15900')
        ctx.fillStyle=lamp
        ctx.fillRect(u-size,v-size,size*2,size*2)
      }
      ctx.restore()
    }
    out.clearRect(0,0,pass.width,pass.height)
    out.filter='blur(3px)'
    out.drawImage(scratch,0,0)
  }
  window.EDYLight.subscribe(()=>{if(current)render()})
  window.luzDaFoto={
    open(key){current=key;render()},
    reset(){current=null;render()}
  }
})()
