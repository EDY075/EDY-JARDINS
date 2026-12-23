'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const paths={
 walk:'M15 4a1.8 1.8 0 1 1-3.6 0A1.8 1.8 0 0 1 15 4ZM5 13l2-4 5-2 4 5 4 1M12 7l-2 8-5 6m5-7 5 2 2 6',
 fit:'M8 4H3v5M16 4h5v5M3 15v5h5M21 15v5h-5',
 zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6M10 7v6m-3-3h6',
 eye:'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 photo:'M3 4h18v16H3zM3 16l6-6 6 6 3-3 3 3M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 menu:'M3 8h18M3 16h18',
 x:'m5 5 14 14M5 19 19 5',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 plan:'M3 3h18v18H3zM12 3v9H3m9 0v3m0 4v2m4-12h5',
 spin:'M21 12c0 7-18 7-18 0s18-7 18 0ZM12 3v18',
 reset:'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M9 12h6M12 9v6'
}
const icon=k=>'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const types=[
 {name:'Jardim',lo:1,hi:6,area:218,suites:3,cars:3,story:'Jardineiras acompanham a varanda de ponta a ponta. Um escritório separado da sala dá privacidade para trabalhar.'},
 {name:'Horizonte',lo:7,hi:12,area:228,suites:3,cars:3,story:'As portas de vidro se abrem para a varanda gourmet. Estar e jantar se encontram em uma sala ampla, voltada para a cidade.'},
 {name:'Panorama',lo:13,hi:17,area:236,suites:4,cars:4,story:'Quatro suítes se distribuem na ala íntima. Na outra ponta, a cozinha se abre para a mesa de jantar e a varanda.'},
 {name:'Cobertura',lo:18,hi:18,area:256,suites:3,cars:4,story:'No último andar, o living se abre para um terraço com piscina privativa, deque de madeira e uma área de refeições sob o pergolado.'}
]
const getType=n=>types.find(t=>n>=t.lo&&n<=t.hi)
const info=t=>t.area+' m² · '+t.suites+' suítes'
const range=t=>t.lo===t.hi?'18º andar':t.lo+'º ao '+t.hi+'º andar'
const residences=$('#types'),choices=$('#choices'),scene=$('#scene'),marker=$('#marker'),glow=$('#glow')
const picker=$('#picker'),unit=$('#unit'),tour=$('#tour'),visit=$('#visit')
const reduced=window.WedgeMotion
// As fotos editoriais são requisitadas somente perto da área visível.
const lazyImages=$$('img[data-src]')
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries)if(isIntersecting){
     target.src=target.dataset.src
     observer.unobserve(target)
   }
 },{rootMargin:'240px'})
 lazyImages.forEach(img=>observer.observe(img))
}else lazyImages.forEach(img=>img.src=img.dataset.src)
for(const t of types){
 residences.insertAdjacentHTML('beforeend','<button data-open="'+t.hi+'"><b>'+t.name+'</b><span>'+range(t)+'</span><span>'+t.area+' m²</span><span>'+t.suites+' suítes</span><span class="viewPlan">Ver planta</span></button>')
 let buttons=''
 for(let n=t.lo;n<=t.hi;n++)buttons+='<button data-open="'+n+'" aria-label="'+n+'º andar, '+t.name+'">'+n+'º</button>'
 choices.insertAdjacentHTML('afterbegin','<h3>'+t.name+' · '+info(t)+'</h3><section>'+buttons+'</section>')
}
// Limites de cada laje na fotografia de 1672 × 941.
const lines=[22,94,135,176,217,258,299,340,381,423,463,505,545,587,628,669,709,750,791,905]
const levels=$('#levels')
scene.append(marker)
let floor=11, selectedFloor=null, currentRoom=0, transition=0, viewId=0
for(let j=0;j<=18;j++){
 const n=18-j, b=document.createElement('button')
 b.style.top=lines[j]/9.41+'%'
 b.style.height=(lines[j+1]-lines[j])/9.41+'%'
 b.setAttribute('aria-label',n?n+'º andar, '+getType(n).name+', ver planta':'Conhecer o térreo')
 b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!transition&&!unit.open&&!tour.open) select(n)}
 b.onfocus=()=>{if(b.matches(':focus-visible')&&!unit.open&&!tour.open&&!transition)select(n)}
 b.onclick=()=>n?enter(n,true):startLobby()
 b.onkeydown=e=>{
   const k=e.key==='ArrowUp'?j-1:e.key==='ArrowDown'?j+1:-1
   if(levels.children[k]){e.preventDefault();levels.children[k].focus()}
 }
 levels.append(b)
}
function select(n){
 floor=n
 const j=18-n,t=getType(n),middle=(lines[j]+lines[j+1])/2/941
 glow.style.top=(lines[j]+2)/9.41+'%'
 glow.style.height=(lines[j+1]-lines[j]-4)/9.41+'%'
 $('#current').textContent=n?n+'º andar':'Térreo'
 $('.consult').textContent=n?'Ver planta':'Entrar'
 $('#meta').textContent=n?t.name+' · '+t.area+' m²':'Entrada e hall'
 const w=scene.clientWidth,h=scene.clientHeight
 marker.style.left='calc(50% + '+w*.1036+'px)'
 const top=h*middle
 marker.style.top=Math.max(68,Math.min(h-152,top))+'px'
 const thread=$('.thread'),dy=top-parseFloat(marker.style.top)
 thread.style.transformOrigin='right center'
 const width=thread.clientWidth
 if(width)thread.style.transform='rotate('+(-Math.atan2(dy,width))+'rad) scaleX('+Math.hypot(width,dy)/width+')'
}
select(11)
new ResizeObserver(()=>select(floor)).observe(scene)
function updateNav(){$('#nav').classList.toggle('solid',scrollY>60)}
addEventListener('scroll',updateNav,{passive:true})
updateNav()
function choose(){
 if(transition)return
 $$('#choices button').forEach(b=>b.classList.toggle('active',+b.dataset.open===floor))
 picker.showModal()
}
$('#pick').onclick=$('#change').onclick=choose
$('#peek').onclick=()=>floor?enter(floor,true):startLobby()
function travelByLift(){
 if(transition)return
 const from=unit.open?floor:0
 if(picker.open)picker.close()
 if(!window.elevador)return choose()
 window.elevador.abrir(from,n=>{
   if(n===0){startLobby(7);return}
   enter(n)
 })
}
$('#liftCall').onclick=$('#takeLift').onclick=travelByLift
$$('[data-lobby]').forEach(b=>b.onclick=()=>startLobby())
$('#menuBtn').onclick=()=>{if(!transition)$('#menu').showModal()}
$$('#menu a').forEach(a=>a.onclick=()=>$('#menu').close())
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$$('dialog').forEach(d=>d.addEventListener('click',e=>{
 if(e.target!==d)return
 const r=d.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
}))
async function load3D(){
 await window.EDYResource('maquete')
 return window.Wedge3D
}
function enter(n,zoom=false){
 if(transition)return
 selectedFloor=n
 if(picker.open) picker.close()
 if(tour.open)tour.close()
 select(n)
 if(!unit.open && zoom && !reduced.matches){
  const j=18-n
  const y=100*(lines[j]+lines[j+1])/1882
  const landscape=$('#landscape')
  landscape.style.transformOrigin='50% '+y+'%'
  const anim=landscape.animate([{transform:'scale(1)'},{transform:'scale(2.65)'}],{duration:640,easing:'cubic-bezier(.62,0,.28,1)',fill:'forwards'})
  load3D().catch(()=>{})
  $('main').inert=$('#nav').inert=true
  transition=setTimeout(()=>{transition=0; $('main').inert=$('#nav').inert=false;openUnit();setTimeout(()=>anim.cancel(),380)},450)
 }else openUnit()
}
$$('[data-open]').forEach(b=>b.onclick=()=>enter(+b.dataset.open))
const rooms=['Estar e jantar','Cozinha','Suíte master','Segunda suíte','Varanda gourmet','Terraço e piscina','A chegada','Hall de entrada','Elevadores']
const photos=['living','kitchen','master','suite','balcony','pool','chegada','hall','elevadores']
const sequence=()=>floor===18?[0,1,2,3,5]:[0,1,2,3,4]
const apartment=(n=floor)=>n===18?'Cobertura':'Apartamento '+n+'1'
const planPoints=[
 [[482,369],[807,258],[228,341],[419,195],[697,480]],
 [[501,371],[236,197],[755,397],[638,218],[242,432]],
 [[480,378],[807,258],[228,341],[419,195],[695,489]],
 [[499,380],[236,197],[755,397],[638,218],[240,440]],
 [[481,374],[807,258],[228,341],[419,195],[696,485]],
 [[500,376],[236,197],[755,397],[638,218],[241,437]],
 [[494,317],[808,247],[232,329],[422,184],[706,520]]
]
let stillObserver
async function openUnit(){
 const id=++viewId,t=getType(floor)
 $('#change span').textContent=floor+'º andar'
 $('#change').setAttribute('aria-label','Trocar andar, atual '+floor+'º')
 $('#beginWalk').hidden=false
 $('#beginWalk').disabled=true
 stillObserver?.disconnect()
 $('#canvas img')?.remove()
 $('#apt').textContent=apartment()
 $('#category').textContent=floor+'º andar'+(floor===18?'':' · '+t.name)
 $('.specs').innerHTML='<span>'+t.area+' m²<small>Área privativa</small></span><span>'+t.suites+'<small>Suítes</small></span><span>'+t.cars+'<small>Vagas</small></span>'
 $('#story').textContent=floor>=7&&floor<=12
   ?(floor%2?'Um escritório aberto ocupa o recuo junto à cozinha. ':'O recuo junto à cozinha abriga uma sala de leitura. ')+'A varanda gourmet acompanha toda a área social.'
   :t.story
 $('#rooms').replaceChildren()
 $('#pins').replaceChildren()
 const pins=sequence().map((r,i)=>{
   const button=document.createElement('button'),pin=document.createElement('button')
   button.textContent=rooms[r]
   button.onpointerenter=()=>pin.classList.add('lit')
   button.onpointerleave=()=>pin.classList.remove('lit')
   pin.setAttribute('aria-label',rooms[r])
   pin.hidden=true
   button.onclick=pin.onclick=()=>showRoom(r)
   $('#rooms').append(button)
   $('#pins').append(pin)
   return pin
 })
 const loading=$('#loading')
 loading.classList.remove('static')
 const place=points=>{
   const frame=$('#pins'),w=frame.clientWidth,h=frame.clientHeight
   points.forEach(({x,y},i)=>{
     pins[i].hidden=x<14||x>w-14||y<14||y>h-14
     if(pins[i].hidden)return
     pins[i].style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)'
   })
 }
 loading.hidden=false
 loading.textContent='Preparando a planta…'
 $('#tools').hidden=false
 if(!unit.open)unit.showModal()
 unit.scrollTop=$('aside').scrollTop=0
 try{
   const viewer=await load3D()
   if(!unit.open||viewId!==id)return
   viewer.show(floor,points=>{
     loading.hidden=true
     place(points)
   })
   $('#beginWalk').disabled=false
 }catch(err){
   if(!unit.open||viewId!==id)return
   loading.textContent='Planta estática · Selecione um ambiente'
   loading.classList.add('static')
   $('#tools').hidden=true
   $('#beginWalk').hidden=true
   const host=$('#canvas'),img=new Image()
   img.src='assets/plantas/'+floor+'.webp'
   img.alt='Planta ilustrada do '+floor+'º andar'
   host.replaceChildren(img)
   const coords=planPoints[floor===18?6:2*types.indexOf(t)+(floor%2===0?1:0)]
   stillObserver=new ResizeObserver(()=>{
     const w=host.clientWidth,h=host.clientHeight,s=Math.min(w/1000,h/680)
     place(coords.map(([x,y])=>({x:w/2+(x-500)*s,y:h/2+(y-340)*s})))
   })
   stillObserver.observe(host)
 }
}
unit.onclose=()=>{if(!unit.open){viewId++;stillObserver?.disconnect();window.Wedge3D?.pause()}}
$$('[data-adjust]').forEach(b=>b.onclick=()=>window.Wedge3D?.adjust(b.dataset.adjust))
$$('[data-gallery]').forEach(b=>b.onclick=()=>showRoom(+b.dataset.gallery))
const photo=$('#photo'),walk=$('#walk'),jump=$('#jump')
const descriptions=[
 'A luz atravessa a sala até a mesa de jantar.',
 'A ilha de pedra deixa a bancada de preparo voltada para os convidados.',
 'A cabeceira de madeira integra iluminação e mesas de apoio.',
 'Uma escrivaninha aproveita a luz natural junto à janela.',
 'A mesa fica junto à fachada de vidro, entre a sala e a cidade.',
 'O deque acompanha a piscina até a área de estar sob o pergolado.',
 'Da calçada, o caminho pelo jardim leva à entrada envidraçada.',
 'O pé-direito duplo abre a recepção para o jardim.',
 'Escolha um dos 18 andares para conhecer o apartamento.'
]
function startLobby(room=6){
 if(transition)return
 selectedFloor=null
 if(picker.open)picker.close()
 if(unit.open)unit.close()
 select(0)
 showRoom(room)
}
const photoList=()=>currentRoom>=6?[6,7,8]:unit.open?sequence():[0,1,2,3,4]
const livingPhoto=()=>unit.open?['jardim','living','panorama','cobertura'][types.indexOf(getType(floor))]:'living'
const tabs=$('#tabs')
function softenTabEdges(){
 tabs.classList.toggle('moreLeft',tabs.scrollLeft>2)
 tabs.classList.toggle('moreRight',tabs.scrollWidth-tabs.clientWidth-tabs.scrollLeft>2)
}
function alignRoomTab(){
 const active=tabs.querySelector('[aria-pressed=true]')
 if(!tour.open||!active)return
 let first=active
 while(first.previousElementSibling&&active.offsetLeft+active.offsetWidth-first.previousElementSibling.offsetLeft<=tabs.clientWidth-34)
   first=first.previousElementSibling
 tabs.scrollLeft=first.offsetLeft-(first.offsetLeft?18:0)
 softenTabEdges()
}
new ResizeObserver(alignRoomTab).observe(tabs)
tabs.addEventListener('scroll',softenTabEdges,{passive:true})
function showRoom(r){
 currentRoom=r
 const list=photoList(),lobby=r>=6
 $('#where').textContent=(lobby?'Térreo':unit.open?floor+'º andar · '+getType(floor).name:'EDY JARDINS')
 $('.caption h2').textContent=rooms[r]
 $('#photoWalk').hidden=!unit.open||lobby||$('#beginWalk').disabled||$('#beginWalk').hidden||(walk.open&&(!walking||+jump.value===sequence().indexOf(r)))
 const key=r===0?livingPhoto():photos[r]
 $('#detail').textContent=({jardim:'A sala se abre para uma varanda à altura das copas.',panorama:'Do sofá, o horizonte aparece além dos panos de vidro.',cobertura:'No fim do dia, o estar se estende até o deque da piscina.'})[key]||descriptions[r]
 const back=$('#tour [data-close]')
 back.textContent=(walk.open?'Passeio':unit.open?'Planta':lobby?'Fachada':'Projeto')
 $('#previous').disabled=lobby&&r===6
 $('#next span').textContent=r>=7?'Chamar elevador':r===6?'Entrar no hall':'Próximo'
 $('#tabs').replaceChildren()
 for(const k of list){
  const b=document.createElement('button')
  b.textContent=rooms[k]
  b.setAttribute('aria-pressed',String(k===r))
  b.onclick=()=>{if(k===8)return travelByLift();showRoom(k);$('#tabs [aria-pressed=true]').focus({preventScroll:true})}
  $('#tabs').append(b)
 }
 if(!tour.open)tour.showModal()
 alignRoomTab()
 photo.alt=rooms[r]+' — imagem ilustrativa'
 photo.src='assets/'+key+'.webp'
 window.luzDaFoto.open(key)
 window.lente.reset()
 if(!reduced.matches)$('#photoStage').animate([{opacity:.56},{opacity:1}],{duration:350,easing:'ease-out'})
}
function turn(step){
 if(currentRoom>=7&&step>0)return travelByLift()
 if(currentRoom===6&&step<0)return
 const seq=photoList()
 showRoom(seq[(seq.indexOf(currentRoom)+step+seq.length)%seq.length])
}
$('#next').onclick=()=>turn(1)
$('#previous').onclick=()=>turn(-1)
window.tourStep=turn
$('#magnify').onclick=()=>window.lente.zoom()
$('#fitPhoto').onclick=()=>window.lente.setFit()
function hideText(hidden){
 tour.classList.toggle('clean',hidden)
 const btn=$('#clearPhoto')
 btn.setAttribute('aria-pressed',String(hidden))
 btn.title=hidden?'Exibir legendas':'Ocultar legendas'
 btn.setAttribute('aria-label',btn.title)
}
$('#clearPhoto').onclick=()=>hideText(!tour.classList.contains('clean'))
tour.onclose=()=>{if(!tour.open){hideText(false);window.luzDaFoto.reset()}}
tour.onkeydown=e=>{
 if(e.target.closest('#sunHours'))return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault()
   turn(e.key==='ArrowRight'?1:-1)
 }
}
let walking=null,session=0
const mapView=$('#map'),compass=$('#compass'),mapButton=$('#mapToggle')
let position
function locate(x,z,yaw){
 position=[x,z,yaw]
 if(mapView.hidden)return
 // Mesma projeção ortográfica usada para exportar as plantas.
 const angle=Math.atan2(6,24)-.105, c=Math.cos(angle),s=Math.sin(angle),p=Math.sin(.746)
 const scale=940/(20.2*c+(floor===18?13:12.2)*s)
 const depth=z-(floor===18?.4:0)
 const px=500+scale*(x*c-depth*s)
 const py=340+scale*((x*s+depth*c)*p+.87*Math.cos(.746))
 const rot=Math.atan2(Math.sin(yaw+angle),Math.cos(yaw+angle)*p)
 compass.style.left=px/10+'%'
 compass.style.top=py/6.8+'%'
 compass.style.transform='translate(-50%,-50%) rotate('+rot+'rad)'
}
mapButton.onclick=()=>{
 mapView.hidden=!mapView.hidden
 mapButton.setAttribute('aria-expanded',String(!mapView.hidden))
 if(!mapView.hidden){
   $('#map img').src='assets/plantas/'+floor+'.webp'
   if(position)locate(...position)
 }
}
async function loadWalk(){
 if(window.EDYAssets)return
 const load=window.EDYResource
 await Promise.all([load('materiais'),Promise.allSettled(['passeio','passeio-noite'].map(load))])
 if(!window.WedgeVista&&!window.WedgeNoite)throw new Error('Panoramas indisponíveis')
}
const walkStatus=$('#walkStatus')
$('#beginWalk').onclick=()=>startVisit(0)
$('#photoWalk').onclick=()=>{
 const i=sequence().indexOf(currentRoom)
 if(i<0)return
 tour.close()
 if(walk.open)goTo(i)
 else startVisit(i)
}
const places=$('#destinations'),help=$('#walkHelp')
function goTo(i){
 if(places.open)places.close()
 walking?.go(i)
 $('#world canvas')?.focus({preventScroll:true})
}
function setSpace(i){
 const buttons=$$('#spaceList button')
 jump.value=String(i)
 $('#currentSpace').textContent=buttons[i].textContent
 $('#seeRoom').hidden=i>=5
 buttons.forEach((b,k)=>b.setAttribute('aria-current',String(i===k)))
}
jump.onclick=()=>{
 places.showModal()
 $('#spaceList [aria-current=true]').focus()
}
$('#howWalk').onclick=()=>help.showModal()
$('#resetPose').onclick=()=>{help.close();goTo(+jump.value)}
walk.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||!walking)return
 if(e.code==='KeyG')jump.click()
 else if(e.code==='KeyM')mapButton.click()
 else if(e.code==='KeyP'&&!$('#seeRoom').hidden)$('#seeRoom').click()
 else if(e.code==='Home'&&!e.target.closest('.lightBar'))goTo(+jump.value)
 else return
 e.preventDefault()
})
async function startVisit(first){
 jump.disabled=true
 const token=++session
 const extra=floor>=13&&floor<=17?'Quarta suíte':floor<=6||floor%2?'Escritório':'Sala de leitura'
 const destinations=[...sequence().map(r=>rooms[r]),'Terceira suíte',extra,'Varanda da suíte']
 if(floor===18)destinations.push('Pergolado')
 $('#destFloor').textContent=floor+'º andar · '+getType(floor).name
 $('#spaceList').replaceChildren(...destinations.map((name,i)=>{
   const button=document.createElement('button')
   button.textContent=name
   button.onclick=()=>goTo(i)
   return button
 }))
 setSpace(first)
 $('#seeRoom').hidden=false
 $('#seeRoom').disabled=true
 $('#howWalk').disabled=true
 $('#walkFloor').textContent='EDY JARDINS · '+floor+'º andar'
 walkStatus.textContent='Preparando a visita…'
 walkStatus.hidden=false
 walk.showModal()
 try{
   await loadWalk()
   if(!walk.open||session!==token)return
   walking=window.WedgeWalk.startWalk($('#world'),floor,setSpace,locate,first)
   jump.disabled=false
   $('#howWalk').disabled=false
   $('#world canvas').focus({preventScroll:true})
   walkStatus.hidden=true
 }catch(err){
   if(!walk.open||session!==token)return
   walkStatus.textContent='Não foi possível iniciar o passeio. Abra as imagens pelo botão acima.'
   console.warn(err)
 }finally{
   if(walk.open&&session===token)$('#seeRoom').disabled=false
 }
}
walk.onclose=()=>{
 if(walk.open)return
 if(!mapView.hidden)mapButton.click()
 position=null
 session++
 walking?.destroy()
 walking=null
 $('#world').replaceChildren()
}

