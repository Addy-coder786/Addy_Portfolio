import { lazy, useMemo, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import { achievementStats, achievements, formatINR, sortedAchievements } from '../../data/achievements'
import type { Achievement } from '../../data/types'
import { Tape } from '../../components/props/Props'
import { links } from '../../data/portfolioData'
import { gsap, useGSAP } from '../../lib/gsap'
import { revealFrom } from '../../lib/reveal'
import { useDeviceTier } from '../../hooks/useDeviceTier'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { SectionLabel } from '../../components/ui/SectionLabel'
import { Reveal } from '../../components/animations/Reveal'
import { Counter } from '../../components/ui/Counter'
import { SceneSlot } from '../../components/three/SceneSlot'
import { TONE } from '../../utils/tone'
import { cn } from '../../utils/cn'

const TrophyVault = lazy(() => import('../../scenes/AchievementVault/TrophyVault'))

const FILTERS = [
  { id: 'all', label: 'All results' },
  { id: 'first', label: 'First places' },
  { id: 'national', label: 'National' },
] as const
type Filter = (typeof FILTERS)[number]['id']

const badge = (a: Achievement) =>
  a.placement === 'first'
    ? 'bg-brass text-void'
    : a.placement === 'second' || a.placement === 'runner-up'
      ? 'bg-bone text-void'
      : 'border border-white/25 text-bone/95'

/** Headline wins first (from the resume), then every other first place and the featured podiums, newest first. */
const vaultItems = (() => {
  const head = achievements.filter((a) => a.headline && a.image)
  const rest = sortedAchievements.filter((a) => !a.headline && a.image && (a.placement === 'first' || a.vault))
  return [...head, ...rest]
})()

function VaultCard({ a, i }: { a: Achievement; i: number }) {
  return (
    <article className="group relative w-[78vw] shrink-0 snap-start overflow-hidden rounded-[28px] border border-white/10 bg-carbon sm:w-[24rem] lg:w-[26rem]">
      <div className="relative aspect-[4/3.3] overflow-hidden">
        <img
          src={a.image}
          alt={`Team Bit Flare at ${a.event}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.06]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-carbon via-carbon/10 to-transparent" />
        <span className={cn('absolute left-4 top-4 rounded-full px-2.5 py-1 font-mono text-[0.6rem] font-bold tracking-[0.12em] uppercase', badge(a))}>
          {a.position}
        </span>
        {a.national && (
          <span className="absolute right-4 top-4 rounded-full bg-copper px-2.5 py-1 font-mono text-[0.6rem] font-bold tracking-[0.12em] text-void uppercase">
            National
          </span>
        )}
        <Tape className="-top-2 left-1/2 -translate-x-1/2" style={{ rotate: `${i % 2 ? 3 : -4}deg` }} />
        <span aria-hidden className="font-display absolute bottom-2 right-4 text-7xl font-extrabold tracking-[-0.015em] text-white/10">
          {String(i + 1).padStart(2, '0')}
        </span>
      </div>
      <div className="p-5">
        <p className="font-mono text-[0.66rem] tracking-[0.12em] text-bone/78 uppercase">
          {a.dateLabel}
          {a.location && ` · ${a.location}`}
        </p>
        <h3 className="font-display mt-2 text-xl leading-tight font-semibold tracking-[-0.02em] text-bone">{a.event}</h3>
        <p className="mt-1 text-sm text-bone/85">{a.host}</p>
        {a.prize ? (
          <p className="font-display mt-4 text-2xl font-bold tracking-[-0.015em] text-brass">{formatINR(a.prize)}</p>
        ) : null}
      </div>
    </article>
  )
}

/**
 * One compact result: placement, event, host and date, and the prize where confirmed.
 * Tap or click (or Enter) opens the one-line detail, so nothing is hidden behind a hover.
 */
function LedgerRow({ a }: { a: Achievement }) {
  return (
    <li className="border-b border-white/8">
      <details className="group">
        <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto_auto] items-center gap-x-3 gap-y-1.5 py-3 [&::-webkit-details-marker]:hidden sm:grid-cols-[7rem_1fr_auto_auto]">
          <span
            className={cn(
              'col-span-3 justify-self-start rounded-full px-2.5 py-0.5 text-center font-mono text-[0.66rem] font-bold tracking-[0.08em] whitespace-nowrap uppercase sm:col-span-1 sm:w-full sm:px-2 sm:text-[0.58rem]',
              badge(a),
            )}
          >
            {a.position}
          </span>
          <span className="min-w-0">
            <span className="block text-[0.95rem] leading-snug font-medium text-bone">{a.event}</span>
            <span className="mt-0.5 block text-xs leading-snug text-bone/78">
              {a.host} · {a.dateLabel}
            </span>
          </span>
          {a.prize ? <span className="font-mono text-xs text-brass">{formatINR(a.prize)}</span> : <span />}
          <Plus
            aria-hidden
            className="size-4 text-bone/78 transition-transform duration-300 group-open:rotate-45 group-hover:text-bone"
          />
        </summary>
        <p className="pb-4 text-sm leading-relaxed text-bone/85 sm:pl-[8.5rem] sm:pr-8">{a.detail}</p>
      </details>
    </li>
  )
}

export function Achievements() {
  const section = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const tier = useDeviceTier()
  const reduced = useReducedMotion()
  const [filter, setFilter] = useState<Filter>('all')
  const list = useMemo(
    () => sortedAchievements.filter((a) => (filter === 'first' ? a.placement === 'first' : filter === 'national' ? a.national : true)),
    [filter],
  )
  const lakh = Math.floor((achievementStats.prize / 100000) * 10) / 10
  const trophies = achievements.filter((a) => a.headline).slice(0, 3)

  // Desktop: pin the vault and scroll its track sideways.
  useGSAP(
    () => {
      if (reduced) return
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px)', () => {
        const t = track.current
        if (!t) return
        const distance = () => Math.max(0, t.scrollWidth - window.innerWidth + 64)
        gsap.to(t, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: pin.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => gsap.set('[data-vault-progress]', { scaleX: self.progress }),
          },
        })
      })
      gsap.utils.toArray<HTMLElement>('[data-score]').forEach((row) => {
        revealFrom(row, { clipPath: 'inset(0 100% 0 0)', duration: 0.9 }, row)
      })
      return () => mm.revert()
    },
    { scope: section, dependencies: [reduced] },
  )

  const score = [
    { node: <Counter value={achievementStats.results} />, text: 'results', note: 'Podiums, finals and top 10s', color: TONE.bone },
    { node: <Counter value={achievementStats.firsts} />, text: 'first places', note: 'Including 2 national titles', color: TONE.brass },
    {
      node: <Counter value={lakh} decimals={1} prefix="₹" suffix="L" />,
      text: 'in prize money',
      note: `${formatINR(achievementStats.prize)} confirmed`,
      color: TONE.copper,
    },
  ]

  return (
    <section
      id="achievements"
      ref={section}
      data-theme="dark"
      data-nav="achievements"
      aria-labelledby="achievements-title"
      className="relative bg-carbon pt-28 text-bone sm:pt-36"
    >
      <div className="container-x relative">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <SectionLabel index="05" title="Achievements" chapter="The 2026 season" accent={TONE.brass} />
            <h2 id="achievements-title" className="sr-only">
              Achievements: {achievementStats.results} results and {achievementStats.firsts} first places in 2026 with Team Bit Flare
            </h2>
            <div aria-hidden className="mt-10 border-t border-white/10">
              {score.map((s) => (
                <div key={s.text} data-score className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 border-b border-white/10 py-4 sm:py-5">
                  <p className="display-xl flex items-baseline gap-4">
                    <span style={{ color: s.color }}>{s.node}</span>
                    <span className="text-[0.42em] tracking-[-0.015em] text-bone/95">{s.text}</span>
                  </p>
                  <p className="pb-2 font-mono text-[0.66rem] tracking-[0.14em] text-bone/78 uppercase">{s.note}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative hidden lg:col-span-4 lg:block">
            <SceneSlot
              className="absolute inset-0"
              enabled={tier === 'high'}
              fallback={<div className="h-full" />}
              render={(active) => (
                <TrophyVault active={active} reduced={reduced} metals={trophies.map((a) => (a.placement === 'first' ? 'gold' : 'silver'))} />
              )}
            />
          </div>
        </div>
        <Reveal>
          <p className="lede mt-10 max-w-2xl text-bone/85">
            One season with Team Bit Flare: college hackathons, pitch competitions and two national finals with MIT India, in Pune
            and New Delhi.
          </p>
        </Reveal>
      </div>

      {/* The vault: horizontal gallery */}
      <div ref={pin} className="relative mt-20 overflow-hidden py-10 lg:flex lg:h-svh lg:flex-col lg:justify-center lg:py-0">
        <div className="container-x mb-8 flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-bone/85">The vault</p>
            <p className="display-md mt-3">
              {vaultItems.length} wins on <span className="text-brass">camera.</span>
            </p>
          </div>
          <p className="hidden items-center gap-2 font-mono text-[0.66rem] tracking-[0.14em] text-bone/78 uppercase sm:flex">
            <span className="lg:hidden">Swipe</span>
            <span className="hidden lg:inline">Keep scrolling</span>
            <ArrowRight className="size-3.5" aria-hidden />
          </p>
        </div>
        <div
          ref={track}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-[clamp(1.25rem,4vw,3.5rem)] pb-4 [scrollbar-width:none] lg:snap-none lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          {vaultItems.map((a, i) => (
            <VaultCard key={a.id} a={a} i={i} />
          ))}
          <a
            href={links.bitflareWins}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="Visit"
            className="group flex w-[60vw] shrink-0 snap-start flex-col justify-between rounded-[28px] bg-brass p-6 text-void sm:w-[18rem]"
          >
            <span className="eyebrow">Full record</span>
            <span className="font-display text-3xl leading-none font-bold tracking-[-0.015em]">
              See every result on the team’s site
              <ArrowUpRight className="mt-3 size-8 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden />
            </span>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
        <div className="container-x mt-8 hidden lg:block">
          <div className="h-px w-full bg-white/10">
            <div data-vault-progress className="h-px origin-left scale-x-0 bg-brass" />
          </div>
        </div>
      </div>

      {/* Ledger */}
      <div className="container-x pb-24 pt-14 sm:pb-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-bone/85">Season ledger</p>
            <h3 className="font-display mt-2 text-3xl font-bold tracking-[-0.02em] sm:text-4xl">All {achievementStats.results} results.</h3>
          </div>
          <div role="group" aria-label="Filter results" className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  'min-h-11 rounded-full px-3.5 py-2 text-[0.8rem] font-semibold transition-colors',
                  filter === f.id ? 'bg-brass text-void' : 'bg-white/8 text-bone/90 hover:text-bone',
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <ul className="mt-6 grid border-t border-white/8 lg:grid-cols-2 lg:gap-x-10">
          {list.map((a) => (
            <LedgerRow key={a.id} a={a} />
          ))}
        </ul>
        <p className="mt-6 flex flex-wrap items-center gap-x-2 text-sm text-bone/78">
          Results as published by Team Bit Flare. Photos from the events.
          <a href={links.bitflareWins} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 text-bone/90 underline-offset-4 hover:text-brass hover:underline">
            See the team’s record <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
        </p>
      </div>
    </section>
  )
}
