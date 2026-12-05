import { useMemo } from 'react'
import { heroModules } from '../../data/portfolioData'
import { CHIP_HALF, MODULE_POSITIONS, MODULE_SIZE, generateTraces } from './layout'
import { activateModule } from './actions'
import { cn } from '../../utils/cn'
import { useColorMode } from '../../lib/colorMode'

const S = 52 // px per world unit
const W = 1400
const H = 900
const CX = W / 2
const CY = H / 2
const px = (x: number) => CX + x * S
const py = (z: number) => CY + z * S

/** Blueprint colours for each mode (dark: lit traces on graphite, light: printed ink on paper). */
const INK = {
  dark: { glow: '#FFE600', grid: '#2F5EAA', bg: '#1E4A92', bus: '#BFD0EE', trace: '#3A5F96', pulse: '#FFF27A' },
  light: { glow: '#FFD400', grid: '#D3DCEC', bg: '#C3CFE6', bus: '#1F5BEB', trace: '#8FA3C9', pulse: '#BF2A20' },
} as const

/**
 * Top-down "blueprint" of the same circuit used in the 3D scene.
 * Shown while WebGL loads, on low-power devices, and when WebGL is unavailable.
 */
export function StaticCore({ interactive = false, className }: { interactive?: boolean; className?: string }) {
  const traces = useMemo(() => generateTraces({ density: 1, background: 55 }), [])
  const c = INK[useColorMode()]
  return (
    <div className={cn('absolute inset-0 overflow-hidden bg-midnight', className)}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        <defs>
          <radialGradient id="core-glow">
            <stop offset="0" stopColor={c.glow} stopOpacity="0.45" />
            <stop offset="1" stopColor={c.glow} stopOpacity="0" />
          </radialGradient>
          <pattern id="grid" width={S / 2} height={S / 2} patternUnits="userSpaceOnUse">
            <path d={`M ${S / 2} 0 L 0 0 0 ${S / 2}`} fill="none" stroke={c.grid} strokeWidth="1" />
          </pattern>
          <radialGradient id="fade">
            <stop offset="0.35" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
          </radialGradient>
          <mask id="fade-mask">
            <rect width={W} height={H} fill="url(#fade)" />
          </mask>
        </defs>
        <g mask="url(#fade-mask)">
          <rect width={W} height={H} fill="url(#grid)" />
          <circle cx={CX} cy={CY} r={260} fill="url(#core-glow)" />
          {traces.map((t, i) => {
            const d = t.pts.map(([x, z], j) => `${j ? 'L' : 'M'}${px(x).toFixed(1)} ${py(z).toFixed(1)}`).join(' ')
            const stroke = t.kind === 2 ? c.bg : t.kind === 1 ? c.bus : c.trace
            return (
              <g key={i}>
                <path d={d} fill="none" stroke={stroke} strokeWidth={t.kind === 1 ? 2.2 : 1.6} />
                {t.kind !== 2 && (
                  <path
                    d={d}
                    fill="none"
                    stroke={c.pulse}
                    strokeWidth={2}
                    strokeLinecap="round"
                    className="trace-pulse"
                    style={{ animationDelay: `${-((i * 0.37) % 4.5)}s` }}
                  />
                )}
              </g>
            )
          })}
          {/* processor */}
          <rect
            x={px(-CHIP_HALF)}
            y={py(-CHIP_HALF)}
            width={CHIP_HALF * 2 * S}
            height={CHIP_HALF * 2 * S}
            rx={6}
            fill="#101D38"
            stroke="#4A6FAE"
          />
          <rect x={px(-0.72)} y={py(-0.72)} width={1.44 * S} height={1.44 * S} rx={6} fill="#DDE2EA" />
          <rect x={px(-0.79)} y={py(-0.79)} width={1.58 * S} height={1.58 * S} rx={8} fill="none" stroke="#FFF59A" strokeWidth="2" />
          <text x={px(-0.55)} y={py(0.05)} fill="#1E4A92" fontFamily="JetBrains Mono, monospace" fontSize="17" fontWeight="600">
            ADNAN
          </text>
          <text x={px(-0.55)} y={py(0.42)} fill="#1E4A92" fontFamily="JetBrains Mono, monospace" fontSize="17" fontWeight="600">
            SHAIKH
          </text>
          {MODULE_POSITIONS.map(([x, z], i) => (
            <g key={i}>
              <rect
                x={px(x - MODULE_SIZE[0] / 2)}
                y={py(z - MODULE_SIZE[1] / 2)}
                width={MODULE_SIZE[0] * S}
                height={MODULE_SIZE[1] * S}
                rx={4}
                fill="#0E1A33"
                stroke="#BFD0EE"
              />
              <text x={px(x - 0.4)} y={py(z + 0.12)} fill="#FFF59A" fontFamily="JetBrains Mono, monospace" fontSize="20">
                {heroModules[i].index}
              </text>
            </g>
          ))}
        </g>
      </svg>
      {interactive && (
        <ul className="absolute bottom-28 right-5 hidden flex-col items-end gap-2 sm:flex">
          {heroModules.map((m, i) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => activateModule(i)}
                className="flex items-center gap-2 rounded-full border border-white/15 bg-midnight/60 px-3 py-1.5 font-mono text-[0.62rem] tracking-[0.14em] text-bone/90 uppercase backdrop-blur hover:text-bone"
              >
                <span className="text-electric-soft">{m.index}</span>
                {m.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