$('#seeRoom').onclick=()=>{if(+jump.value<5)showRoom(sequence()[+jump.value])}
// A direção e a velocidade acompanham o deslocamento do polegar.
for(const dialog of [places,help,tour])dialog.addEventListener('focusin',stopMove)
const pad=$('#pad'),stick=$('#pad span')
let pointer=null,repeatMove,forward=0,lateral=0,centerTap=false
function stopMove(){
 clearInterval(repeatMove)
 pointer=null
 pad.classList.remove('held')
 stick.style.transform=''
}
function direction(e){
 if(pointer!==e.pointerId)return
 const rect=pad.getBoundingClientRect(),r=rect.width*.30
 const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
 const scale=Math.max(r,Math.hypot(x,y))
 forward=-y/scale
 lateral=x/scale
 if(Math.hypot(forward,lateral)<.24)forward=lateral=0
 else centerTap=false
 stick.style.transform='translate('+lateral*r+'px,'+(-forward*r)+'px)'
}
pad.onpointerdown=e=>{
 if(e.button!==0||pointer!==null)return
 pad.setPointerCapture(e.pointerId)
 pointer=e.pointerId
 pad.classList.add('held')
 centerTap=true
 direction(e)
 if(!centerTap)walking?.move(.48*forward,.48*lateral)
 repeatMove=setInterval(()=>{
   if(!walk.open||tour.open)return stopMove()
   if(forward||lateral)walking?.move(.33*forward,.33*lateral)
 },95)
}
pad.onpointermove=direction
pad.onpointerup=e=>{
 if(pointer!==e.pointerId)return
 if(centerTap)walking?.move(1,0)
 stopMove()
}
pad.onlostpointercapture=pad.onpointercancel=e=>{if(pointer===e.pointerId)stopMove()}
pad.onclick=e=>{if(!e.detail)walking?.move(1,0)}
pad.oncontextmenu=e=>e.preventDefault()
addEventListener('blur',stopMove)
walk.addEventListener('close',stopMove)
document.addEventListener('visibilitychange',stopMove)
const day=$('#day'),statusLine=$('#visit .fine'),notice=statusLine.textContent
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date())
$$('[data-visit]').forEach(b=>b.onclick=()=>{
 if(transition)return
 $('#chosen').textContent=selectedFloor?apartment(selectedFloor)+' · '+selectedFloor+'º andar · '+getType(selectedFloor).area+'\u00a0m²':'Conhecer o empreendimento'
 day.min=today()
 statusLine.textContent=notice
 day.setCustomValidity('')
 visit.showModal()
})
day.oninput=$('#hour').onchange=()=>day.setCustomValidity('')
$('#visit form').onsubmit=e=>{
 e.preventDefault()
 const start=new Date(day.value+'T'+$('#hour').value+':00-03:00')
 if(start<=new Date()){day.setCustomValidity('Escolha uma data e horário futuros.');day.reportValidity();return}
 const utc=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 const event=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//EDY JARDINS//Visita//PT','BEGIN:VEVENT','UID:'+Date.now()+'@edy-jardins.local','DTSTAMP:'+utc(new Date()),'DTSTART:'+utc(start),'DTEND:'+utc(new Date(+start+3600000)),'STATUS:TENTATIVE','TRANSP:TRANSPARENT','SUMMARY:Lembrete pessoal - EDY JARDINS'+(selectedFloor?' - '+apartment(selectedFloor):''),'DESCRIPTION:Apenas um lembrete pessoal. Nenhuma visita foi agendada.','END:VEVENT','END:VCALENDAR',''].join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([event],{type:'text/calendar;charset=utf-8'}))
 a.download='edy-jardins-lembrete.ics'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),15000)
 statusLine.textContent='Lembrete criado. Abra o arquivo .ics para adicioná-lo ao calendário. Nenhuma visita foi agendada.'
}
