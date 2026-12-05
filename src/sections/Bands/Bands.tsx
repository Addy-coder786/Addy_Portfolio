import { Fragment } from 'react'
import { Marquee } from '../../components/fx/Marquee'

const DISCIPLINES = [
  { t: 'Artificial Intelligence', c: 'var(--color-lilac)' },
  { t: 'Full-Stack Systems', c: 'var(--color-steel)' },
  { t: 'IoT & Hardware', c: 'var(--color-copper)' },
  { t: 'Hackathons', c: 'var(--color-sage)' },
]
const MOTTO = ['Think.', 'Build.', 'Innovate.', 'Ship.']

function Star({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="currentColor" />
    </svg>
  )
}

/** Two crossing marquee bands that react to scroll speed. Purely decorative, labelled for AT. */
export function Bands() {
  return (
    <div aria-hidden={false} className="relative z-20 -my-10 overflow-hidden py-16 sm:-my-12 sm:py-20">
      <Marquee
        label="Disciplines: artificial intelligence, full-stack systems, IoT and hardware, hackathons"
        className="tone-invert relative z-10 -mx-8 -rotate-[2.5deg] bg-bone py-3.5 text-void sm:py-4"
        speed={70}
      >
        {[...DISCIPLINES, ...DISCIPLINES].map((d, i) => (
          <Fragment key={i}>
            <span className="font-display px-6 text-[clamp(1.6rem,3.4vw,3rem)] leading-none font-extrabold tracking-[-0.015em] whitespace-nowrap uppercase">
              {d.t}
            </span>
            <Star className="size-5 shrink-0 text-copper sm:size-6" />
          </Fragment>
        ))}
      </Marquee>
      <Marquee
        label="Think, build, innovate, ship"
        className="absolute inset-x-0 top-1/2 -mx-8 -translate-y-1/2 rotate-[2.5deg] border-y border-white/10 bg-carbon py-3 text-bone/95"
        speed={45}
        reverse
      >
        {[...MOTTO, ...MOTTO, ...MOTTO].map((m, i) => (
          <Fragment key={i}>
            <span className="px-6 font-mono text-sm tracking-[0.3em] whitespace-nowrap uppercase sm:text-base">{m}</span>
            <span className="size-1.5 shrink-0 rounded-full" style={{ background: DISCIPLINES[i % 4].c }} />
          </Fragment>
        ))}
      </Marquee>
    </div>
  )
}
