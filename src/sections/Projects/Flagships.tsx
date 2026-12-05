import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Award, Cpu, Radio, Server, Smartphone, Type } from 'lucide-react'
import type { Project } from '../../data/types'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useInView } from '../../hooks/useInView'
import { ProjectLinks, StackChips, StatusPill } from './ProjectBits'
import { openProject } from './openProject'
import { alpha, TONE } from '../../utils/tone'
import { Tape } from '../../components/props/Props'
import { cn } from '../../utils/cn'

/* ------------------------------------------------------------------ visuals */

function FloodNetVisual({ project, accent }: { project: Project; accent: string }) {
  return (
    <button
      type="button"
      onClick={() => openProject(project.id)}
      data-cursor="Open"
      aria-label={`Open ${project.name} case study`}
      className="group relative block w-full text-left"
    >
      <Tape className="-left-5 top-3 -rotate-[35deg]" />
      <Tape className="-right-5 top-3 rotate-[35deg]" />
      <div className="overflow-hidden rounded-[22px] border border-white/10 bg-void p-1.5 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
        <div className="flex items-center gap-1.5 px-3 py-2">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="ml-3 truncate font-mono text-[0.62rem] text-bone/78">code-craft-floodnet.vercel.app</span>
        </div>
        <div className="relative overflow-hidden rounded-[16px]">
          <img
            src={project.images[0].src}
            alt={project.images[0].alt}
            loading="lazy"
            decoding="async"
            className="aspect-[16/10] w-full object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]"
          />
          {/* Rising water line */}
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-1/3 translate-y-full transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:translate-y-0"
            style={{ background: `linear-gradient(to top, ${alpha(accent, 0.55)}, transparent)` }}
          />
        </div>
      </div>
      <dl className="absolute -bottom-6 left-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 shadow-2xl sm:-left-6">
        {project.metrics?.map((m) => (
          <div key={m.label} className="flex flex-col-reverse bg-carbon/95 px-4 py-3 backdrop-blur">
            <dt className="max-w-[9rem] text-[0.66rem] leading-tight text-bone/85">{m.label}</dt>
            <dd className="font-display text-xl font-bold tracking-[-0.015em]" style={{ color: accent }}>
              {m.value}
            </dd>
          </div>
        ))}
      </dl>
    </button>
  )
}

const PIPELINE = [
  { icon: Smartphone, title: 'Browser', body: 'MediaPipe hand landmarks' },
  { icon: Radio, title: 'WebSocket', body: 'Landmarks only, no video' },
  { icon: Server, title: 'FastAPI', body: 'Segments continuous signing' },
  { icon: Cpu, title: 'BiLSTM', body: 'PyTorch, 339 signs' },
  { icon: Type, title: 'Output', body: 'Text and a 3D signing avatar' },
]

