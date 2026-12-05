import { lazy, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { bitflare } from '../../data/bitflare'
import { achievementStats } from '../../data/achievements'
import { projectById } from '../../data/projects'
import { links } from '../../data/portfolioData'
import { gsap, useGSAP } from '../../lib/gsap'
import { revealFrom } from '../../lib/reveal'
import { useDeviceTier } from '../../hooks/useDeviceTier'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { SectionLabel } from '../../components/ui/SectionLabel'
import { Reveal } from '../../components/animations/Reveal'
import { SceneSlot } from '../../components/three/SceneSlot'
import { Button } from '../../components/ui/Button'
import { Magnetic } from '../../components/fx/Magnetic'
import { openProject } from '../Projects/openProject'
import { TONE } from '../../utils/tone'
import { cn } from '../../utils/cn'

const BitFlareEmblem = lazy(() => import('../../scenes/BitFlareEmblem/BitFlareEmblem'))

function EmblemFallback() {
  return (
    <div className="grid h-full place-items-center">
      <img src={bitflare.logo} alt="" className="w-40 opacity-90 drop-shadow-[0_0_40px_rgba(255,230,0,0.45)]" />
    </div>
  )
}

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

const MEMBER_TONES = [TONE.brass, TONE.lilac, TONE.copper, TONE.sage, TONE.bone]

export function BitFlare() {
  const section = useRef<HTMLElement>(null)
  const tier = useDeviceTier()
  const reduced = useReducedMotion()
  const team = bitflare.featuredProjectIds.map((id) => projectById(id)).filter((p) => !!p)
  const showcase = team.slice(0, 2)
  const others = team.slice(2)

  // The motto words slide in from alternating sides as the section scrolls.
  useGSAP(
    () => {
      if (reduced) return
      gsap.utils.toArray<HTMLElement>('[data-motto]').forEach((el, i) => {
        gsap.fromTo(
          el,
          { xPercent: i % 2 ? 18 : -18 },
          {
            xPercent: 0,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 35%', scrub: true },
          },
        )
      })
      const team = section.current?.querySelector('[data-team]')
      if (team) revealFrom('[data-member]', { y: 36, autoAlpha: 0, rotate: 2, stagger: 0.06 }, team)
    },
    { scope: section, dependencies: [reduced] },
  )

  return (
    <section
      id="bitflare"
      ref={section}
      data-nav="bitflare"
      data-theme="light"
      aria-labelledby="bitflare-title"
      className="tone-invert relative overflow-hidden bg-bone py-28 text-void sm:py-36"
    >
      <div aria-hidden className="bg-dots-ink pointer-events-none absolute inset-0 opacity-40" />
      <div className="container-x relative">
        <SectionLabel index="06" title="Team Bit Flare" chapter="The collective" tone="light" accent={TONE.copper} />

        <div className="mt-10 flex items-center gap-4">
          <img src={bitflare.logo} alt="Team Bit Flare logo" width={56} height={56} className="size-14 rounded-xl bg-void object-contain p-1" />
          <h2 id="bitflare-title" className="font-mono text-sm font-bold tracking-[0.22em] uppercase">
            Team Bit Flare · Pune
          </h2>
        </div>
      </div>

      {/* Kinetic motto */}
      <div aria-label={bitflare.motto.join(' ')} role="img" className="relative mt-10 select-none">
        {bitflare.motto.map((m, i) => (
          <p
            key={m}
            data-motto
            aria-hidden
            className={cn(
              'font-display text-[clamp(3.2rem,10vw,9.5rem)] leading-[0.84] font-extrabold tracking-[-0.025em] whitespace-nowrap uppercase [font-variation-settings:"wdth"_78]',
              i === 0 && 'pl-[4vw] text-void',
              i === 1 && 'pl-[18vw] text-copper',
              i === 2 && 'pl-[8vw] text-void',
            )}
          >
            {m}
          </p>
        ))}
      </div>

      <div className="container-x relative">
        <div className="mt-16 grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <Reveal>
              <p className="display-sm max-w-xl text-void">{bitflare.headline}</p>
              <p className="lede mt-6 max-w-xl text-void/90">{bitflare.identity}</p>
              <p className="mt-6 max-w-xl text-void/90">{bitflare.goal}</p>
            </Reveal>
            <Reveal className="mt-8 flex flex-wrap gap-2">
              {bitflare.disciplines.map((d) => (
                <span key={d} className="rounded-full border border-void/25 px-3.5 py-1.5 text-sm font-medium">
                  {d}
                </span>
              ))}
            </Reveal>
          </div>
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-[32px] bg-void">
              <div aria-hidden className="bg-grid-dark absolute inset-0" />
              <SceneSlot
                className="relative mx-auto aspect-square w-full max-w-[32rem]"
                enabled={tier !== 'low'}
                keepAlive={tier === 'high'}
                fallback={<EmblemFallback />}
                render={(active) => <BitFlareEmblem active={active} reduced={reduced} tier={tier} />}
              />
              <dl className="relative grid grid-cols-3 border-t border-white/10 text-bone">
                {[
                  [String(bitflare.team.length), 'Builders'],
                  [String(achievementStats.firsts), 'First places'],
                  [String(achievementStats.results), 'Results, 2026'],
                ].map(([v, l], i) => (
                  <div key={l} className={cn('flex flex-col-reverse p-5', i > 0 && 'border-l border-white/10')}>
                    <dt className="mt-1 font-mono text-[0.6rem] tracking-[0.12em] text-bone/78 uppercase">{l}</dt>
                    <dd className="font-display text-3xl font-bold tracking-[-0.02em]" style={{ color: [TONE.bone, TONE.brass, TONE.copper][i] }}>
                      {v}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {/* Team */}
        <div className="mt-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <p className="display-md max-w-2xl">Five builders. One bench.</p>
            <p className="max-w-sm text-void/90">
              I founded the team in 2026 and lead it from problem statement to working prototype.
            </p>
          </div>
          <ul data-team className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {bitflare.team.map((m, i) => (
              <li
                key={m.name}
                data-member
                className={cn(
                  'group relative flex min-h-[15rem] flex-col justify-between overflow-hidden rounded-[24px] p-5 transition-transform duration-500 hover:-translate-y-1.5',
                  // The founder card keeps fixed colours: section tokens swap per mode inside .tone-invert.
                  m.founder ? 'bg-[#FFE600] text-[#0E1A33]' : 'bg-void text-bone',
                )}
              >
                <div className="flex items-start justify-between">
                  <span
                    aria-hidden
                    className="font-display grid size-12 place-items-center rounded-full text-base font-bold text-void transition-transform duration-500 group-hover:scale-110"
                    style={m.founder ? { background: '#0E1A33', color: '#FFFFFF' } : { background: MEMBER_TONES[i % MEMBER_TONES.length] }}
                  >
                    {initials(m.name)}
                  </span>
                  <span className={cn('font-mono text-[0.62rem] tracking-[0.12em]', m.founder ? 'text-[#0E1A33]/80' : 'text-bone/78')}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <div>
                  {m.founder && <p className="eyebrow mb-2 font-bold">Founder</p>}
                  <p className="font-display text-xl leading-tight font-semibold tracking-[-0.02em]">{m.name}</p>
                  <p className={cn('mt-1.5 text-sm leading-snug', m.founder ? 'text-[#0E1A33]/90' : 'text-bone/85')}>{m.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Team projects */}
        <div className="mt-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <p className="display-md">Built together.</p>
            <Magnetic>
              <Button href={links.bitflare} external variant="ghost-light">
                Visit bitflareclub.pages.dev
              </Button>
            </Magnetic>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {showcase.map((p) => (
              <Reveal key={p.id}>
                <button
                  type="button"
                  onClick={() => openProject(p.id)}
                  data-cursor="Open"
                  className="group grid w-full overflow-hidden rounded-[28px] bg-void text-left text-bone sm:grid-cols-[1fr_1.1fr]"
                >
                  <div className="overflow-hidden bg-graphite">
                    <img
                      src={p.images[0]?.src}
                      alt=""
                      loading="lazy"
                      className="aspect-[4/3] h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="flex flex-col p-6">
                    <p className="eyebrow text-bone/78">{p.category}</p>
                    <p className="display-sm mt-3">{p.name}</p>
                    <p className="mt-2 text-sm leading-relaxed text-bone/85">{p.summary}</p>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 font-mono text-[0.66rem] font-bold tracking-[0.14em] text-brass uppercase">
                      Case study <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                    </span>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 flex flex-wrap items-center gap-2 text-sm text-void/90">
            Also from the team:
            {others.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => openProject(p.id)}
                className="inline-flex min-h-8 items-center rounded-full border border-void/25 px-3 py-1 font-semibold text-void transition-colors hover:bg-void hover:text-bone pointer-coarse:min-h-11 pointer-coarse:px-4"
              >
                {p.name}
              </button>
            ))}
          </p>
        </div>
      </div>
    </section>
  )
}
