import { lazy, useState } from 'react'
import { ArrowUpRight, Check, Copy, Download } from 'lucide-react'
import { links, profile } from '../../data/portfolioData'
import { useDeviceTier } from '../../hooks/useDeviceTier'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { SectionLabel } from '../../components/ui/SectionLabel'
import { RevealHeading } from '../../components/animations/RevealHeading'
import { Reveal } from '../../components/animations/Reveal'
import { SceneSlot } from '../../components/three/SceneSlot'
import { Magnetic } from '../../components/fx/Magnetic'
import { LocalTime } from '../../components/ui/LocalTime'
import { GitHubIcon, LinkedInIcon } from '../../components/ui/BrandIcons'
import { TONE } from '../../utils/tone'
import { Paperclip, Sticker } from '../../components/props/Props'

const ContactScene = lazy(() => import('../../scenes/ContactScene/ContactScene'))

export function Contact() {
  const tier = useDeviceTier()
  const reduced = useReducedMotion()
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = links.email
    }
  }

  const channels = [
    { label: 'LinkedIn', sub: 'in/shaikh-adnan', href: links.linkedin, icon: <LinkedInIcon size={22} />, tone: TONE.steel },
    { label: 'GitHub', sub: '@Addy-coder786', href: links.github, icon: <GitHubIcon size={22} />, tone: TONE.lilac },
    { label: 'Team Bit Flare', sub: 'bitflareclub.pages.dev', href: links.bitflare, icon: <span className="font-mono text-sm font-bold">BF</span>, tone: TONE.copper },
  ]

  return (
    <section
      id="contact"
      data-theme="dark"
      data-nav="contact"
      aria-labelledby="contact-title"
      className="relative overflow-hidden bg-void pb-20 pt-28 text-bone sm:pt-36"
    >
      <SceneSlot
        className="pointer-events-none absolute inset-0 opacity-60"
        // A faint backdrop behind the copy: on phones and tablets the static ring does the job without a third WebGL context.
        enabled={tier === 'high'}
        fallback={
          <div aria-hidden className="absolute inset-0 grid place-items-center">
            <div className="size-[34rem] rounded-full border border-brass/20" />
          </div>
        }
        render={(active) => <ContactScene active={active} reduced={reduced} />}
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-void via-void/50 to-void" />

      <div className="container-x relative">
        <SectionLabel index="07" title="Contact" chapter="Open channel" accent={TONE.brass} />
        <RevealHeading
          id="contact-title"
          className="display-xl mt-10"
          lines={['GOT A PROBLEM', 'WORTH BUILDING?']}
          highlight={{ line: 1, className: 'bg-brass text-void', tilt: -1.5 }}
        />
        <Reveal>
          <p className="lede mt-8 max-w-2xl text-bone/85">
            Internship roles, hackathon teams, collaborations, or a problem statement you can’t stop thinking about:
            send it over.
          </p>
        </Reveal>

        {/* Email, big */}
        <Reveal className="mt-16">
          <div className="paper relative inline-block max-w-full rounded-[3px] px-6 pb-7 pt-12 sm:px-9" style={{ rotate: '-1deg' }}>
          <Paperclip className="-top-6 left-10" />
          <span aria-hidden className="absolute -right-5 -top-6 hidden sm:block">
            <Sticker tilt={8} className="!bg-[#FFE600] font-display text-[1.05rem] !text-[#0E1A33]">
              Let’s talk
            </Sticker>
          </span>
          <p className="eyebrow text-bone/78">Write to</p>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Magnetic strength={0.15}>
              <a
                href={links.email}
                data-cursor="Write"
                className="font-display group relative inline-block py-2 text-[clamp(1.4rem,5.6vw,5.5rem)] leading-[1.05] font-bold tracking-[-0.02em] text-bone"
              >
                {profile.email.split('@')[0]}
                <wbr />@{profile.email.split('@')[1]}
                <span aria-hidden className="absolute -bottom-2 left-0 h-[3px] w-full origin-right scale-x-0 bg-brass transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:origin-left group-hover:scale-x-100" />
              </a>
            </Magnetic>
            <button
              type="button"
              onClick={copy}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 px-4 text-sm font-semibold transition-colors hover:border-brass hover:text-brass"
            >
              {copied ? <Check className="size-4 text-brass" aria-hidden /> : <Copy className="size-4" aria-hidden />}
              <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          </div>
        </Reveal>

        {/* Channels */}
        <Reveal stagger={0.07} as="ul" className="mt-16 border-t border-white/10">
          {channels.map((c) => (
            <li key={c.label}>
              <a
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex items-center gap-5 overflow-hidden border-b border-white/10 py-6 sm:py-7"
                style={{ ['--tone' as string]: c.tone }}
              >
                <span
                  aria-hidden
                  className="absolute inset-0 origin-bottom scale-y-0 bg-[var(--tone)] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-y-100"
                />
                <span className="relative grid size-12 shrink-0 place-items-center rounded-full border border-white/15 text-bone transition-colors duration-500 group-hover:border-void/30 group-hover:text-void">
                  {c.icon}
                </span>
                <span className="font-display relative flex-1 text-[clamp(1.6rem,3.6vw,3.2rem)] leading-none font-bold tracking-[-0.015em] transition-[color,transform] duration-500 group-hover:translate-x-2 group-hover:text-void">
                  {c.label}
                </span>
                <span className="relative hidden font-mono text-xs tracking-[0.08em] text-bone/78 transition-colors duration-500 group-hover:text-void/90 sm:block">
                  {c.sub}
                </span>
                <ArrowUpRight className="relative size-7 text-bone/85 transition-[color,transform] duration-500 group-hover:rotate-45 group-hover:text-void" aria-hidden />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
          {profile.resumeUrl && (
            <li>
              <a
                href={profile.resumeUrl}
                download
                className="group relative flex items-center gap-5 overflow-hidden border-b border-white/10 py-6 sm:py-7"
              >
                <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-brass transition-transform duration-500 group-hover:scale-y-100" />
                <span className="relative grid size-12 place-items-center rounded-full border border-white/15 group-hover:text-void">
                  <Download className="size-5" aria-hidden />
                </span>
                <span className="font-display relative flex-1 text-[clamp(1.6rem,3.6vw,3.2rem)] leading-none font-bold tracking-[-0.035em] group-hover:text-void">
                  Resume
                </span>
              </a>
            </li>
          )}
        </Reveal>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 font-mono text-[0.68rem] tracking-[0.14em] text-bone/78 uppercase">
          <p className="flex items-center gap-2">
            <span className="relative inline-flex size-2">
              <span className="ping-soft absolute inset-0 rounded-full bg-brass" />
              <span className="relative size-2 rounded-full bg-brass" />
            </span>
            {profile.location}
          </p>
          <p>
            Local time · <LocalTime timeZone={profile.timeZone} className="text-bone" />
          </p>
        </div>
      </div>
    </section>
  )
}
