import { useRef } from 'react'
import { Briefcase, Flag, GraduationCap, Trophy } from 'lucide-react'
import { timeline } from '../../data/portfolioData'
import type { TimelineItem } from '../../data/types'
import { gsap, useGSAP } from '../../lib/gsap'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { RevealHeading } from '../../components/animations/RevealHeading'
import { SectionLabel } from '../../components/ui/SectionLabel'
import { TONE } from '../../utils/tone'

const KIND: Record<TimelineItem['kind'], { icon: typeof Flag; label: string; color: string }> = {
  work: { icon: Briefcase, label: 'Work', color: TONE.lilac },
  leadership: { icon: Flag, label: 'Leadership', color: TONE.brass },
  milestone: { icon: Trophy, label: 'Milestone', color: TONE.copper },
  education: { icon: GraduationCap, label: 'Education', color: TONE.steel },
}

export function Experience() {
  const section = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      if (reduced) return
      gsap.fromTo(
        '[data-rail]',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: '[data-timeline]', start: 'top 65%', end: 'bottom 65%', scrub: true },
        },
      )
      gsap.utils.toArray<HTMLElement>('[data-entry]').forEach((el) => {
        gsap.from(el.querySelectorAll('[data-in]'), {
          autoAlpha: 0,
          y: 30,
          duration: 1,
          ease: 'expo.out',
          stagger: 0.06,
          scrollTrigger: { trigger: el, start: 'top 82%', once: true },
        })
        gsap.to(el, {
          scrollTrigger: {
            trigger: el,
            start: 'top 65%',
            end: 'bottom 65%',
            toggleClass: { targets: el, className: 'is-active' },
          },
        })
      })
    },
    { scope: section, dependencies: [reduced] },
  )

  return (
    <section
      id="experience"
      ref={section}
      data-theme="dark"
      data-nav="experience"
      aria-labelledby="experience-title"
      className="relative overflow-hidden bg-carbon py-28 text-bone sm:py-36"
    >
      <div aria-hidden className="pointer-events-none absolute -right-40 top-20 size-[40rem] rounded-full bg-lilac/[0.06] blur-[140px]" />
      <div className="container-x relative grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <SectionLabel index="02" title="Experience" chapter="Work, leadership, education" accent={TONE.lilac} />
            <RevealHeading id="experience-title" className="display-lg mt-8" lines={['THE BUILD', 'LOG.']} highlight={{ line: 1, className: 'bg-lilac text-void', tilt: -2.5 }} />
            <p className="mt-6 max-w-sm leading-relaxed text-bone/85">
              An internship, two leadership roles and two national titles, alongside a full-time degree.
            </p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {Object.values(KIND).map((k) => (
                <li key={k.label} className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 font-mono text-[0.62rem] tracking-[0.14em] text-bone/90 uppercase">
                  <span aria-hidden className="size-1.5 rounded-full" style={{ background: k.color }} />
                  {k.label}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <ol data-timeline className="relative lg:col-span-7">
          <span aria-hidden className="absolute bottom-3 left-[1.2rem] top-3 w-px bg-white/10" />
          <span
            aria-hidden
            data-rail
            className="absolute bottom-3 left-[1.2rem] top-3 w-px origin-top bg-gradient-to-b from-steel via-brass to-copper"
          />
          {timeline.map((item) => {
            const k = KIND[item.kind]
            const Icon = k.icon
            return (
              <li
                key={item.id}
                data-entry
                className="group relative pb-14 pl-16 last:pb-0"
                style={{ ['--k' as string]: k.color }}
              >
                <span
                  data-node
                  className="absolute left-0 top-0 grid size-[2.4rem] place-items-center rounded-full border border-white/15 bg-carbon text-bone/90 transition-[transform,background-color,color] duration-500 group-[.is-active]:scale-110 group-[.is-active]:border-transparent group-[.is-active]:bg-[var(--k)] group-[.is-active]:text-void"
                >
                  <Icon className="size-4" aria-hidden />
                </span>
                <div data-in className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1.5">
                  <p className="font-mono text-xs tracking-[0.12em] uppercase" style={{ color: k.color }}>
                    {item.period}
                  </p>
                  <span aria-hidden className="h-px w-6 bg-white/20" />
                  <p className="eyebrow text-bone/78">{k.label}</p>
                </div>
                <h3 data-in data-title className="display-sm mt-3 text-bone/90 transition-colors duration-500 group-[.is-active]:text-bone">
                  {item.title}
                </h3>
                <p data-in className="mt-1.5 text-bone/85">
                  {item.org}
                </p>
                <ul data-in className="mt-5 space-y-2.5 text-[0.98rem] leading-relaxed text-bone/90">
                  {item.points.map((p) => (
                    <li key={p} className="flex gap-3">
                      <span aria-hidden className="mt-[0.62rem] size-1 shrink-0 rotate-45" style={{ background: k.color }} />
                      {p}
                    </li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
