import { skillClusters } from '../../data/skills'
import { sceneStore, useSceneStore } from '../../scenes/shared/store'

/** 2D constellation used on touch devices, low-power devices and without WebGL. */
export function ConstellationFallback() {
  const activeId = useSceneStore((s) => s.activeCluster)
  const R = 150
  return (
    <svg viewBox="-260 -230 520 460" className="h-full w-full" role="img" aria-label="Skill clusters around a central core">
      <circle r={R} fill="none" stroke="#3B64A8" strokeDasharray="3 6" />
      {skillClusters.map((c, i) => {
        const a = (i / skillClusters.length) * Math.PI * 2 - Math.PI / 2
        const x = Math.cos(a) * R
        const y = Math.sin(a) * R
        const active = c.id === activeId
        return (
          <g key={c.id} className="cursor-pointer" onClick={() => sceneStore.set({ activeCluster: c.id })}>
            <line x1={0} y1={0} x2={x} y2={y} stroke={active ? c.color : '#6F8DC2'} strokeWidth={active ? 2 : 1} />
            {c.skills.map((_, j) => {
              const b = (j / c.skills.length) * Math.PI * 2
              return <circle key={j} cx={x + Math.cos(b) * 34} cy={y + Math.sin(b) * 34} r={3.2} fill={active ? c.color : '#6F8DC2'} />
            })}
            <circle cx={x} cy={y} r={active ? 17 : 13} fill={c.color} />
            <text x={x} y={y + (y > 0 ? 58 : -46)} textAnchor="middle" fontSize="13" fontFamily="JetBrains Mono, monospace" fill="#F7F6F2" letterSpacing="1.5">
              {c.short.toUpperCase()}
            </text>
          </g>
        )
      })}
      <circle r={44} fill="#1A3E80" />
      <circle r={56} fill="none" stroke="#FFE600" strokeOpacity="0.5" />
      <text y={4} textAnchor="middle" fontSize="12" fontFamily="JetBrains Mono, monospace" fill="#FFE600" letterSpacing="2">
        ADNAN
      </text>
    </svg>
  )
}
