import { useRef } from 'react'
import { Download, MapPin } from 'lucide-react'
import { about, education, profile } from '../../data/portfolioData'
import { gsap, useGSAP } from '../../lib/gsap'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { SectionLabel } from '../../components/ui/SectionLabel'
import { Reveal } from '../../components/animations/Reveal'
import { ScrubText } from '../../components/fx/ScrubText'
import { TiltCard } from '../../components/ui/TiltCard'
import { Button } from '../../components/ui/Button'
import { TONE } from '../../utils/tone'
import { Pin, Tape } from '../../components/props/Props'

/** Circular label that slowly spins around the portrait's corner. */
function SpinBadge() {
  const text = 'FOUNDER · TEAM BIT FLARE · PUNE · 2026 · '
  return (
    <div aria-hidden className="absolute -right-5 -top-5 z-20 size-28 sm:-right-8 sm:-top-8 sm:size-32">
      <svg viewBox="0 0 100 100" className="spin-slow size-full">
        <defs>
          <path id="badge-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <circle cx="50" cy="50" r="49" fill="#FFE600" />
        <text fontFamily="JetBrains Mono, monospace" fontSize="7.6" fontWeight="700" fill="#24509C">
          <textPath href="#badge-circle" textLength="236" lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <svg viewBox="0 0 24 24" className="absolute left-1/2 top-1/2 size-8 -translate-x-1/2 -translate-y-1/2">
        <path d="M13.4 2 5 13.6h5.6L9.4 22 18 10.4h-5.6z" fill="#24509C" />
      </svg>
    </div>
  )
}

function Portrait() {
  const wrap = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  useGSAP(
    () => {
      if (reduced) return
      gsap.fromTo(
        '[data-portrait]',
        { yPercent: 8, scale: 1.06 },
        { yPercent: -4, scale: 1, ease: 'none', scrollTrigger: { trigger: wrap.current, start: 'top bottom', end: 'bottom top', scrub: true } },
      )
      gsap.fromTo(
        '[data-ghost]',
        { xPercent: -6 },
        { xPercent: 6, ease: 'none', scrollTrigger: { trigger: wrap.current, start: 'top bottom', end: 'bottom top', scrub: true } },
      )
    },
    { scope: wrap, dependencies: [reduced] },
  )

  return (
    <div ref={wrap} className="relative">
      <Tape className="-left-7 top-8 z-30 -rotate-[38deg]" />
      <Tape className="-right-6 bottom-16 z-30 -rotate-[32deg]" />
      <SpinBadge />
      <TiltCard className="rounded-[32px]" max={5}>
        <figure className="relative overflow-hidden rounded-[32px] bg-copper">
          <div className="relative aspect-[4/5] overflow-hidden">
            {/* Duotone backdrop */}
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_85%_at_70%_8%,#FFE600_0%,#1F5BEB_52%,#0E1A33_100%)]" />
            <div aria-hidden className="bg-dots-dark absolute inset-0 opacity-60" />
            <p
              data-ghost
              aria-hidden
              className="font-display absolute -left-4 top-6 text-[9rem] leading-none font-extrabold tracking-[-0.015em] whitespace-nowrap text-white/10 sm:text-[11rem]"
            >
              ADNAN
            </p>
            <img
              data-portrait
              src={profile.photo}
              alt={`Portrait of ${profile.name}`}
              width={426}
              height={585}
              loading="lazy"
              decoding="async"
              className="absolute bottom-0 left-1/2 h-[94%] w-auto max-w-none -translate-x-1/2 object-contain object-bottom drop-shadow-[0_30px_40px_rgba(10,20,45,0.45)]"
            />
            {/* Fixed dark fade + white caption: the photo is the same in both colour modes. */}
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#0E1A33]/85 via-[#0E1A33]/40 to-transparent" />
            <figcaption className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
              <span>
                <span className="font-display block text-3xl font-bold tracking-[-0.02em] text-[#F7F6F2]">{profile.name}</span>
                <span className="mt-0.5 block font-mono text-[0.66rem] tracking-[0.14em] text-[#F7F6F2]/90 uppercase">
                  {profile.role}
                </span>
              </span>
              <span className="rounded-full bg-[#0E1A33]/70 px-3 py-1.5 font-mono text-[0.62rem] tracking-[0.14em] text-[#FFE600] uppercase backdrop-blur">
                ID · AS-01
              </span>
            </figcaption>
          </div>
        </figure>
      </TiltCard>
    </div>
  )
}

