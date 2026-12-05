/**
 * Shared board layout (world units, x/z plane) and a deterministic circuit generator.
 * Used by the WebGL scene and by the static SVG fallback so both look alike.
 */
export const CHIP_HALF = 1.05
export const PIN_EDGE = 1.2
export const MODULE_SIZE: [number, number] = [1.05, 0.72]

/**
 * Module centres: 01 AI, 02 Software, 03 Hardware & IoT, 04 Hackathons.
 * Arranged in an arc behind and to the right of the processor so the left of the
 * frame stays clear for the headline.
 */
export const MODULE_POSITIONS: [number, number][] = [
  [0, -3.35],
  [2.35, -2.25],
  [3.6, 0],
  [2.35, 2.15],
]
/** How each module is wired: a straight bus from one chip edge, or a 45° bus from a corner. */
const MODULE_LINKS: ({ side: [number, number] } | { corner: [number, number] })[] = [
  { side: [0, -1] },
  { corner: [1, -1] },
  { side: [1, 0] },
  { corner: [1, 1] },
]

export type Kind = 0 | 1 | 2 // 0 fan-out, 1 bus to a module, 2 background
export interface TracePath {
  pts: [number, number][]
  group: number
  kind: Kind
  seed: number
  /** Distance from the chip centre at the first point; drives the power-on wave. */
  startDist: number
}

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const nearestModule = ([x, z]: [number, number]) => {
  let best = 0
  let bestD = Infinity
  MODULE_POSITIONS.forEach(([mx, mz], i) => {
    const d = (mx - x) ** 2 + (mz - z) ** 2
    if (d < bestD) {
      bestD = d
      best = i
    }
  })
  return best
}

export function generateTraces({ density = 1, background = 70 }: { density?: number; background?: number } = {}) {
  const r = mulberry32(20260)
  const out: TracePath[] = []

  // 1. Fan-out traces from the chip's four edges (PCB style, 45° bends, no crossings).
  const pins = 11
  const sides: [number, number][] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]
  for (const [nx, nz] of sides) {
    const tx = -nz
    const tz = nx
    const linked = MODULE_LINKS.findIndex((l) => 'side' in l && l.side[0] === nx && l.side[1] === nz)
    for (let i = 0; i < pins; i++) {
      const o = -0.62 + (1.24 * i) / (pins - 1)
      const s = Math.sign(o) || 1
      const p0: [number, number] = [nx * PIN_EDGE + tx * o, nz * PIN_EDGE + tz * o]
      if (linked >= 0 && Math.abs(o) < 0.3) {
        // straight bus into the module's near edge
        const [mx, mz] = MODULE_POSITIONS[linked]
        const reach = Math.abs(nx ? mx : mz) - (nx ? MODULE_SIZE[0] : MODULE_SIZE[1]) / 2 + 0.05
        out.push({ pts: [p0, [nx * reach + tx * o, nz * reach + tz * o]], group: linked, kind: 1, seed: r(), startDist: PIN_EDGE })
        continue
      }
      if (r() > density) continue
      const l1 = 0.18 + (1 - Math.abs(o) / 0.62) * 0.85
      const d = (Math.abs(o) * 1.35 + 0.02) / Math.SQRT2
      const p1: [number, number] = [p0[0] + nx * l1, p0[1] + nz * l1]
      const p2: [number, number] = [p1[0] + nx * d + tx * s * d, p1[1] + nz * d + tz * s * d]
      const l3 = 0.8 + r() * 3.8
      const p3: [number, number] = [p2[0] + nx * l3, p2[1] + nz * l3]
      const pts: [number, number][] = [p0, p1, p2, p3]
      if (r() < 0.4) {
        const d2 = 0.25 + r() * 0.6
        const p4: [number, number] = [p3[0] + nx * d2 + tx * s * d2, p3[1] + nz * d2 + tz * s * d2]
        const l5 = 0.4 + r() * 2.2
        pts.push(p4, [p4[0] + nx * l5, p4[1] + nz * l5])
      }
      out.push({ pts, group: nearestModule(pts[pts.length - 1]), kind: 0, seed: r(), startDist: PIN_EDGE })
    }
  }

  // 2. Diagonal buses from the chip's corners to each module (three parallel lines).
  MODULE_POSITIONS.forEach(([mx, mz], g) => {
    const link = MODULE_LINKS[g]
    if (!('corner' in link)) return
    const [sx, sz] = link.corner
    const corner: [number, number] = [sx * (CHIP_HALF + 0.08), sz * (CHIP_HALF + 0.08)]
    const target: [number, number] = [mx - sx * MODULE_SIZE[0] * 0.35, mz - sz * MODULE_SIZE[1] * 0.35]
    // 45° run until one axis lines up, then straight
    const dx = target[0] - corner[0]
    const dz = target[1] - corner[1]
    const diag = Math.min(Math.abs(dx), Math.abs(dz))
    const bend: [number, number] = [corner[0] + sx * diag, corner[1] + sz * diag]
    // perpendicular to the diagonal
    const px = -sz / Math.SQRT2
    const pz = sx / Math.SQRT2
    for (const k of [-1, 0, 1]) {
      const off = k * 0.085
      out.push({
        pts: [
          [corner[0] + px * off, corner[1] + pz * off],
          [bend[0] + px * off, bend[1] + pz * off],
          [target[0] + px * off, target[1] + pz * off],
        ],
        group: g,
        kind: 1,
        seed: r(),
        startDist: Math.hypot(corner[0], corner[1]),
      })
    }
  })

  // 3. Dim background circuitry in the outer board.
  let made = 0
  let guard = 0
  while (made < background && guard++ < background * 20) {
    const x = (r() * 2 - 1) * 11
    const z = (r() * 2 - 1) * 8
    if (x > -3.4 && x < 4.8 && Math.abs(z) < 4) continue
    const dirs: [number, number][] = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]
    let [dx, dz] = dirs[Math.floor(r() * 4)]
    const pts: [number, number][] = [[x, z]]
    let cx = x
    let cz = z
    const segs = 2 + Math.floor(r() * 3)
    for (let sIdx = 0; sIdx < segs; sIdx++) {
      const len = 0.5 + r() * 2.2
      cx += dx * len
      cz += dz * len
      pts.push([cx, cz])
      // 45° jog, then continue in the same main direction
      const side = r() < 0.5 ? 1 : -1
      const j = 0.2 + r() * 0.5
      cx += (dx + -dz * side) * j
      cz += (dz + dx * side) * j
      pts.push([cx, cz])
      if (r() < 0.25) [dx, dz] = [-dz * side, dx * side]
    }
    out.push({ pts, group: -10, kind: 2, seed: r(), startDist: Math.hypot(x, z) })
    made++
  }
  return out
}

/** End points of fan-out and background traces, where vias are drawn. */
export const viaPoints = (traces: TracePath[]) =>
  traces.filter((t) => t.kind !== 1).map((t) => t.pts[t.pts.length - 1])
