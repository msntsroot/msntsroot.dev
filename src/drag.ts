import type { Directive } from 'vue'

let zTop = 10

export const drag: Directive<HTMLElement | SVGGraphicsElement> = {
  mounted(el) {
    if (!matchMedia('(pointer: fine)').matches) return
    el.classList.add('draggable')
    const svg = el instanceof SVGElement ? el.ownerSVGElement : null
    const on = (type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel', fn: (e: PointerEvent) => void) =>
      el.addEventListener(type, fn as EventListener)
    let id: number | null = null, sx = 0, sy = 0, ox = 0, oy = 0, dx = 0, dy = 0, scale = 1, moved = false

    on('pointerdown', e => {
      if (e.button !== 0 || e.pointerType === 'touch' || (e.target as Element).closest('a, button, input, .out p, .chat-log p, blockquote')) return
      if (e.defaultPrevented) return
      id = e.pointerId
      sx = e.clientX
      sy = e.clientY
      moved = false
      scale = svg?.getScreenCTM()?.a || 1
      el.setPointerCapture(e.pointerId)
      e.preventDefault()
    })
    on('pointermove', e => {
      if (e.pointerId !== id) return
      const mx = e.clientX - sx, my = e.clientY - sy
      if (!moved) {
        if (Math.hypot(mx, my) < 4) return
        moved = true
        el.classList.add('dragging')
        if (!svg) el.style.zIndex = String(++zTop)
      }
      dx = ox + mx / scale
      dy = oy + my / scale
      el.style.setProperty('--dx', `${dx}px`)
      el.style.setProperty('--dy', `${dy}px`)
    })
    const end = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = null
      ox = dx
      oy = dy
      el.classList.remove('dragging')
    }
    on('pointerup', end)
    on('pointercancel', end)
  }
}
