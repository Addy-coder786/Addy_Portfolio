import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Undo2, X, Zap } from 'lucide-react'
import { heroModules } from '../../data/portfolioData'
import { skillClusters } from '../../data/skills'
import { projects } from '../../data/projects'
import type { Project } from '../../data/types'
import { achievementStats, formatINR, sortedAchievements } from '../../data/achievements'
import { activateModule, inspectModule, overclock } from '../../scenes/EngineeringCore/actions'
import { sceneStore, useSceneStore } from '../../scenes/shared/store'
import { openProject } from '../Projects/openProject'
import { Pin, Sticker } from '../../components/props/Props'
import { toneVar } from '../../utils/tone'
import { cn } from '../../utils/cn'

/** What each module "contains", drawn from the real project, skill and results data. */
function moduleSpec(i: number) {
  const mod = heroModules[i]
  const cluster = skillClusters.find((c) => c.id === mod.cluster)
  const pick = (test: (p: Project) => boolean) => projects.filter(test).slice(0, 5)
  switch (mod.id) {
    case 'ai':
      return { cluster, projects: pick((p) => /\bAI\b/.test(p.category)), projectsLabel: 'Projects with a model inside' }
    case 'software':
      return {
        cluster,
        projects: pick((p) => p.id === 'queueless' || p.group === 'software' || p.group === 'web'),
        projectsLabel: 'Web and software builds',
      }
    case 'hardware':
      return { cluster, projects: pick((p) => p.group === 'hardware'), projectsLabel: 'Things with wires' }
    default:
      return { cluster: undefined, projects: [], projectsLabel: '' }
  }
}

const TASKS = [
  ...heroModules.map((m, i) => ({ id: i, label: `Inspect ${m.index} · ${m.label}`, key: m.index.slice(1) })),
  { id: 4, label: 'Overclock the processor', key: 'Space' },
]

