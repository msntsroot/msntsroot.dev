import type { ShapeName } from './types'

type Fn = (x: number, y: number, z: number) => number
interface Shape {
  sdf: Fn
  paint?: Fn
  tilt?: number
}

const { abs, max, min, sqrt, cos, sin, atan2, round, floor } = Math

const box = (x: number, y: number, z: number, a: number, b: number, c: number, r = 0.03) => {
  const qx = abs(x) - a + r, qy = abs(y) - b + r, qz = abs(z) - c + r
  const ox = max(qx, 0), oy = max(qy, 0), oz = max(qz, 0)
  return sqrt(ox * ox + oy * oy + oz * oz) + min(max(qx, qy, qz), 0) - r
}
const cyl = (along: number, u: number, v: number, r: number, h: number, round = 0.03) => {
  const a = sqrt(u * u + v * v) - r + round, b = abs(along) - h + round
  return min(max(a, b), 0) + sqrt(max(a, 0) ** 2 + max(b, 0) ** 2) - round
}
const clamp = (v: number, a: number, b: number) => max(a, min(b, v))

const LID = { c: cos(0.28), s: sin(0.28) }
const lid = (y: number, z: number): [number, number] => {
  const dy = y + 0.5, dz = z + 0.5
  return [dy * LID.c - dz * LID.s, dy * LID.s + dz * LID.c]
}
const CODE = [0.5, 0.9, 0.7, 1.1, 0.4, 0.8]

