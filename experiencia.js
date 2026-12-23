(() => {
  // Compartilha requisições pendentes e permite repetir uma falha de rede.
  const resources=new Map()
  window.EDYResource=name=>{
    if(!resources.has(name)){
      const script=document.createElement('script')
      const result=new Promise((resolve,reject)=>{
        script.onload=()=>resolve()
        script.onerror=()=>{
          resources.delete(name)
          script.remove()
          reject(new Error('Recurso indisponível: '+name))
        }
      })
      resources.set(name,result)
      script.src=(window.EDYAssets?.[name] || name+'.js')
      document.head.append(script)
    }
    return resources.get(name)
  }

  const root = document.documentElement
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  const key = 'wedge.reduzirMovimento'
  const motion = window.WedgeMotion = new EventTarget()
  const switches = document.querySelectorAll('.reduce')
  let personal = false
  try { personal = localStorage.getItem(key) === '1' } catch {}
  function syncMotion() {
    motion.matches = personal || preference.matches
    root.classList.toggle('reduced', motion.matches)
    for (const button of switches) {
      button.setAttribute('aria-checked', String(motion.matches))
      button.disabled = preference.matches
      button.title = preference.matches ? 'Ativado nas preferências do sistema' : ''
    }
    motion.dispatchEvent(new Event('change'))
  }
  switches.forEach(button => button.onclick = () => {
    personal = !personal
    try { localStorage.setItem(key, Number(personal)) } catch {}
    syncMotion()
  })
  preference.addEventListener('change', syncMotion)
  syncMotion()

  const paper = new IntersectionObserver(([entry]) => {
    root.classList.toggle('coverOnly', entry.isIntersecting && entry.intersectionRatio >= .999)
  }, {threshold:[0,.999]})
  paper.observe(document.getElementById('inicio'))

  const district = document.getElementById('district')
  const map = document.getElementById('mapArt')
  const viewport = document.getElementById('mapScroll')
  const open = document.getElementById('mapOpen')
  open.onclick = () => {
    viewport.append(map)
    district.showModal()
    viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2
    viewport.scrollTop = Math.max(0, (viewport.scrollHeight - viewport.clientHeight) / 2)
  }
  district.onclose = () => {
    open.before(map)
  }

  // A rolagem de toque, a navegação por teclado e os painéis mantêm o comportamento nativo.
  let frame = 0, target = 0, last = 0, position = 0
  const blocked = () => motion.matches || root.classList.contains('cinema') ||
    document.hidden || document.querySelector('dialog[open]')
  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
  }
  function scroll(time) {
    if (blocked() || Math.abs(scrollY - position) > 2) return stop()
    const gap = target - scrollY
    const done = Math.abs(gap) < 2
    const dt = Math.max(6, Math.min(48, time - last))
    const amount = Math.max(1, Math.abs(gap) * (1 - Math.exp(-dt / 84)))
    window.scrollTo({top: done ? target : scrollY + Math.sign(gap) * amount, behavior:'instant'})
    position = scrollY
    last = time
    frame = done ? 0 : requestAnimationFrame(scroll)
  }
  window.addEventListener('wheel', e => {
    if (!e.cancelable || e.defaultPrevented || e.ctrlKey || e.altKey || e.shiftKey || e.metaKey ||
        e.deltaX || !e.deltaY || e.deltaMode === 2 || (!e.deltaMode && Math.abs(e.deltaY) < 45) ||
        e.target.closest?.('select,input') || blocked()) return stop()
    e.preventDefault()
    if (!frame || (target - scrollY) * e.deltaY < 0) target = scrollY
    const delta = e.deltaY * (e.deltaMode === 1 ? 34 : .86)
    target = Math.max(0, Math.min(root.scrollHeight - root.clientHeight, target + delta))
    if (!frame) {
      position = scrollY
      last = performance.now() - 12
      frame = requestAnimationFrame(scroll)
    }
  }, {passive:false})
  for (const name of ['pointerdown','touchstart','keydown','hashchange','resize','blur'])
    window.addEventListener(name, stop, {passive:true})
  motion.addEventListener('change', stop)

  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue
      observer.unobserve(target)
      if (motion.matches) continue
      const animation = target.animate([
        {opacity:.15, transform:'translateY(15px)'},
        {opacity:1, transform:'none'}
      ], {duration:620, easing:'cubic-bezier(.2,.68,.25,1)'})
      const cancel = () => animation.cancel()
      motion.addEventListener('change', cancel, {once:true})
      animation.onfinish = () => motion.removeEventListener('change', cancel)
    }
  })
  document.querySelectorAll('.paper h2, #projeto figure, .gallery button, .districtMap')
    .forEach(el => observer.observe(el))
})()
