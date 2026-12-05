import { heroModules } from '../../data/portfolioData'
import { pressModule } from '../../scenes/EngineeringCore/actions'
import { moduleLabelEls, sceneStore, useSceneStore } from '../../scenes/shared/store'
import { cn } from '../../utils/cn'
import { alpha, toneVar } from '../../utils/tone'

/** Accessible DOM buttons for the hero modules; the 3D scene positions them every frame. */
export function ModuleLabels() {
  const hovered = useSceneStore((s) => s.hoveredModule)
  const enter = (i: number) => sceneStore.set({ hoveredModule: i })
  const leave = (i: number) => {
    if (sceneStore.get().hoveredModule === i) sceneStore.set({ hoveredModule: null })
  }
  return (
    <nav data-hero-modules aria-label="Engineering core modules" className="pointer-events-none absolute inset-0 hidden overflow-hidden sm:block">
      {heroModules.map((m, i) => (
        <div
          key={m.id}
          ref={(el) => {
            moduleLabelEls[i] = el
          }}
          className="absolute left-0 top-0 will-change-transform"
          style={{ opacity: 0, visibility: 'hidden' }}
        >
          <button
            type="button"
            onClick={() => pressModule(i)}
            onMouseEnter={() => enter(i)}
            onMouseLeave={() => leave(i)}
            onFocus={() => enter(i)}
            onBlur={() => leave(i)}
            style={hovered === i ? { borderColor: toneVar(m.color), background: alpha(toneVar(m.color), 0.15) } : undefined}
            className={cn(
              'flex items-center gap-2 whitespace-nowrap rounded-full border px-3 py-1.5 pointer-coarse:px-4 pointer-coarse:py-3 font-mono text-[0.62rem] pointer-coarse:text-[0.7rem] tracking-[0.14em] uppercase backdrop-blur-md transition-colors duration-300',
              hovered === i ? 'text-bone' : 'border-white/15 bg-void/60 text-bone/90 hover:text-bone',
            )}
          >
            <span aria-hidden className="size-1.5 rounded-full" style={{ background: toneVar(m.color) }} />
            <span style={{ color: toneVar(m.color) }}>{m.index}</span>
            <span className="hidden sm:inline">{m.label}</span>
            <span className="sr-only sm:hidden">{m.label}</span>
          </button>
        </div>
      ))}
    </nav>
  )
}
