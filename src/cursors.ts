type RGB = [number, number, number]
type ShapeName = 'arrow' | 'hand'
type CursorCss = Record<ShapeName, string>

const DIR = `${import.meta.env.BASE_URL}cursors/bibata-modern/`
const SIZE = 24
const SHAPES: Record<ShapeName, [file: string, hotspot: [number, number]]> = { arrow: ['left_ptr.svg', [55, 17]], hand: ['hand2.svg', [114, 18]] }
const scaleHotspot = ([x, y]: [number, number]) => `${Math.round((x * SIZE) / 256)} ${Math.round((y * SIZE) / 256)}`
const OUTLINE = '#000000'
const ICE: RGB = [255, 255, 255]
const MIN_LUMINANCE = 0.06
const FALLBACK_BG: RGB = [10, 12, 11]

const parse = (css: string): { rgb: RGB; a: number } | null => {
  const m = css.match(/[\d.]+/g)
  if (!m) return null
  const [r, g, b, a = 1] = m.map(Number)
  return { rgb: [r, g, b], a }
}

const mix = (top: RGB, bottom: RGB, a: number): RGB =>
  top.map((c, i) => Math.round(c * a + bottom[i] * (1 - a))) as RGB

const luminance = ([r, g, b]: RGB) => {
  const lin = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

function backgroundOf(start: Element): RGB {
  const layers: { rgb: RGB; a: number }[] = []
  for (let el: Element | null = start; el; el = el.parentElement) {
    const bg = parse(getComputedStyle(el).backgroundColor)
    if (bg && bg.a > 0) {
      layers.push(bg)
      if (bg.a >= 1) break
    }
  }
  let rgb = FALLBACK_BG
  for (let i = layers.length - 1; i >= 0; i--) rgb = mix(layers[i].rgb, rgb, layers[i].a)
  return rgb
}

function textElementAt(x: number, y: number): Element | null {
  let node: Node | undefined, offset = 0
  if (document.caretPositionFromPoint) {
    const p = document.caretPositionFromPoint(x, y)
    if (p) ({ offsetNode: node, offset } = p)
  } else if (document.caretRangeFromPoint) {
    const r = document.caretRangeFromPoint(x, y)
    if (r) ({ startContainer: node, startOffset: offset } = r)
  }
  if (!(node instanceof Text)) return null
  const range = document.createRange()
  for (const i of [offset, offset - 1]) {
    if (i < 0 || i >= node.length || !node.data[i].trim()) continue
    range.setStart(node, i)
    range.setEnd(node, i + 1)
    for (const rect of range.getClientRects()) {
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return node.parentElement
    }
  }
  return null
}

function colorAt(x: number, y: number): RGB {
  const el = document.elementFromPoint(x, y)
  if (!el) return FALLBACK_BG
  const textEl = textElementAt(x, y)
  if (textEl && el.contains(textEl)) {
    const fg = parse(getComputedStyle(textEl).color)
    if (fg) return fg.a >= 1 ? fg.rgb : mix(fg.rgb, backgroundOf(textEl), fg.a)
  }
  return backgroundOf(el)
}

async function loadTemplates(): Promise<Record<ShapeName, { svg: string; hotspot: string }>> {
  const entries = await Promise.all(
    (Object.entries(SHAPES) as [ShapeName, [string, [number, number]]][]).map(async ([name, [file, hotspot]]) => {
      const res = await fetch(DIR + file)
      if (!res.ok) throw new Error(`cursor ${file}: ${res.status}`)
      const svg = (await res.text()).replace(/width="256" height="256"/, `width="${SIZE}" height="${SIZE}"`)
      return [name, { svg, hotspot: scaleHotspot(hotspot) }] as const
    })
  )
  return Object.fromEntries(entries) as Record<ShapeName, { svg: string; hotspot: string }>
}

export async function installCursors() {
  if (!window.matchMedia('(pointer: fine)').matches) return
  let templates
  try {
    templates = await loadTemplates()
  } catch {
    return
  }

  const cache = new Map<string, CursorCss>()
  const cursorsFor = (rgb: RGB): CursorCss => {
    const fillRgb = luminance(rgb) < MIN_LUMINANCE ? ICE : rgb
    const key = fillRgb.join()
    if (!cache.has(key)) {
      const fill = `rgb(${key})`
      const css = {} as CursorCss
      for (const [name, { svg, hotspot }] of Object.entries(templates) as [ShapeName, { svg: string; hotspot: string }][]) {
        const colored = svg.replaceAll('#00FF00', fill).replaceAll('#0000FF', OUTLINE)
        css[name] = `url("data:image/svg+xml,${encodeURIComponent(colored)}") ${hotspot}, ${name === 'hand' ? 'pointer' : 'auto'}`
      }
      cache.set(key, css)
    }
    return cache.get(key)!
  }

  const root = document.documentElement
  let x = -1, y = -1, queued = false, current: CursorCss | null = null
  const apply = (css: CursorCss) => {
    if (css === current) return
    current = css
    root.style.setProperty('--cur', css.arrow)
    root.style.setProperty('--cur-hand', css.hand)
  }
  const update = () => {
    queued = false
    if (x >= 0) apply(cursorsFor(colorAt(x, y)))
  }
  const schedule = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(update)
  }

  addEventListener('pointermove', e => ((x = e.clientX), (y = e.clientY), schedule()), { passive: true })
  addEventListener('scroll', schedule, { passive: true })
  apply(cursorsFor(FALLBACK_BG))
}