export const shapes: Record<ShapeName, Shape> = {
  mobile: {
    tilt: -0.12,
    sdf: (x, y, z) => box(x, y, z, 0.6, 1.1, 0.1, 0.09),
    paint: (x, y, z) => {
      if (z < 0.06) return z < -0.06 && (x + 0.32) ** 2 + (y - 0.8) ** 2 < 0.025 ? 0.2 : 1
      if (abs(x) > 0.49 || abs(y) > 0.86) return 1
      const ix = abs(x - round(x / 0.32) * 0.32), iy = abs(y - round(y / 0.36) * 0.36)
      return ix < 0.1 && iy < 0.11 ? 1.5 : 0.22
    }
  },
  chip: {
    sdf: (x, y, z) => {
      const body = box(x, y, z, 0.74, 0.74, 0.13)
      const px = x - clamp(round(x / 0.27), -2, 2) * 0.27, py = y - clamp(round(y / 0.27), -2, 2) * 0.27
      return min(body, box(px, abs(y) - 0.88, z, 0.065, 0.2, 0.04, 0.02), box(abs(x) - 0.88, py, z, 0.2, 0.065, 0.04, 0.02))
    },
    paint: (x, y, z) => {
      if (abs(x) > 0.75 || abs(y) > 0.75) return 1.5
      if (abs(z) < 0.1) return 0.6
      if ((x + 0.54) ** 2 + (y - 0.54) ** 2 < 0.012) return 1.6
      return abs(x) < 0.36 && abs(y) < 0.36 ? 1.2 : 0.4
    }
  },
  laptop: {
    sdf: (x, y, z) => {
      const [ly, lz] = lid(y, z)
      return min(box(x, y + 0.56, z - 0.12, 1.02, 0.05, 0.64), box(x, ly - 0.66, lz, 1.02, 0.66, 0.045))
    },
    paint: (x, y, z) => {
      const [ly, lz] = lid(y, z)
      if (ly > 0.06 && lz > 0.02) {
        if (abs(x) > 0.92 || ly > 1.22 || ly < 0.12) return 1
        const row = (1.14 - ly) / 0.18, n = floor(row)
        return row - n < 0.5 && x > -0.8 && x < -0.8 + (CODE[n] ?? 0) * 1.35 ? 1.6 : 0.2
      }
      if (y > -0.53 && z < 0.4 && abs(x) < 0.9) return abs(x / 0.18 - round(x / 0.18)) < 0.3 && abs(z / 0.2 - round(z / 0.2)) < 0.3 ? 1.1 : 0.4
      return 0.9
    }
  },
  gear: {
    sdf: (x, y, z) => {
      const r = sqrt(x * x + y * y)
      const teeth = clamp(cos(atan2(y, x) * 8) * 2.2, -1, 1)
      return max(r - 0.88 - teeth * 0.13, 0.34 - r, abs(z) - 0.2) * 0.7
    },
    paint: (x, y, z) => {
      const r = sqrt(x * x + y * y)
      return abs(z) > 0.17 && r > 0.48 && r < 0.64 ? 0.4 : 1
    }
  },
  headphones: {
    sdf: (x, y0, z) => {
      const y = y0 + 0.12, ax = abs(x)
      const q = y > 0 ? sqrt(x * x + y * y) - 0.82 : sqrt((ax - 0.82) ** 2 + max(-y - 0.2, 0) ** 2)
      const band = sqrt(q * q + z * z) - 0.09
      return min(band, cyl(ax - 0.76, y + 0.38, z, 0.42, 0.14, 0.06), cyl(ax - 0.56, y + 0.38, z, 0.34, 0.1, 0.08))
    },
    paint: x => (abs(x) < 0.61 && abs(x) > 0.4 ? 0.5 : 1)
  },
  pencil: {
    tilt: -0.75,
    sdf: (x, y, z) => {
      const hex = max(abs(x) * 0.866 + abs(z) * 0.5, abs(z))
      const tip = max(hex - 0.24 * clamp((y + 1.3) / 0.5, 0.02, 1), abs(y) - 1.28)
      return tip * 0.8
    },
    paint: (_x, y) => (y < -1.12 ? 0.25 : y < -0.8 ? 1.5 : y > 1.02 ? 1.5 : y > 0.88 ? 0.35 : 0.85)
  },
  dumbbell: {
    tilt: 0.35,
    sdf: (x, y, z) => {
      const ax = abs(x)
      return min(cyl(x, y, z, 0.09, 1.2), cyl(ax - 0.6, y, z, 0.58, 0.11, 0.05), cyl(ax - 0.88, y, z, 0.42, 0.1, 0.05))
    },
    paint: (x, y, z) => (abs(x) < 0.45 ? 0.65 : y * y + z * z < 0.03 ? 1.4 : 1)
  },
  mug: {
    sdf: (x0, y, z) => {
      const x = x0 + 0.2
      const inner = cyl(y - 0.2, x, z, 0.55, 0.85)
      const q = sqrt((x - 0.68) ** 2 + y * y) - 0.36
      const handle = max(sqrt(q * q + z * z) - 0.09, -cyl(y, x, z, 0.6, 2))
      const coffee = cyl(y + 0.1, x, z, 0.57, 0.5)
      return min(max(cyl(y, x, z, 0.66, 0.78), -inner), handle, coffee)
    },
    paint: (x0, y, z) => (y > 0.35 && (x0 + 0.2) ** 2 + z * z < 0.3 ? 0.25 : 1)
  },
  chat: {
    sdf: (x, y, z) => {
      const half = clamp((y + 1.02) * 0.55, 0.01, 0.34)
      const tail = max(abs(x + 0.62 - (y + 0.5) * 0.3) - half, abs(y + 0.7) - 0.32, abs(z) - 0.15) * 0.75
      return min(box(x, y - 0.2, z, 1.12, 0.72, 0.17, 0.12), tail)
    },
    paint: (x, y, z) => {
      if (abs(z) < 0.13 || abs(x) > 0.96 || abs(y - 0.2) > 0.56) return 1
      const dx = x - clamp(round(x / 0.5), -1, 1) * 0.5
      return dx * dx + (y - 0.2) ** 2 < 0.028 ? 1.6 : 0.22
    }
  },
  bulb: {
    sdf: (x, y, z) => {
      const r = sqrt(x * x + z * z)
      const glass = sqrt(r * r + (y - 0.42) ** 2) - 0.74
      const neck = max(r - 0.34 - clamp(y + 0.5, 0, 0.6) * 0.5, abs(y + 0.24) - 0.28) * 0.8
      return min(glass, neck, cyl(y + 0.76, x, z, 0.33, 0.27, 0.05), cyl(y + 1.08, x, z, 0.16, 0.08))
    },
    paint: (_x, y) => {
      if (y < -1) return 0.8
      if (y < -0.5) return abs(y / 0.17 - round(y / 0.17)) < 0.24 ? 0.5 : 2.4
      return 1 + clamp(0.25 - y, 0, 0.75) * 2.6
    }
  }
}

