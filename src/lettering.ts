type Point = [x: number, y: number, thickness: number]
interface Glyph { w: number; strokes: Point[][] }

const GLYPHS: Record<string, Glyph> = {
  M: { w: 76, strokes: [[[8, 2, 13], [0, 206, 5]], [[8, 2, 12], [38, 88, 9], [66, -4, 12]], [[66, -4, 13], [76, 198, 5]]] },
  A: { w: 68, strokes: [[[36, -6, 13], [0, 200, 5]], [[36, -6, 13], [68, 206, 5]], [[2, 138, 10], [34, 108, 8], [72, 126, 5]]] },
  R: { w: 60, strokes: [[[6, 0, 13], [4, 208, 5]], [[-6, 12, 8], [6, 0, 12], [56, 36, 12], [8, 98, 8]], [[8, 98, 10], [60, 200, 5]]] },
  C: { w: 58, strokes: [[[58, 42, 8], [34, -4, 13], [2, 54, 12], [30, 204, 7], [54, 152, 5]]] },
  O: { w: 64, strokes: [[[32, -4, 13], [0, 56, 12], [32, 206, 6], [64, 52, 11], [32, -4, 13]]] },
  S: { w: 58, strokes: [[[58, 36, 7], [34, -4, 13], [2, 48, 12], [56, 100, 12], [26, 206, 6], [2, 154, 5]]] },
  N: { w: 62, strokes: [[[4, 0, 13], [2, 206, 5]], [[4, 0, 12], [58, 192, 9]], [[62, -6, 13], [58, 192, 8]]] },
  T: { w: 66, strokes: [[[34, 8, 13], [32, 208, 5]], [[-2, 34, 6], [8, 2, 12], [58, 14, 12], [68, -8, 7]]] }
}

const f = (n: number) => n.toFixed(1)

const outline = (pts: Point[]) =>
  pts
    .map(([x, y, t], i) => {
      const r = t / 2
      let d = `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 0 ${t} 0a${r} ${r} 0 1 0 ${-t} 0Z`
      const next = pts[i + 1]
      if (next) {
        const [x2, y2, t2] = next
        const len = Math.hypot(x2 - x, y2 - y)
        const nx = -(y2 - y) / len / 2, ny = (x2 - x) / len / 2
        d += `M${f(x + nx * t)} ${f(y + ny * t)}L${f(x2 + nx * t2)} ${f(y2 + ny * t2)}L${f(x2 - nx * t2)} ${f(y2 - ny * t2)}L${f(x - nx * t)} ${f(y - ny * t)}Z`
      }
      return d
    })
    .join('')

const GAP = 24
const STRETCH = 1.36
export const HEIGHT = 208 * STRETCH

export interface Word { width: number; letters: { x: number; d: string }[] }

export function lettering(name: string): Word[] | null {
  const words = name.toUpperCase().split(' ')
  if (words.some(w => [...w].some(c => !GLYPHS[c]))) return null
  return words.map(word => {
    let x = 0
    const letters = [...word].map(c => {
      const g = GLYPHS[c], at = x
      x += g.w + GAP
      return { x: at, d: g.strokes.map(s => outline(s.map(([px, py, t]) => [px, py * STRETCH, t]))).join('') }
    })
    return { width: x - GAP, letters }
  })
}