export function About() {
  const facts: { k: string; v: string; tone: string }[] = [
    { k: 'Based in', v: profile.locationShort, tone: TONE.bone },
    { k: 'Studying', v: 'B.E. Computer Eng.', tone: TONE.steel },
    { k: 'Year', v: education.stage, tone: TONE.lilac },
    { k: 'CGPA', v: education.cgpa, tone: TONE.brass },
    { k: 'Graduating', v: education.graduation.replace('Expected ', ''), tone: TONE.sage },
    { k: 'Leads', v: 'Bit Flare · ACES', tone: TONE.copper },
  ]

  return (
    <section
      id="about"
      data-theme="dark"
      data-nav="about"
      aria-labelledby="about-title"
      className="relative bg-void pb-24 pt-32 text-bone sm:pb-32 sm:pt-40"
    >
      <div aria-hidden className="bg-grid-dark noise-mask pointer-events-none absolute inset-0 opacity-60" />
      <div className="container-x relative">
        <SectionLabel index="01" title="About" chapter="The engineer" accent={TONE.brass} />
        <h2 id="about-title" className="sr-only">
          About Adnan Shaikh
        </h2>

        <ScrubText
          className="display-md mt-10 max-w-[68rem] !font-semibold !leading-[1.06]"
          segments={about.statement.map((s) => ({
            text: s.text,
            color: 'tone' in s ? TONE[s.tone] : undefined,
          }))}
        />

        <div className="mt-20 grid gap-16 lg:mt-28 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-[27rem] lg:sticky lg:top-28">
              <Portrait />
            </div>
          </div>

          <div className="lg:col-span-7 lg:pt-6">
            <Reveal stagger={0.08} className="max-w-[38rem] space-y-6 text-[1.08rem] leading-relaxed text-bone/90">
              {about.paragraphs.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </Reveal>

            <Reveal stagger={0.05} className="mt-14 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3">
              {facts.map((f, i) => (
                <div
                  key={f.k}
                  className="paper group relative rounded-[3px] p-5 pt-7 transition-[rotate,translate] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:!rotate-0"
                  style={{ rotate: `${[-2.2, 1.6, -1, 2, -1.6, 1.2][i % 6]}deg` }}
                >
                  <Pin className="-top-4 left-1/2 -translate-x-1/2" color={['#1F5BEB', '#BF2A20', '#1F5BEB', '#FFD400', '#1F5BEB', '#BF2A20'][i % 6]} />
                  <p className="eyebrow text-bone/78">{f.k}</p>
                  <p className="font-display mt-3 text-xl font-semibold tracking-[-0.02em]" style={{ color: f.tone }}>
                    {f.v}
                  </p>
                </div>
              ))}
            </Reveal>

            <Reveal className="mt-12">
              <p className="eyebrow text-bone/78">Coursework</p>
              <p className="mt-3 text-bone/95">{education.coursework.join(' · ')}</p>
            </Reveal>

            <Reveal className="mt-10">
              <p className="eyebrow text-bone/78">Drawn to</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {about.interests.map((i) => (
                  <li
                    key={i.label}
                    className="flex items-center gap-2 rounded-full border border-white/12 bg-carbon px-4 py-2 text-sm font-medium text-bone/95 transition-[transform,border-color] duration-300 hover:-translate-y-0.5"
                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = TONE[i.tone])}
                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = '')}
                  >
                    <span aria-hidden className="size-1.5 rounded-full" style={{ background: TONE[i.tone] }} />
                    {i.label}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal className="mt-12 flex flex-wrap items-center gap-5">
              <p className="flex items-center gap-2 text-sm text-bone/85">
                <MapPin className="size-4 text-brass" aria-hidden /> {profile.location}
              </p>
              {profile.resumeUrl && (
                <Button href={profile.resumeUrl} variant="primary" icon={<Download className="size-4" aria-hidden />}>
                  Download resume
                </Button>
              )}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