const RAMP = '.,:;-=+*#%@'
const CELL = 0.6
const RADIUS = 1.5
const CAM = 4.6

export function render(a: ShapeName, b: ShapeName, mix: number, spin: number, cols: number, rows: number): [string, string, string] {
  const A = shapes[a], B = shapes[b]
  const sdf: Fn = mix <= 0 ? A.sdf : mix >= 1 ? B.sdf : (x, y, z) => A.sdf(x, y, z) * (1 - mix) + B.sdf(x, y, z) * mix
  const paint = (mix < 0.5 ? A : B).paint
  const tz = (A.tilt ?? 0) * (1 - mix) + (B.tilt ?? 0) * mix
  const tx = 0.38
  const cy = cos(spin), sy = sin(spin), cx = cos(tx), sx = sin(tx), cz = cos(tz), sz = sin(tz)

  const out = [0, 0, 0]
  const toObj = (x: number, y: number, z: number) => {
    const y1 = y * cx + z * sx, z1 = z * cx - y * sx
    const x2 = x * cy - z1 * sy, z2 = x * sy + z1 * cy
    out[0] = x2 * cz + y1 * sz
    out[1] = -x2 * sz + y1 * cz
    out[2] = z2
  }
  toObj(0, 0, CAM)
  const [ox, oy, oz] = out
  toObj(-0.45, 0.62, 0.64)
  const [lx, ly, lz] = out

  const layers = ['', '', ''] as [string, string, string]
  const unit = (2 * 1.42) / min(rows, cols * CELL)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const u = (c - (cols - 1) / 2) * CELL * unit, v = ((rows - 1) / 2 - r) * unit
      let band = -1, ch = ' '
      const len = sqrt(u * u + v * v + CAM * CAM)
      toObj(u / len, v / len, -CAM / len)
      const dx = out[0], dy = out[1], dz = out[2]
      const bq = ox * dx + oy * dy + oz * dz, disc = bq * bq - (CAM * CAM - RADIUS * RADIUS)
      if (disc > 0) {
        let t = -bq - sqrt(disc)
        const end = -bq + sqrt(disc)
        for (let i = 0; i < 48 && t < end; i++) {
          const x = ox + dx * t, y = oy + dy * t, z = oz + dz * t
          const d = sdf(x, y, z)
          if (d < 0.012) {
            const e = 0.012
            const n1 = sdf(x + e, y - e, z - e), n2 = sdf(x - e, y - e, z + e), n3 = sdf(x - e, y + e, z - e), n4 = sdf(x + e, y + e, z + e)
            const nx = n1 - n2 - n3 + n4, ny = -n1 - n2 + n3 + n4, nz = -n1 + n2 - n3 + n4
            const nl = sqrt(nx * nx + ny * ny + nz * nz) || 1
            const diff = max(0, (nx * lx + ny * ly + nz * lz) / nl)
            const facing = max(0, -(nx * dx + ny * dy + nz * dz) / nl)
            const lum = clamp((0.1 + 0.6 * diff + 0.16 * facing + 0.25 * diff ** 12 + 0.09 * v) * (paint ? paint(x, y, z) : 1), 0, 0.999)
            ch = RAMP[floor(lum * RAMP.length)]
            band = lum < 0.34 ? 0 : lum < 0.7 ? 1 : 2
            break
          }
          t += d * 0.9
        }
      }
      for (let k = 0; k < 3; k++) layers[k] += k === band ? ch : ' '
    }
    if (r < rows - 1) for (let k = 0; k < 3; k++) layers[k] += '\n'
  }
  return layers
}
