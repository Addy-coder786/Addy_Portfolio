import { useRef } from 'react'
import { ArrowUp } from 'lucide-react'
import { links, navItems, profile } from '../../data/portfolioData'
import { scrollToId } from '../../lib/scroll'
import { useGSAP } from '../../lib/gsap'
import { revealFrom } from '../../lib/reveal'
import { useReducedMotion } from '../../hooks/useReducedMotion'

export function Footer() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  // The giant name rises letter by letter as the footer comes into view.
  useGSAP(
    () => {
      if (reduced) return
      if (ref.current) revealFrom('[data-fl]', { yPercent: 100, duration: 0.9, stagger: 0.03 }, ref.current)
    },
    { scope: ref, dependencies: [reduced] },
  )

  const name = `${profile.firstName} ${profile.lastName}`.toUpperCase()

  return (
    <footer ref={ref} data-theme="dark" className="relative overflow-hidden border-t border-white/10 bg-carbon text-bone/85">
      <div className="container-x grid gap-10 pt-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-display text-2xl leading-tight font-semibold tracking-[-0.02em] text-bone">
            Code, models and hardware,
            <br />
            built in Pune.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 font-mono text-[0.7rem] tracking-[0.14em] uppercase md:col-span-5">
          <ul className="space-y-0.5">
            {navItems.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToId(n.id)
                  }}
                  className="inline-flex min-h-10 items-center transition-colors hover:text-brass"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <ul className="space-y-0.5">
            <li><a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center transition-colors hover:text-brass">Resume<span className="sr-only"> (PDF, opens in a new tab)</span></a></li>
            <li><a href={links.email} className="inline-flex min-h-10 items-center transition-colors hover:text-brass">Email</a></li>
            <li><a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center transition-colors hover:text-brass">LinkedIn</a></li>
            <li><a href={links.github} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center transition-colors hover:text-brass">GitHub</a></li>
            <li><a href={links.bitflare} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center transition-colors hover:text-brass">Bitflare</a></li>
            <li><a href={links.privacyPage} className="inline-flex min-h-10 items-center transition-colors hover:text-brass">Privacy</a></li>
          </ul>
        </nav>
        <div className="flex md:col-span-2 md:justify-end">
          <button
            type="button"
            onClick={() => scrollToId('home')}
            className="inline-flex h-11 items-center gap-2 self-start rounded-full bg-brass px-4 font-mono text-[0.66rem] font-bold tracking-[0.14em] text-void uppercase transition-transform hover:-translate-y-0.5"
          >
            <ArrowUp className="size-3.5" aria-hidden /> Top
          </button>
        </div>
      </div>

      <p
        aria-hidden
        className="font-display mt-14 flex justify-center overflow-hidden px-2 text-[13.2vw] leading-[0.8] font-extrabold tracking-[-0.02em] whitespace-nowrap text-bone [font-variation-settings:'wdth'_78]"
      >
        {Array.from(name).map((c, i) => (
          <span key={i} data-fl className="inline-block transition-colors duration-300 hover:text-brass">
            {c === ' ' ? ' ' : c}
          </span>
        ))}
      </p>

      <div className="container-x flex flex-wrap items-center justify-between gap-3 border-t border-white/10 py-6 text-xs">
        <p>© {new Date().getFullYear()} {profile.name}. Designed &amp; engineered in Pune.</p>
        <p className="font-mono tracking-[0.1em] uppercase">{profile.coordinates}</p>
      </div>
    </footer>
  )
}
