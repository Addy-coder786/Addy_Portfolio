import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import type { MeshBasicMaterial, Texture } from 'three'
import { createCanvasTexture, roundRect } from '../shared/canvasTexture'
import { introPower, smoothstep } from '../shared/intro'
import { heroMotion } from '../shared/store'

type Token = [string, string]
const C = { kw: '#FFBE8A', str: '#FFF59A', fn: '#F7F6F2', cm: '#8FA5CC', num: '#A8E6FF', tx: '#DCE4F2', ok: '#B6F0A0' }
/** Same syntax roles, inked for paper. */
const ON_PAPER: Record<string, string> = {
  [C.kw]: '#BF2A20',
  [C.str]: '#1F5BEB',
  [C.fn]: '#24509C',
  [C.cm]: '#8A96AD',
  [C.num]: '#24509C',
  [C.tx]: '#3A4766',
  [C.ok]: '#1F7A4A',
}
const CHROME = {
  dark: { fill: 'rgba(14, 26, 51, 0.88)', edge: 'rgba(255, 230, 0, 0.28)', bar: 'rgba(255,255,255,0.05)', dot: '#3B64A8', title: 'rgba(220, 228, 242, 0.7)' },
  light: { fill: 'rgba(250, 247, 240, 0.94)', edge: 'rgba(31, 91, 235, 0.35)', bar: 'rgba(14,26,51,0.05)', dot: '#C3CFE6', title: 'rgba(58, 71, 102, 0.8)' },
}

const PANELS: { title: string; lines: Token[][]; position: [number, number, number]; rotation: [number, number, number]; scale: number }[] = [
  {
    title: 'engineer.ts',
    position: [0.3, 1.35, -5.8],
    rotation: [-0.06, 0.04, 0],
    scale: 2.3,
    lines: [
      [['const ', C.kw], ['engineer', C.fn], [' = ', C.tx], ['new ', C.kw], ['Engineer', C.fn], ['({', C.tx]],
      [['  name: ', C.tx], ["'Adnan Shaikh'", C.str], [',', C.tx]],
      [['  base: ', C.tx], ["'Pune, IN'", C.str], [',', C.tx]],
      [['  stack: [', C.tx], ["'React'", C.str], [', ', C.tx], ["'FastAPI'", C.str], [', ', C.tx], ["'PyTorch'", C.str], ['],', C.tx]],
      [['})', C.tx]],
      [['', C.tx]],
      [['engineer', C.fn], ['.', C.tx], ['build', C.fn], ['(idea) ', C.tx], ['// → product', C.cm]],
    ],
  },
  {
    title: 'mudra / classify.py',
    position: [4.5, 1.45, -3.7],
    rotation: [-0.05, -0.45, 0],
    scale: 1.9,
    lines: [
      [['# landmarks only: no video leaves the device', C.cm]],
      [['model', C.fn], [' = ', C.tx], ['BiLSTM', C.fn], ['(n_classes=', C.tx], ['339', C.num], [')', C.tx]],
      [['sign', C.fn], [' = ', C.tx], ['model', C.fn], ['(landmarks).', C.tx], ['argmax', C.fn], ['()', C.tx]],
      [['', C.tx]],
      [['# word accuracy, held-out streams', C.cm]],
      [['# v1 ', C.cm], ['41.8%', C.num], ['  →  latest ', C.cm], ['93.8%', C.num]],
    ],
  },
  {
    title: 'floodnet — zsh',
    position: [-2.8, 1.5, -6.6],
    rotation: [-0.05, 0.25, 0],
    scale: 1.9,
    lines: [
      [['$ ', C.ok], ['floodnet nowcast --horizon 3h', C.fn]],
      [['  grid        ', C.cm], ['10 m', C.num]],
      [['  segments    ', C.cm], ['2,978', C.num]],
      [['  step        ', C.cm], ['5 min', C.num]],
      [['  status      ', C.cm], ['✓ forecast ready', C.ok]],
    ],
  },
]

function drawPanel(ctx: CanvasRenderingContext2D, title: string, lines: Token[][], light: boolean) {
  const { width: w, height: h } = ctx.canvas
  const k = CHROME[light ? 'light' : 'dark']
  roundRect(ctx, 4, 4, w - 8, h - 8, 26)
  ctx.fillStyle = k.fill
  ctx.fill()
  ctx.strokeStyle = k.edge
  ctx.lineWidth = 3
  ctx.stroke()
  // title bar
  ctx.fillStyle = k.bar
  ctx.fillRect(6, 6, w - 12, 64)
  ;[0, 1, 2].forEach((i) => {
    ctx.fillStyle = k.dot
    ctx.beginPath()
    ctx.arc(42 + i * 30, 38, 9, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.fillStyle = k.title
  ctx.font = '500 24px "JetBrains Mono", ui-monospace, monospace'
  ctx.fillText(title, 150, 46)
  ctx.font = '500 30px "JetBrains Mono", ui-monospace, monospace'
  lines.forEach((tokens, row) => {
    let x = 44
    const y = 130 + row * 52
    tokens.forEach(([text, color]) => {
      ctx.fillStyle = light ? (ON_PAPER[color] ?? color) : color
      ctx.fillText(text, x, y)
      x += ctx.measureText(text).width
    })
  })
}

function Panel({ panel, index, frozen, light }: { panel: (typeof PANELS)[number]; index: number; frozen: boolean; light: boolean }) {
  const texture = useMemo<Texture>(
    () => createCanvasTexture(1024, 512, (ctx) => drawPanel(ctx, panel.title, panel.lines, light)),
    [panel, light],
  )
  const mat = useRef<MeshBasicMaterial>(null)
  useEffect(() => () => texture.dispose(), [texture])
  useFrame(() => {
    if (!mat.current) return
    const appear = smoothstep(0.55 + index * 0.08, 1, introPower())
    mat.current.opacity = appear * 0.92 * (1 - smoothstep(0.1, 0.45, heroMotion.progress))
  })
  return (
    <Float speed={frozen ? 0 : 1.1} rotationIntensity={0.08} floatIntensity={0.35} floatingRange={[-0.08, 0.08]}>
      <mesh position={panel.position} rotation={panel.rotation} scale={[panel.scale, panel.scale / 2, 1]}>
        <planeGeometry />
        <meshBasicMaterial ref={mat} map={texture} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
    </Float>
  )
}

/** Holographic code windows floating above the board. */
export function CodePanels({ frozen = false, light = false }: { frozen?: boolean; light?: boolean }) {
  return (
    <>
      {PANELS.map((p, i) => (
        <Panel key={p.title} panel={p} index={i} frozen={frozen} light={light} />
      ))}
    </>
  )
}
