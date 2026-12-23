/* Abertura e iluminação em tempo real. */
;(()=>{
 'use strict'
 const get=id=>document.getElementById(id)
 const opening=get('opening'),drawing=opening.querySelector('canvas'),hero=get('inicio')
 const picture=get('scene').querySelector('img')
 const motion=window.WedgeMotion
 const night=get('night'),pause=get('pauseScene')
 let film=0,deadline,closing=false,visible=true,paused=motion.matches
 let dark=false,filmStart=0,previousDraw=0,ready=false
 picture.decode().catch(()=>{}).finally(()=>ready=true)
 function finish(immediate=false){
   clearTimeout(deadline)
   cancelAnimationFrame(film)
   if(!opening.open||closing)return
   closing=true
   const end=()=>{
     opening.close()
     closing=false
     window.orbita.dispose()
     drawing.width=drawing.height=1
     refresh()
   }
   if(immediate||motion.matches)return end()
   opening.style.pointerEvents='none'
   const out=opening.animate([{opacity:1},{opacity:0}],{duration:470,easing:'ease-in-out'})
   out.finished.then(end,end)
 }
 function sizeTower(){
   const size=Math.min(1152,Math.round(drawing.clientWidth*Math.max(1.5,devicePixelRatio)))
   if(drawing.width!==size)drawing.width=drawing.height=size
 }
 function rotate(stamp){
   if(closing||!opening.open)return
   const p=filmStart?Math.min(1,(stamp-filmStart)/2980):0
   const turn=p-Math.sin(2*Math.PI*p)*.48/(2*Math.PI)-Math.sin(4*Math.PI*p)*.42/(4*Math.PI)
   if(!filmStart||stamp-previousDraw>=15||p===1){
     try{
       if(!window.orbita(drawing,turn)){
         film=requestAnimationFrame(rotate)
         return
       }
     }catch{return finish(true)}
     if(!filmStart)filmStart=stamp
     previousDraw=stamp
   }
   if(motion.matches)return
   if(p===1&&ready)return finish()
   film=requestAnimationFrame(rotate)
 }
 async function intro(){
   if(!window.orbita||opening.open)return
   filmStart=previousDraw=0
   opening.style.pointerEvents=''
   opening.showModal()
   sizeTower()
   get('skip').textContent=motion.matches?'Entrar':'Pular abertura'
   if(!motion.matches){
     deadline=setTimeout(()=>finish(true),4150)
     drawing.animate([{opacity:.12},{opacity:1}],{duration:350,easing:'ease-out'})
   }
   refresh()
   try{
     if(!window.edyFachada)await window.EDYResource('torre-textura')
     if(!opening.open||closing)return
     window.orbitaTextura()
     film=requestAnimationFrame(rotate)
   }catch{finish(true)}
 }
 window.addEventListener('resize',()=>{
   if(!opening.open||closing)return
   sizeTower()
   if(motion.matches)window.orbita(drawing,0)
 })
 opening.oncancel=e=>{e.preventDefault();finish(true)}
 get('skip').onclick=()=>finish(true)
 get('replay').onclick=()=>{
   window.scrollTo({top:0,behavior:'instant'})
   get('replay').blur()
   intro()
 }
 // A animação externa é decodificada somente enquanto a fachada está visível.
 const day=get('filmDay'),evening=get('filmNight')
 const cinema=get('cinema'),switcher=hero.querySelector('.switch')
 let clean=false,change=0
 const filmNow=()=>dark?evening:day
 function prepare(video){
   if(!video.hasAttribute('src')){
     video.muted=true
     video.src=video.dataset.src
     video.load()
   }
 }
 const active=()=>!document.hidden&&visible&&!document.querySelector('dialog[open]')
 function refresh(){
   const video=filmNow(),other=dark?day:evening
   other.pause()
   if(!active()||paused||motion.matches){video.pause();return}
   prepare(video)
   video.play().catch(e=>{
     if(e.name==='NotAllowedError'&&filmNow()===video)pauseScene(true)
   })
 }
 function pauseScene(value){
   paused=value||motion.matches
   pause.hidden=motion.matches||!!filmNow().error
   pause.classList.toggle('paused',paused)
   pause.title=paused?'Animar cenário':'Pausar cenário'
   pause.setAttribute('aria-label',pause.title)
   refresh()
 }
 for(const video of [day,evening]){
   video.addEventListener('error',()=>{
     video.classList.add('failed')
     if(video===filmNow())pause.hidden=true
   })
 }
 night.onclick=()=>{
   const old=filmNow(),token=++change
   dark=!dark
   if(dark&&!evening.hasAttribute('poster')){
     get('dusk').classList.add('prepared')
     evening.poster=evening.dataset.poster
   }
   const video=filmNow()
   night.textContent=dark?'Ver entardecer':'Ver à noite'
   picture.alt='Fachada do EDY JARDINS '+(dark?'à noite':'ao entardecer')+' em São Paulo'
   hero.classList.toggle('noite',dark)
   pause.hidden=motion.matches||!!video.error
   if(motion.matches){refresh();return}
   prepare(video)
   function align(){
     if(motion.matches||token!==change||!Number.isFinite(video.duration))return
     video.currentTime=old.currentTime%video.duration
     if(active()&&!paused)video.play().catch(()=>{})
   }
   if(video.readyState>=1)align()
   else video.addEventListener('loadedmetadata',align,{once:true})
   setTimeout(()=>{if(token===change)refresh()},1550)
 }
 pause.onclick=()=>pauseScene(!paused)
 // Tela limpa, com a tomada inteira inclusive em orientação vertical.
 function isolate(value){
   clean=value
   if(clean)window.scrollTo({top:0,behavior:'instant'})
   document.documentElement.classList.toggle('cinema',clean)
   resetView()
   for(const el of document.querySelectorAll('#nav,.intro,#marker,#levels,.paper,footer'))el.inert=clean
   cinema.title=clean?'Voltar à fachada':'Ver cena completa'
   cinema.setAttribute('aria-label',cinema.title)
   cinema.innerHTML=clean?'Voltar':switcher.dataset.symbol
 }
 switcher.dataset.symbol=cinema.innerHTML
 cinema.onclick=()=>isolate(!clean)
 // No celular, o toque alterna entre o quadro completo e um recorte navegável.
 const frame=get('landscape'), scene=get('scene')
 let zoom=false, drag=null, shift=0
 function resetView(){
   drag=null
   zoom=false
   shift=0
   scene.style.removeProperty('transform')
   frame.classList.remove('closeup')
 }
 function frameAt(x){
   const scale=Math.max(1,Math.min(3.6,hero.clientHeight*.87/frame.clientHeight))
   const limit=frame.clientWidth*(scale-1)*.5
   shift=Math.min(limit,Math.max(-limit,x))
   scene.style.transform='translateX(-50%) translateX('+shift+'px) scale('+scale+')'
 }
 frame.onpointerdown=e=>{
   if(!clean||e.button!==0||hero.clientHeight<=frame.clientHeight*1.35)return
   drag={x:e.clientX,y:e.clientY,shift,id:e.pointerId}
   frame.setPointerCapture(e.pointerId)
 }
 frame.onpointermove=e=>{
   if(zoom&&drag?.id===e.pointerId)frameAt(drag.shift+e.clientX-drag.x)
 }
 frame.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return
   const tap=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6
   drag=null
   if(!tap)return
   if(zoom)return resetView()
   zoom=true
   frame.classList.add('closeup')
   frameAt((frame.clientWidth/2-e.clientX)*2.3)
 }
 frame.onpointercancel=()=>{drag=null}
 window.addEventListener('resize',()=>{if(clean)resetView()})
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&clean)isolate(false)})
 motion.addEventListener('change',()=>{if(motion.matches)finish(true);pauseScene(motion.matches)})
 document.addEventListener('visibilitychange',refresh)
 new MutationObserver(refresh).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']})
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(hero)
 if(!paused)prepare(day)
 if(!motion.matches&&!location.hash&&scrollY<12)intro()
 pauseScene(paused)
})()
