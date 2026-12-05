import { lazy, useRef, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { skillClusters } from '../../data/skills'
import { clusterLabelEls, sceneStore, useSceneStore } from '../../scenes/shared/store'
import { useDeviceTier } from '../../hooks/useDeviceTier'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { SectionLabel } from '../../components/ui/SectionLabel'
import { RevealHeading } from '../../components/animations/RevealHeading'
import { Reveal } from '../../components/animations/Reveal'
import { SceneSlot } from '../../components/three/SceneSlot'
import { trackSpotlight } from '../../components/fx/spotlight'
import { ConstellationFallback } from './ConstellationFallback'
import { alpha, TONE, toneVar } from '../../utils/tone'
import { cn } from '../../utils/cn'
import { Pin } from '../../components/props/Props'

const SkillConstellation = lazy(() => import('../../scenes/SkillConstellation/SkillConstellation'))

export function Skills() {
  const tier = useDeviceTier()
  const reduced = useReducedMotion()
  const activeId = useSceneStore((s) => s.activeCluster)
  const active = skillClusters.find((c) => c.id === activeId) ?? skillClusters[0]
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const total = skillClusters.reduce((n, c) => n + c.skills.length, 0)

  const onTabKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!dir) return
    e.preventDefault()
    const next = (i + dir + skillClusters.length) % skillClusters.length
    sceneStore.set({ activeCluster: skillClusters[next].id })
    tabs.current[next]?.focus()
  }

  return (
    <section
      id="skills"
      data-theme="dark"
      data-nav="skills"
      aria-labelledby="skills-title"
      className="relative overflow-hidden bg-void py-28 text-bone sm:py-36"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute left-[10%] top-1/3 size-[42rem] rounded-full blur-[160px] transition-colors duration-1000"
        style={{ background: alpha(toneVar(active.color), 0.07) }}
      />
      <div className="container-x relative">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionLabel index="03" title="Skills" chapter="The constellation" accent={TONE.sage} />
            <RevealHeading
              id="skills-title"
              className="display-lg mt-8"
              lines={['TOOLS I’VE', 'SHIPPED WITH.']}
              highlight={{ line: 1, className: 'bg-sage text-void', tilt: -1.6 }}
            />
          </div>
          <Reveal className="lg:col-span-4">
            <p className="lede max-w-md text-bone/85">
              {total} skills in {skillClusters.length} clusters. No percentage bars: each one points to the project, result or
              course where I used it.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-5 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div
              className="stage-dark relative aspect-square overflow-hidden rounded-[32px] border border-white/10 bg-carbon sm:aspect-[4/3.4]"
            >
              <div aria-hidden className="bg-dots-dark absolute inset-0 opacity-50" />
              <SceneSlot
                className="absolute inset-0"
                enabled={tier === 'high'}
                fallback={<ConstellationFallback />}
                render={(visible) => <SkillConstellation active={visible} reduced={reduced} />}
              />
              {tier === 'high' && (
                <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
                  {skillClusters.map((c, i) => {
                    const on = c.id === active.id
                    return (
                      <div
                        key={c.id}
                        ref={(el) => {
                          clusterLabelEls[i] = el
                        }}
                        className="absolute left-0 top-0 size-0 will-change-transform"
                        style={{ opacity: 0 }}
                      >
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={() => sceneStore.set({ activeCluster: c.id })}
                          className={cn(
                            'pointer-events-auto absolute bottom-7 left-0 -translate-x-1/2 whitespace-nowrap rounded-full border px-3 py-1 font-mono text-[0.6rem] tracking-[0.14em] uppercase backdrop-blur transition-colors duration-300',
                            on ? 'border-transparent font-bold text-void' : 'border-white/12 bg-void/70 text-bone/90 hover:text-bone',
                          )}
                          style={on ? { background: toneVar(c.color) } : undefined}
                        >
                          {c.short} · {c.skills.length}
                        </button>
                        <ul
                          className={cn(
                            'absolute left-0 top-7 flex w-[15rem] -translate-x-1/2 flex-wrap justify-center gap-1 transition-[opacity,transform] duration-500',
                            on ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-0',
                          )}
                        >
                          {c.skills.slice(0, 6).map((sk) => (
                            <li key={sk.name} className="rounded-md border border-white/10 bg-void/85 px-1.5 py-0.5 text-[0.62rem] font-medium whitespace-nowrap text-bone">
                              {sk.name}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )
                  })}
                </div>
              )}
              <p className="eyebrow pointer-events-none absolute bottom-5 left-6 text-bone/78">
                {tier === 'high' ? 'Click a cluster to inspect' : 'Tap a cluster to inspect'}
              </p>
              <p className="pointer-events-none absolute right-6 top-5 font-mono text-[0.62rem] tracking-[0.14em] text-bone/78 uppercase">
                {String(skillClusters.indexOf(active) + 1).padStart(2, '0')} / {String(skillClusters.length).padStart(2, '0')}
              </p>
            </div>
          </Reveal>

          <Reveal className="relative lg:col-span-5">
            <Pin className="-top-4 left-1/2 -translate-x-1/2" />
            <div
              onPointerMove={trackSpotlight}
              className="spotlight paper relative flex h-full flex-col overflow-hidden rounded-[6px] p-6 sm:p-8"
            >
              <div role="tablist" aria-label="Skill clusters" className="relative z-10 -mx-1 flex flex-wrap gap-1.5">
                {skillClusters.map((c, i) => {
                  const selected = c.id === active.id
                  return (
                    <button
                      key={c.id}
                      ref={(el) => {
                        tabs.current[i] = el
                      }}
                      role="tab"
                      id={`tab-${c.id}`}
                      aria-selected={selected}
                      aria-controls="skill-panel"
                      tabIndex={selected ? 0 : -1}
                      onClick={() => sceneStore.set({ activeCluster: c.id })}
                      onKeyDown={(e) => onTabKey(e, i)}
                      className={cn(
                        'relative min-h-11 rounded-full px-3.5 py-2 text-[0.8rem] font-semibold transition-colors',
                        selected ? 'text-void' : 'text-bone/85 hover:text-bone',
                      )}
                    >
                      {selected && (
                        <motion.span
                          layoutId="skill-tab"
                          transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                          className="absolute inset-0 rounded-full"
                          style={{ background: toneVar(c.color) }}
                        />
                      )}
                      <span className="relative">{c.short}</span>
                    </button>
                  )
                })}
              </div>

              <div id="skill-panel" role="tabpanel" aria-labelledby={`tab-${active.id}`} className="relative z-10 mt-8 flex-1">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <h3 className="display-sm" style={{ color: toneVar(active.color) }}>
                      {active.name}
                    </h3>
                    <p className="mt-2 text-bone/85">{active.summary}</p>
                    <ul className="mt-6 border-t border-white/10">
                      {active.skills.map((s, i) => (
                        <motion.li
                          key={s.name}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.04 * i, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                          className="group flex items-baseline justify-between gap-4 border-b border-white/10 py-3"
                        >
                          <span className="flex items-center gap-2.5 font-medium text-bone/95">
                            <span aria-hidden className="size-1 rotate-45 transition-transform duration-300 group-hover:scale-[2.2]" style={{ background: toneVar(active.color) }} />
                            {s.name}
                          </span>
                          {s.evidence && (
                            <span className="text-right font-mono text-[0.66rem] tracking-[0.04em] text-bone/78 transition-colors group-hover:text-bone/95">
                              {s.evidence}
                            </span>
                          )}
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
