// O céu usa o espaço da foto e permanece alinhado ao ampliar ou arrastar.
;(() => {
  // Abscissas do nascente e poente, linha dos telhados, altura do arco e raio.
  const paths={
    balcony:[118,427,394,155,11],pool:[651,962,458,216,11],
    master:[201,507,247,129,10],panorama:[403,700,382,153,10],
    living:[152,289,178,60,8],cobertura:[192,316,367,93,9],
    kitchen:[23,41,143,40,5],suite:[238,323,195,108,8]
  }
  const layer=document.getElementById('skyPass')
  const ctx=layer.getContext('2d')
  const masks=new Map()
  let active=null,loading=false
  const mix=(a,b,t)=>a+(b-a)*t
  const tones=[
    [7, [67,118,169],[245,172,138],[255,202,144]],
    [9, [89,151,204],[178,211,232],[255,237,212]],
    [12.75,[57,135,202],[146,199,236],[231,239,239]],
    [16,[86,145,196],[196,207,221],[255,223,176]],
    [17.65,[79,101,153],[220,143,136],[255,166,94]],
    [18.5,[38,59,101],[120,102,139],[231,135,96]],
    [19,[10,27,56],[41,67,110],[108,104,135]]
  ]
  function palette(hour){
    const end=Math.max(1,tones.findIndex(t=>t[0]>=hour)),a=tones[end-1],b=tones[end]
    const t=(hour-a[0])/(b[0]-a[0])
    return [1,2,3].map(i=>'rgb('+a[i].map((c,j)=>Math.round(mix(c,b[i][j],t)))+')')
  }
  // Pequenas aberturas das torres no horizonte da varanda.
  const windows=[
    [34,395],[46,401],[40,413],[49,423],[68,419],[98,399],[111,397],[113,422],[107,426],
    [125,410],[140,416],[157,423],[159,434],[176,418],[181,430],[199,405],[208,395],[203,425],
    [222,416],[228,407],[233,397],[233,435],[246,414],[257,422],[285,409],[317,395],[332,388],
    [327,401],[341,414],[332,421],[354,408],[364,426],[380,410],[391,419],[402,438],[414,431],
    [423,420],[431,432],[453,416],[464,404],[456,434],[467,437],[481,420],[500,425]
  ]
  let buildings
  function cityLights(){
    if(buildings)return buildings
    buildings=document.createElement('canvas')
    buildings.width=520;buildings.height=68
    const lights=buildings.getContext('2d')
    lights.shadowColor='#ffc36a';lights.shadowBlur=3
    windows.forEach(([u,v],i)=>{
      lights.globalAlpha=(1-(i%6)*.1)*.82
      lights.fillStyle=i%4?'#ffe1aa':'#dfedff'
      lights.fillRect(u,v-380,i%3?1.7:3.3,1.6)
    })
    return buildings
  }
  function render(key,hour){
    active=key
    if(!hour||!paths[key]){layer.hidden=true;return}
    if(!window.EDYSkyMasks){
      layer.hidden=true
      if(!loading){
        loading=true
        window.EDYResource('mascaras-ceu').then(()=>{
          if(!active||!window.EDYLight.hour)return
          window.lente.sunFocus(active)
          render(active,window.EDYLight.hour)
        }).catch(()=>{loading=false})
      }
      return
    }
    const [[left,top,w,h],data]=window.EDYSkyMasks[key]
    let mask=masks.get(key)
    if(!mask){
      mask=new Image()
      masks.set(key,mask)
      mask.onload=()=>{if(active===key)render(key,window.EDYLight.hour)}
      mask.src='data:image/png;base64,'+data
    }
    if(!mask.naturalWidth){layer.hidden=true;return}
    if(layer.width!==w||layer.height!==h){
      layer.width=w;layer.height=h
      Object.assign(layer.style,{left:left/16.72+'%',top:top/9.41+'%',width:w/16.72+'%',height:h/9.41+'%'})
    }
    const {phase,altitude,visibility,day,dusk}=window.EDYLight.solar(hour)
    const [start,end,horizon,rise,radius]=paths[key]
    const x=mix(start,end,phase)
    const y=horizon-1.55*radius-rise*altitude+Math.max(0,hour-17.6)**2*radius*4
    ctx.clearRect(0,0,w,h)
    const sky=ctx.createLinearGradient(0,horizon-425,0,horizon+15)
    const [topColor,midColor,base]=palette(hour)
    sky.addColorStop(0,topColor)
    sky.addColorStop(.68,midColor)
    sky.addColorStop(1,base)
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h)
    ctx.save()
    ctx.globalCompositeOperation='overlay'
    ctx.globalAlpha=.62-.2*dusk
    ctx.drawImage(mask,0,0)
    ctx.restore()
    if(visibility>0){
      const r=radius*(1-.25*day)
      const glow=ctx.createRadialGradient(x,y,0,x,y,18*r)
      const warm=mix(135,242,day)
      const tint='rgba(255,'+warm+','+mix(37,210,day)+','
      glow.addColorStop(0,'#fffffc')
      glow.addColorStop(.047,'#fffef1')
      glow.addColorStop(.057,'#fff7c5')
      glow.addColorStop(.065,tint+'.78)')
      glow.addColorStop(.135,tint+'.46)')
      glow.addColorStop(.32,tint+'.25)')
      glow.addColorStop(.64,tint+'.08)')
      glow.addColorStop(1,tint+'0)')
      ctx.save()
      ctx.globalAlpha=visibility
      ctx.globalCompositeOperation='screen'
      ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
      ctx.restore()
    }
    ctx.save()
    ctx.globalCompositeOperation='destination-in'
    ctx.drawImage(mask,0,0)
    ctx.restore()
    // Atenua o reflexo fixo do pôr do sol na casca e nos telhados.
    if(key==='balcony'){
      ctx.save()
      ctx.globalCompositeOperation='destination-over'
      ctx.translate(514,373)
      ctx.scale(1,1.35)
      const flare=ctx.createRadialGradient(0,0,0,0,0,85)
      flare.addColorStop(0,'rgba(58,35,20,.87)')
      flare.addColorStop(.28,'rgba(60,41,30,.67)')
      flare.addColorStop(1,'rgba(68,45,33,0)')
      ctx.fillStyle=flare;ctx.fillRect(-85,-85,170,170)
      ctx.restore()
    }
    if(key==='balcony'&&dusk>0){
      ctx.save()
      ctx.globalAlpha=dusk
      ctx.drawImage(cityLights(),0,380)
      ctx.restore()
    }
    if(layer.hidden)layer.hidden=false
  }
  window.EDYSky={render,focus(key){
    if(!paths[key])return null
    const [x]=window.EDYSkyMasks[key][0]
    const [a,b]=paths[key]
    return (x+(a+b)/2)/1672
  }}
})()
