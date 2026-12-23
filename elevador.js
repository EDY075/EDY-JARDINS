;(() => {
  'use strict'

  const reduced = window.WedgeMotion
  const levelName = n => n ? n + 'º andar' : 'Térreo'
  const scene = n => !n ? 'hall' : n <= 6 ? 'jardim' : n <= 12 ? 'living' : n <= 17 ? 'panorama' : 'cobertura'

  function abrir(origem, chegar) {
    if (document.getElementById('elevador')) return
    const lift = document.createElement('dialog')
    lift.id = 'elevador'
    lift.setAttribute('aria-label', 'Elevador do EDY JARDINS')
    lift.innerHTML = `
      <div class="cab-vista">
        <div class="cab-hall">
          <div class="cab-mostrador" aria-hidden="true"></div>
          <div class="cab-vao" id="cab-porta" aria-hidden="true">
            <img alt="" draggable="false"><i class="cab-marca" aria-hidden="true"></i>
            <div class="cab-esquerda"></div><div class="cab-direita"></div>
          </div>
          <button class="cab-toque" tabindex="-1" aria-label="Mover portas"></button>
        </div>
        <button class="cab-voltar" autofocus>Voltar</button>
        <button class="cab-portas" aria-controls="cab-porta">Abrir portas</button>
      </div>
      <div class="cab-painel">
        <div class="cab-identidade">EDY JARDINS</div><h2 aria-hidden="true"></h2>
        <p role="status" aria-atomic="true"></p>
        <div class="cab-teclas" role="group" aria-label="Andares"></div>
      </div>`
    const find = selector => lift.querySelector(selector)
    const indicator = find('.cab-mostrador')
    const title = find('h2')
    const status = find('[role=status]')
    const button = find('.cab-portas')
    const door = find('.cab-toque')
    const keys = find('.cab-teclas')
    const preview = find('img')
    const back = find('.cab-voltar')
    const levels = []
    let frame = 0
    let destination = null

    function display(n) {
      indicator.textContent = n || 'T'
      title.textContent = n === 18 ? 'Cobertura' : levelName(n)
      for (const key of levels) key.classList.toggle('cab-atual', key === levels[n])
    }

    function slide(open) {
      lift.classList.toggle('cab-aberto', open)
      button.textContent = open ? 'Fechar portas' : 'Abrir portas'
      door.setAttribute('aria-label', button.textContent)
    }

    function close(arrived) {
      cancelAnimationFrame(frame)
      if (!lift.isConnected) return
      lift.close()
      lift.remove()
      if (arrived) chegar(destination)
    }

    function travel(n, selected) {
      if (destination !== null || n === origem) return
      destination = n
      if (reduced.matches) return close(true)

      const target = 'assets/' + scene(n) + '.webp'
      const preload = new Image()
      preload.src = target
      const departure = lift.classList.contains('cab-aberto') ? 720 : 100
      slide(false)
      lift.classList.add('cab-viagem')
      selected.classList.add('cab-selecionado')
      keys.inert = true
      button.disabled = door.disabled = true
      back.focus({ preventScroll: true })
      const distance = Math.abs(n - origem)
      const duration = 510 + distance * 87
      const direction = Math.sign(n - origem)
      status.removeAttribute('aria-label')
      const targetName = n === 0 ? 'o térreo' : n === 18 ? 'a cobertura' : 'o ' + levelName(n)
      status.textContent = (direction > 0 ? 'Subindo para ' : 'Descendo para ') + targetName
      let current = origem
      let switched = false
      let revealed = false
      const start = performance.now()

      function tick(now) {
        if (!lift.open) return
        const elapsed = now - start - departure
        if (elapsed >= 0) {
          if (!switched) {
            switched = true
            preview.src = target
          }
          const progress = Math.min(1, elapsed / duration)
          const next = origem + direction * Math.round(distance * progress * progress * (3 - 2 * progress))
          if (current !== next) {
            current = next
            display(current)
          }
          if (progress === 1 && !revealed) {
            revealed = true
            slide(true)
            status.textContent = 'Chegada ao ' + (n ? levelName(n) : 'térreo')
          }
          if (elapsed > duration + 940) return close(true)
        }
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }

    for (let n = 18; n >= 0; n--) {
      const key = document.createElement('button')
      key.dataset.destino = n
      key.textContent = n || 'T'
      const label = n === 18 ? '18º andar, cobertura' : levelName(n)
      key.setAttribute('aria-label', label + (n === origem ? ', andar atual' : ''))
      if (n === origem) {
        key.setAttribute('aria-current', 'location')
        key.disabled = true
      }
      key.onclick = () => travel(n, key)
      levels[n] = key
      keys.append(key)
    }
    display(origem)
    status.textContent = 'Escolha o destino'
    status.setAttribute('aria-label', levelName(origem) + '. Escolha o destino')
    preview.src = 'assets/cabine.webp'
    slide(false)
    door.onclick = button.onclick = () => slide(!lift.classList.contains('cab-aberto'))
    back.onclick = () => close(false)
    lift.oncancel = event => {
      event.preventDefault()
      close(false)
    }
    lift.onclose = () => close(false)
    document.body.append(lift)
    lift.showModal()
  }

  window.elevador = Object.freeze({ abrir })
})()