/** Explore mode overlay: a mission note, the module spec card and the control strip. */
export function ExploreHUD() {
  const inspect = useSceneStore((s) => s.inspect)
  const mapped = useSceneStore((s) => s.mapped)
  const done = mapped.length >= TASKS.length

  return (
    <div data-hud className="pointer-events-none absolute inset-0 z-20">
      {/* Mission note */}
      <motion.div
        initial={{ opacity: 0, y: -20, rotate: -6 }}
        animate={{ opacity: 1, y: 0, rotate: -2 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="paper pointer-events-auto absolute left-5 top-24 w-[17.5rem] rounded-[3px] p-5 pt-6 sm:left-8"
      >
        <Pin className="-top-4 left-1/2 -translate-x-1/2" color="#BF2A20" />
        <p className="eyebrow text-bone/78">Mission</p>
        <p className="font-display mt-1 text-xl font-bold tracking-[-0.02em] text-bone">Map the core</p>
        <ul className="mt-4 space-y-2">
          {TASKS.map((t) => {
            const ok = mapped.includes(t.id)
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => (t.id === 4 ? overclock() : inspectModule(t.id))}
                  className="group flex w-full items-start gap-2.5 text-left text-[0.86rem] leading-snug"
                >
                  <span
                    className={cn(
                      'mt-0.5 grid size-4 shrink-0 place-items-center rounded-[3px] border-[1.5px] transition-colors',
                      ok ? 'border-brass bg-brass text-void' : 'border-bone/60',
                    )}
                  >
                    {ok && <Check className="size-3" strokeWidth={3} aria-hidden />}
                  </span>
                  <span className={cn('flex-1 transition-colors', ok ? 'text-bone/78 line-through' : 'text-bone group-hover:text-brass')}>
                    {t.label}
                  </span>
                  <kbd className="rounded border border-bone/25 px-1 font-mono text-[0.6rem] text-bone/78">{t.key}</kbd>
                  <span className="sr-only">{ok ? '(done)' : ''}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-bone/10">
          <div className="h-full rounded-full bg-brass transition-[width] duration-700" style={{ width: `${(mapped.length / TASKS.length) * 100}%` }} />
        </div>
        <p className="mt-2 font-mono text-[0.62rem] tracking-[0.14em] text-bone/78 uppercase" aria-live="polite">
          {mapped.length} / {TASKS.length} mapped
        </p>
        <AnimatePresence>
          {done && (
            <motion.p
              initial={{ opacity: 0, scale: 2.2, rotate: -24 }}
              animate={{ opacity: 1, scale: 1, rotate: -12 }}
              transition={{ type: 'spring', stiffness: 380, damping: 18 }}
              className="pointer-events-none absolute bottom-3 right-4 rounded-md border-[3px] border-copper px-2.5 py-1 font-mono text-sm font-bold tracking-[0.16em] text-copper uppercase mix-blend-multiply"
            >
              Core mapped
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Module spec card */}
      <AnimatePresence mode="wait">
        {inspect !== null && <ModuleCard key={inspect} i={inspect} />}
      </AnimatePresence>

      {/* Controls */}
      <div className="absolute inset-x-0 bottom-6 flex justify-center px-4">
        <div
          role="region"
          aria-label="Explore mode controls"
          className="pointer-events-auto flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-white/12 bg-void/85 px-5 py-3 font-mono text-[0.66rem] tracking-[0.14em] text-bone/90 uppercase backdrop-blur-xl"
        >
          <span className="text-brass">Explore mode</span>
          <span>Drag · orbit</span>
          <span>Wheel · zoom</span>
          <span>1–4 · inspect</span>
          <button type="button" onClick={overclock} className="flex items-center gap-1.5 rounded-full border border-brass/60 px-3 py-1.5 text-brass hover:bg-brass hover:text-void">
            <Zap className="size-3.5" aria-hidden /> Overclock (Space)
          </button>
          <button
            type="button"
            autoFocus
            onClick={() => sceneStore.set({ explore: false })}
            className="flex items-center gap-1.5 rounded-full bg-brass px-3 py-1.5 text-void"
          >
            <X className="size-3.5" aria-hidden /> Exit (Esc)
          </button>
        </div>
      </div>
    </div>
  )
}

function ModuleCard({ i }: { i: number }) {
  const mod = heroModules[i]
  const spec = moduleSpec(i)
  const firsts = sortedAchievements.filter((a) => a.placement === 'first').slice(0, 4)

  return (
    <motion.aside
      aria-label={`Module ${mod.index}: ${mod.label}`}
      initial={{ opacity: 0, x: 60, rotate: 6 }}
      animate={{ opacity: 1, x: 0, rotate: 1.5 }}
      exit={{ opacity: 0, x: 60, rotate: 6 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="paper pointer-events-auto absolute right-5 top-1/2 w-[min(24rem,calc(100vw-2.5rem))] -translate-y-1/2 rounded-[4px] p-6 pt-7 sm:right-10"
    >
      <Pin className="-top-4 left-10" />
      <Sticker tilt={8} className="absolute -right-4 -top-5 font-mono text-[0.95rem]" style={{ ['--sticker-bg' as string]: mod.color }}>
        {mod.index}
      </Sticker>
      <p className="eyebrow text-bone/78">Module {mod.index}</p>
      <h2 className="font-display mt-1 text-[1.9rem] leading-none font-bold tracking-[-0.02em] text-bone">{mod.label}</h2>

      {mod.id === 'hackathons' ? (
        <>
          <dl className="mt-5 grid grid-cols-3 gap-2">
            {[
              { v: achievementStats.firsts, l: 'First places' },
              { v: achievementStats.national, l: 'National titles' },
              { v: formatINR(achievementStats.prize), l: 'Prize money' },
            ].map((s) => (
              <div key={s.l} className="flex flex-col-reverse rounded-md bg-bone/[0.06] p-2.5">
                <dt className="mt-0.5 font-mono text-[0.56rem] tracking-[0.1em] text-bone/78 uppercase">{s.l}</dt>
                <dd className="font-display text-lg font-bold text-brass">{s.v}</dd>
              </div>
            ))}
          </dl>
          <p className="eyebrow mt-5 text-bone/78">Latest wins</p>
          <ul className="mt-2 space-y-1.5 text-[0.88rem]">
            {firsts.map((a) => (
              <li key={a.id} className="flex gap-2">
                <span aria-hidden className="mt-[0.55rem] size-1.5 shrink-0 rotate-45 bg-copper" />
                <span>
                  <span className="text-bone">{a.event}</span> <span className="text-bone/78">· {a.dateLabel}</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          {spec.cluster && <p className="mt-3 text-[0.92rem] leading-relaxed text-bone/85">{spec.cluster.summary}</p>}
          {spec.projects.length > 0 && (
            <>
              <p className="eyebrow mt-5 text-bone/78">{spec.projectsLabel}</p>
              <ul className="mt-2 space-y-1">
                {spec.projects.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => {
                        sceneStore.set({ explore: false })
                        openProject(p.id)
                      }}
                      className="group flex w-full items-center justify-between gap-3 border-b border-bone/10 py-1.5 text-left text-[0.92rem] font-medium text-bone hover:text-brass"
                    >
                      {p.name}
                      <ArrowRight className="size-3.5 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          {spec.cluster && (
            <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Skills">
              {spec.cluster.skills.slice(0, 7).map((s) => (
                <li
                  key={s.name}
                  className="rounded-md px-2 py-1 font-mono text-[0.64rem] text-bone"
                  style={{ background: `color-mix(in srgb, ${toneVar(mod.color)} 18%, transparent)` }}
                >
                  {s.name}
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => activateModule(i)}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-brass px-4 text-sm font-semibold text-void hover:brightness-110"
        >
          Open the section <ArrowRight className="size-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => sceneStore.set({ inspect: null })}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-bone/20 px-4 text-sm font-semibold text-bone hover:border-bone"
        >
          <Undo2 className="size-4" aria-hidden /> Orbit
        </button>
      </div>
    </motion.aside>
  )
}
