(() => {
  'use strict'
  const tour = document.getElementById('tour')
  const stage = document.getElementById('photoStage')
  const photo = document.getElementById('photo')
  const magnify = document.getElementById('magnify')
  const fitPhoto = document.getElementById('fitPhoto')
  const reduced = window.WedgeMotion
  const pointers = new Map()
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  let width, height, imgW, imgH, originX, originY
  let fit = false, scale = 1, x = 0, y = 0, frame = 0, motion
  let start, lastTap, focusKey

  photo.draggable = false
  Object.assign(photo.style, {
    position: 'absolute', top: '0', left: '0', maxWidth: 'none', maxHeight: 'none',
    touchAction: 'none', userSelect: 'none', transformOrigin: '0 0'
  })

  function sync() {
    const enlarged = scale > 1
    tour.classList.toggle('zoomed', enlarged)
    magnify?.setAttribute('aria-pressed', String(enlarged))
    fitPhoto?.setAttribute('aria-pressed', String(fit))
    photo.style.cursor = enlarged ? (pointers.size ? 'grabbing' : 'grab') : 'zoom-in'
  }

  function paint() {
    frame = 0
    stage.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')'
  }

  function frameX() {
    const center = window.EDYSky?.focus(focusKey)
    if (!fit && center && imgW > width) return clamp(width/2 - imgW*center, width-imgW, 0)
    return (width-imgW) * fraction(getComputedStyle(photo).objectPosition.split(' ')[0])
  }

  const fraction = s => !fit && s?.endsWith('%') ? clamp(parseFloat(s) / 100, 0, 1) : .5

  function layout() {
    if (!tour.open) return
    width = tour.clientWidth
    height = tour.clientHeight
    if (!width || !height) return
    motion?.cancel()
    cancelAnimationFrame(frame)
    const iw = photo.naturalWidth || width
    const ih = photo.naturalHeight || height
    const factor = (fit ? Math.min : Math.max)(width / iw, height / ih)
    imgW = iw * factor
    imgH = ih * factor
    // A foto inteira permanece disponível para arraste, inclusive em retrato.
    stage.style.width = imgW + 'px'
    stage.style.height = imgH + 'px'
    originX = x = frameX()
    originY = y = (height - imgH) * fraction(getComputedStyle(photo).objectPosition.split(' ')[1])
    scale = 1
    sync()
    paint()
  }

  function reset(contain = false) {
    for (const id of pointers.keys()) {
      if (photo.hasPointerCapture(id)) photo.releasePointerCapture(id)
    }
    pointers.clear()
    start = lastTap = null
    fit = contain
    scale = 1
    motion?.cancel()
    cancelAnimationFrame(frame)
    frame = 0
    photo.classList.toggle('fit', fit)
    photo.style.objectFit = fit ? 'contain' : 'cover'
    sync()
    layout()
  }

  function update(nextScale, cx, cy, dx = 0, dy = 0, animate = false) {
    if (!width || !height) return
    const old = scale
    scale = clamp(nextScale, 1, 5)
    const ratio = scale / old
    const limit = (v, gap) => gap > 0 ? gap / 2 : clamp(v, gap, 0)
    x = scale === 1 ? originX : limit(cx + (x - cx) * ratio + dx, width - imgW * scale)
    y = scale === 1 ? originY : limit(cy + (y - cy) * ratio + dy, height - imgH * scale)
    if ((old === 1) !== (scale === 1)) sync()
    motion?.cancel()
    motion = null
    if (animate && !reduced.matches) {
      cancelAnimationFrame(frame)
      const before = stage.style.transform
      paint()
      motion = stage.animate([{transform: before}, {transform: stage.style.transform}],
        {duration: 260, easing: 'cubic-bezier(.2,.75,.2,1)'})
    } else if (!frame) frame = requestAnimationFrame(paint)
  }

  function toggle(cx = width / 2, cy = height / 2) {
    update(scale === 1 ? 2.25 : 1, cx, cy, 0, 0, true)
  }

  const point = e => ({x: e.clientX - tour.offsetLeft, y: e.clientY - tour.offsetTop})
  photo.addEventListener('pointerdown', e => {
    if (e.button !== 0 || pointers.size >= 2) return
    const p = point(e)
    photo.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, p)
    start = pointers.size === 1 ? {...p, time: e.timeStamp, moved: false} : null
    if (!start) lastTap = null
    sync()
  })
  photo.addEventListener('pointermove', e => {
    const prev = pointers.get(e.pointerId)
    if (!prev) return
    const p = point(e)
    const dx = p.x - prev.x, dy = p.y - prev.y
    if (start && distance(p, start) > 9) start.moved = true
    if (pointers.size === 2) {
      const [a, b] = pointers.values()
      const other = a === prev ? b : a
      const ratio = distance(p, other) / Math.max(1, distance(prev, other))
      update(scale * ratio, (prev.x + other.x) / 2, (prev.y + other.y) / 2, dx / 2, dy / 2)
    } else if (scale > 1) update(scale, 0, 0, dx, dy)
    pointers.set(e.pointerId, p)
  })

  function finish(e) {
    if (!pointers.delete(e.pointerId)) return
    const initial = start
    start = null
    sync()
    if (!initial || e.type !== 'pointerup') return
    const p = point(e)
    const dx = p.x - initial.x, dy = p.y - initial.y
    if (initial.moved || distance(p, initial) > 9) {
      lastTap = null
      if (scale === 1 && Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.4)) {
        window.tourStep?.(dx < 0 ? 1 : -1)
      }
      return
    }
    if (e.timeStamp - initial.time > 330) return
    if (lastTap && e.timeStamp - lastTap.time < 340 && distance(p, lastTap) < 28) {
      lastTap = null
      toggle(p.x, p.y)
    } else lastTap = {...p, time: e.timeStamp}
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    photo.addEventListener(event, finish)
  }
  photo.addEventListener('wheel', e => {
    if (!e.deltaY) return
    e.preventDefault()
    const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height : 1)
    const p = point(e)
    update(scale * Math.exp(clamp(-delta * .0025, -.55, .55)), p.x, p.y)
  }, {passive: false})

  tour.addEventListener('keydown', e => {
    if (e.target.closest('#sunHours')) return
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.isContentEditable) return
    const arrow = {ArrowLeft: [65, 0], ArrowRight: [-65, 0], ArrowUp: [0, 65], ArrowDown: [0, -65]}
    if (scale > 1 && Object.hasOwn(arrow, e.key)) update(scale, 0, 0, ...arrow[e.key])
    else if (e.key === '+' || e.key === '=') update(scale * 1.3, width / 2, height / 2)
    else if (e.key === '-') update(scale / 1.3, width / 2, height / 2)
    else if (e.key === '0') update(1, width / 2, height / 2)
    else return
    e.preventDefault()
    e.stopImmediatePropagation()
  }, true)
  new ResizeObserver(layout).observe(tour)
  photo.addEventListener('load', layout)
  tour.addEventListener('close', () => { if (!tour.open) reset() })
  window.lente = Object.freeze({
    sunFocus(key){
      if(focusKey===key)return
      focusKey=key
      if (!tour.open || fit) return
      if (scale === 1 && !pointers.size) layout()
      else originX = frameX()
    },
    reset: () => reset(),
    zoom: () => toggle(),
    setFit: () => reset(!fit)
  })
  reset()
})()