function MudraVisual({ project, accent }: { project: Project; accent: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, rootMargin: '-20% 0px' })
  const [best, first, unseen, fewshot] = project.metrics ?? []
  const [step, setStep] = useState(0)
  const reduced = useReducedMotion()

  // A packet travels through the pipeline, stage by stage.
  useEffect(() => {
    if (reduced || !seen) return
    const id = window.setInterval(() => setStep((s) => (s + 1) % PIPELINE.length), 900)
    return () => window.clearInterval(id)
  }, [seen, reduced])
  const shot = project.images[0]

  return (
    <div className="space-y-3">
      {shot && (
        <button
          type="button"
          onClick={() => openProject(project.id)}
          data-cursor="Open"
          aria-label={`Open ${project.name} case study`}
          className="group block w-full overflow-hidden rounded-[22px] border border-white/10 bg-void p-1.5 text-left"
        >
          <div className="flex items-center gap-1.5 px-3 py-2">
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="ml-3 truncate font-mono text-[0.62rem] text-bone/78">MUDRA · home screen</span>
          </div>
          <div className="overflow-hidden rounded-[16px]">
            <img
              src={shot.src}
              alt={shot.alt}
              loading="lazy"
              decoding="async"
              width={1627}
              height={861}
              className="aspect-[1627/861] w-full object-cover object-top transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
            />
          </div>
        </button>
      )}
      <div ref={ref} className="rounded-[22px] border border-white/10 bg-void p-5 sm:p-7">
        <p className="eyebrow text-bone/78">Word accuracy · held-out test streams</p>
        <div className="mt-6 space-y-5">
          {[first, best].filter(Boolean).map((m, i) => (
            <div key={m.label}>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[0.66rem] tracking-[0.12em] text-bone/85 uppercase">
                  {i === 0 ? 'First model' : 'Latest model'}
                </span>
                <span
                  className={cn('font-display font-bold tracking-[-0.02em]', i === 1 ? 'text-4xl' : 'text-xl text-bone/85')}
                  style={i === 1 ? { color: accent } : undefined}
                >
                  {m.value}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/8">
                <div
                  className="h-full rounded-full transition-[width] duration-[1.6s] ease-[var(--ease-out-expo)]"
                  style={{
                    width: seen || reduced ? m.value : '0%',
                    background: i === 1 ? `linear-gradient(90deg, ${TONE.steel}, ${accent})` : alpha(TONE.bone, 0.3),
                    transitionDelay: `${i * 250}ms`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/10">
          {[unseen, fewshot].filter(Boolean).map((m) => (
            <div key={m.label} className="flex flex-col-reverse bg-carbon p-4">
              <dt className="mt-1 text-[0.7rem] leading-tight text-bone/85">{m.label}</dt>
              <dd className="font-display text-2xl font-bold tracking-[-0.015em] text-bone">{m.value}</dd>
            </div>
          ))}
        </dl>
        <ol className="mt-6 grid grid-cols-3 gap-1.5 sm:grid-cols-5" aria-label="MUDRA pipeline">
          {PIPELINE.map(({ icon: Icon, title, body }, i) => {
            const on = step === i
            return (
              <li
                key={title}
                className="relative rounded-lg border p-2 transition-colors duration-300 sm:p-3"
                style={{ borderColor: on ? accent : alpha(TONE.bone, 0.1), background: on ? alpha(accent, 0.12) : 'transparent' }}
              >
                <Icon className="size-4" style={{ color: on ? accent : alpha(TONE.bone, 0.6) }} aria-hidden />
                <p className="mt-2 text-[0.7rem] font-semibold sm:text-sm">{title}</p>
                <p className="mt-0.5 hidden text-[0.66rem] leading-snug text-bone/78 sm:block">{body}</p>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

function QueueVisual({ project, accent }: { project: Project; accent: string }) {
  const reduced = useReducedMotion()
  const [winner, setWinner] = useState(6)
  useEffect(() => {
    if (reduced) return
    const id = window.setInterval(() => setWinner(Math.floor(Math.random() * 20)), 1800)
    return () => window.clearInterval(id)
  }, [reduced])
  const shot = project.images[0]

  return (
    <div className="space-y-3">
      {shot && (
        <button
          type="button"
          onClick={() => openProject(project.id)}
          data-cursor="Open"
          aria-label={`Open ${project.name} case study (${project.images.length} screenshots)`}
          className="group block w-full overflow-hidden rounded-[22px] border border-white/10 bg-void p-1.5 text-left"
        >
          <div className="flex items-center gap-1.5 px-3 py-2">
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="ml-3 truncate font-mono text-[0.62rem] text-bone/78">queueless-x58z.onrender.com</span>
            <span className="ml-auto shrink-0 font-mono text-[0.6rem] tracking-[0.12em] text-bone/78 uppercase">
              {project.images.length} screens
            </span>
          </div>
          <div className="overflow-hidden rounded-[16px]">
            <img
              src={shot.src}
              alt={shot.alt}
              loading="lazy"
              decoding="async"
              className="aspect-[16/9] w-full object-cover object-top transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
            />
          </div>
        </button>
      )}
      <div className="grid items-center gap-5 rounded-[22px] border border-white/10 bg-void p-5 sm:grid-cols-[1fr_12rem] sm:p-6">
        <div>
          <p className="eyebrow text-bone/78">The race condition, solved</p>
          <p className="mt-2 text-sm leading-relaxed text-bone/85">
            20 counters press “Call Next” at once. One atomic{' '}
            <code className="rounded bg-white/8 px-1.5 py-0.5 font-mono text-[0.8em] text-bone">findOneAndUpdate</code> plus a
            partial unique index means exactly one gets the visitor, verified by a 20-request concurrency test.
          </p>
        </div>
        <div className="grid grid-cols-10 gap-1" aria-hidden>
          {Array.from({ length: 20 }, (_, i) => (
            <span
              key={i}
              className="aspect-square rounded-[4px] transition-[background-color,transform] duration-300"
              style={{
                background: i === winner ? accent : alpha(TONE.bone, 0.08),
                transform: i === winner ? 'scale(1.15)' : 'none',
                boxShadow: i === winner ? `0 0 16px ${alpha(accent, 0.6)}` : 'none',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ card */

function FlagshipCard({
  project,
  index,
  total,
  accent,
  visual,
}: {
  project: Project
  index: number
  total: number
  accent: string
  visual: ReactNode
}) {
  return (
    <article
      data-card
      aria-labelledby={`p-${project.id}`}
      className="relative overflow-hidden rounded-[32px] border border-white/10 bg-carbon lg:sticky lg:top-[var(--stick)] lg:min-h-[calc(100svh-8rem)]"
      style={{ ['--stick' as string]: `calc(6rem + ${index * 1.1}rem)` }}
    >
      {/* Colour wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 -top-40 size-[36rem] rounded-full blur-[130px]"
        style={{ background: alpha(accent, 0.09) }}
      />
      <div aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: accent }} />
      <div data-card-inner className="relative grid h-full gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-14 lg:p-14">
        <div className="lg:col-span-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs tracking-[0.14em]" style={{ color: accent }}>
              {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <StatusPill project={project} />
          </div>
          <p className="eyebrow mt-6 text-bone/78">{project.category}</p>
          <h3 id={`p-${project.id}`} className="display-lg mt-3 text-bone">
            {project.name}
          </h3>
          <p className="font-display mt-4 text-xl leading-snug font-medium tracking-[-0.02em] sm:text-2xl" style={{ color: accent }}>
            {project.tagline}
          </p>
          <p className="mt-5 max-w-lg leading-relaxed text-bone/85">{project.summary}</p>
          {project.award && (
            <p className="mt-5 flex items-start gap-2.5 text-sm font-medium text-bone">
              <Award className="mt-0.5 size-4 shrink-0" style={{ color: accent }} aria-hidden /> {project.award}
            </p>
          )}
          <div className="mt-6">
            <StackChips stack={project.stack} limit={7} />
          </div>
          <div className="mt-8">
            <ProjectLinks project={project} accent={accent} />
          </div>
        </div>
        <div className="pb-6 lg:col-span-7 lg:pb-0">{visual}</div>
      </div>
    </article>
  )
}

/**
 * The three flagship projects as a deck of sticky cards. On desktop each card
 * pins near the top, and the one beneath shrinks and dims as the next slides over it.
 */
export function FlagshipStack({ floodnet, mudra, queueless }: { floodnet?: Project; mudra?: Project; queueless?: Project }) {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      if (reduced) return
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px)', () => {
        const cards = gsap.utils.toArray<HTMLElement>('[data-card]', root.current)
        cards.forEach((card, i) => {
          const next = cards[i + 1]
          if (!next) return
          gsap.to(card.querySelector('[data-card-inner]'), {
            scale: 0.9,
            opacity: 0.25,
            ease: 'none',
            transformOrigin: '50% 0%',
            scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 20%', scrub: true },
          })
        })
        ScrollTrigger.refresh()
      })
      return () => mm.revert()
    },
    { scope: root, dependencies: [reduced] },
  )

  type Item = { p: Project; accent: string; visual: ReactNode }
  const items = ([
    floodnet && { p: floodnet, accent: TONE.steel, visual: <FloodNetVisual project={floodnet} accent={TONE.steel} /> },
    mudra && { p: mudra, accent: TONE.lilac, visual: <MudraVisual project={mudra} accent={TONE.lilac} /> },
    queueless && { p: queueless, accent: TONE.brass, visual: <QueueVisual project={queueless} accent={TONE.brass} /> },
  ] as (Item | undefined)[]).filter((x): x is Item => !!x)

  return (
    <div ref={root} className="space-y-6 lg:space-y-[12vh]">
      {items.map((it, i) => (
        <FlagshipCard key={it.p.id} project={it.p} index={i} total={items.length} accent={it.accent} visual={it.visual} />
      ))}
    </div>
  )
}
