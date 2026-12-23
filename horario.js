// Relógio compartilhado entre planta, passeio e galeria. O original não tem horário medido.
;(() => {
  const views=[],listeners=new Set()
  let minutes=null,frame=0
  const hero=document.querySelector('#inicio')
  const clock=value=>[Math.floor(value/60),value%60].map(n=>String(n).padStart(2,'0')).join(':')
  function sync(){
    const original=minutes===null
    const value=minutes??(hero.classList.contains('noite')?1140:1020)
    for(const {range,time,reset} of views){
      range.value=value
      range.setAttribute('aria-valuetext',original?'Original, sem horário definido':clock(value))
      time.textContent=original?'':clock(value)
      reset.setAttribute('aria-pressed',String(original))
    }
  }
  function set(value){
    if(minutes===value)return
    minutes=value
    sync()
    if(!frame)frame=requestAnimationFrame(()=>{
      frame=0
      listeners.forEach(update=>update())
    })
  }
  // Trajetória artística comum à galeria, à planta e ao passeio.
  function smooth(t){
    t=Math.max(0,Math.min(1,t))
    return t*t*(3-2*t)
  }
  function solar(hour){
    const phase=Math.max(0,Math.min(1,(hour-7)/11.5))
    const altitude=Math.sin(Math.PI*phase)
    const visibility=1-smooth((hour*60-1085)/25)
    const day=smooth(altitude/.82)
    const dusk=smooth((hour*60-1060)/80)
    return {phase,altitude,visibility,day,dusk}
  }
  window.EDYLight={
    solar,
    get hour(){return minutes===null?null:minutes/60},
    subscribe(update){listeners.add(update);return ()=>listeners.delete(update)}
  }
  for(const bar of document.querySelectorAll('.lightBar')){
    bar.innerHTML=`<div class="lightHead">
      <span>Luz aproximada</span><strong></strong>
      <button type="button" title="Restaurar iluminação original">Original</button>
    </div>
    <div class="lightScale">
      <input type="range" min="420" max="1140" step="1" aria-label="Horário da luz simulada, das 7 às 19 horas" autocomplete="off">
      <div class="ticks" aria-hidden="true"></div>
    </div>`
    const range=bar.querySelector('input'),time=bar.querySelector('strong'),reset=bar.querySelector('button')
    const ticks=bar.querySelector('.ticks')
    for(let h=7;h<=19;h++){
      const tick=document.createElement('span')
      tick.textContent=h
      tick.style.left=(h-7)*100/12+'%'
      ticks.append(tick)
    }
    ticks.onclick=e=>{
      const rect=ticks.getBoundingClientRect()
      set(420+60*Math.min(12,Math.max(0,Math.round(12*(e.clientX-rect.left)/rect.width))))
    }
    reset.onclick=()=>set(null)
    range.oninput=range.onchange=range.onclick=()=>set(range.valueAsNumber)
    range.onkeydown=e=>{
      if(e.key==='Home'||e.key==='End'){
        e.preventDefault()
        set(e.key==='Home'?420:1140)
      }else if(e.key==='PageUp'||e.key==='PageDown'){
        e.preventDefault()
        range.value=range.valueAsNumber+(e.key==='PageUp'?60:-60)
        set(range.valueAsNumber)
      }
    }
    views.push({range,time,reset})
  }
  sync()
  new MutationObserver(()=>{if(minutes===null)sync()}).observe(hero,{attributes:true,attributeFilter:['class']})
})()
