import { lazy, useEffect, useRef, useState } from 'react'
import { ArrowDown, FileText, Move3d } from 'lucide-react'
import { links, profile } from '../../data/portfolioData'
import { GitHubIcon, LinkedInIcon } from '../../components/ui/BrandIcons'
import { LabelTape, Sticker } from '../../components/props/Props'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap'
import { scrollToId, startScroll, stopScroll } from '../../lib/scroll'
import { useDeviceTier, useIsDesktopPointer } from '../../hooks/useDeviceTier'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { heroMotion, sceneStore, useSceneStore } from '../../scenes/shared/store'
import { StaticCore } from '../../scenes/EngineeringCore/StaticCore'
import { SceneSlot } from '../../components/three/SceneSlot'
import { Button } from '../../components/ui/Button'
import { cn } from '../../utils/cn'
import { ModuleLabels } from './ModuleLabels'
import { RoleCycler } from './RoleCycler'
import { ExploreHUD } from './ExploreHUD'
import { Magnetic } from '../../components/fx/Magnetic'
import { LocalTime } from '../../components/ui/LocalTime'
import { achievementStats } from '../../data/achievements'
import { projects } from '../../data/projects'

const loadCore = () => import('../../scenes/EngineeringCore/EngineeringCore')
const EngineeringCore = lazy(loadCore)

export function Hero() {
  const section = useRef<HTMLElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const tier = useDeviceTier()
  const reduced = useReducedMotion()
  const desktop = useIsDesktopPointer()
  const introDone = useSceneStore((s) => s.introDone)
  const explore = useSceneStore((s) => s.explore)
  const webgl = tier !== 'low'
  // The 3D core mounts after the headline has landed: compiling its shaders blocks the main
  // thread, which would stutter the entrance. Its code starts downloading straight away.
  const [coreOn, setCoreOn] = useState(false)
  useEffect(() => {
    if (webgl) void loadCore()
  }, [webgl])

  // Scroll progress through the hero drives the camera dive and the copy hand-off.
  useGSAP(
    () => {
      const st = ScrollTrigger.create({
        trigger: section.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          heroMotion.progress = self.progress
        },
      })
      if (!reduced) {
        gsap
          .timeline({ scrollTrigger: { trigger: section.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 } })
          .to('[data-hero-copy]', { y: -90, autoAlpha: 0, ease: 'none', duration: 0.35 }, 0)
          .to('[data-hero-bar]', { autoAlpha: 0, ease: 'none', duration: 0.15 }, 0)
          .fromTo('[data-hero-next]', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, ease: 'none', duration: 0.25 }, 0.5)
          .to('[data-hero-next]', { autoAlpha: 0, y: -30, ease: 'none', duration: 0.2 }, 0.8)
      }
      return () => st.kill()
    },
    { scope: section, dependencies: [reduced] },
  )

  // Entrance once the system is "online".
  useGSAP(
    () => {
      if (!introDone || !content.current) return
      if (reduced) {
        gsap.set('[data-hero-in]', { autoAlpha: 1, y: 0 })
        setCoreOn(true)
        return
      }
      gsap.fromTo(
        '[data-hero-in]',
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.05, onComplete: () => setCoreOn(true) },
      )
    },
    { scope: section, dependencies: [introDone, reduced] },
  )

  // Explore mode: freeze page scroll, Esc handled by the camera rig.
  useEffect(() => {
    if (!explore) return
    stopScroll()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
      startScroll()
    }
  }, [explore])

  const canExplore = webgl && desktop && !reduced

  return (
    <section
      id="home"
      ref={section}
      data-theme="dark"
      data-nav="home"
      aria-labelledby="hero-title"
      className="relative h-[175svh] bg-void lg:h-[220vh]"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <SceneSlot
          className="absolute inset-0"
          enabled={webgl && coreOn}
          keepAlive={tier === 'high'}
          mountMargin="0px"
          fallback={<StaticCore interactive={!webgl} className="lg:[&>svg]:translate-x-[16%]" />}
          render={(active) => <EngineeringCore active={active} tier={tier} reduced={reduced} eventSource={section} />}
        />

        {/* Readability scrims */}
        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-0 transition-opacity duration-700',
            explore ? 'opacity-0' : 'opacity-100',
          )}
        >
          <div className="absolute inset-y-0 left-0 hidden w-[60%] bg-gradient-to-r from-void via-void/70 to-transparent lg:block" />
          <div className="absolute inset-x-0 bottom-0 h-[80%] bg-gradient-to-t from-void from-55% via-void/85 to-transparent lg:h-48 lg:from-0%" />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-void/70 to-transparent" />
        </div>

        {webgl && <ModuleLabels />}

        {/* Copy */}
        <div
          ref={content}
          className={cn(
            'pointer-events-none absolute inset-0 transition-opacity duration-500',
            explore && 'opacity-0',
          )}
        >
          <div data-hero-wrap className="container-x flex h-full flex-col justify-end pb-28 pt-24 sm:pb-32 lg:justify-center lg:pb-32">
            <div data-hero-copy className="max-w-[48rem]">
              <p data-hero-in data-hero-eyebrow className="eyebrow mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-bone/85 opacity-0">
                <span className="flex items-center gap-2 text-brass">
                  <span className="relative inline-flex size-2">
                    <span className="ping-soft absolute inset-0 rounded-full bg-brass" />
                    <span className="relative size-2 rounded-full bg-brass" />
                  </span>
                  {profile.availability}
                </span>
                <span>{profile.locationShort}</span>
                <LocalTime timeZone={profile.timeZone} className="hidden sm:inline" />
              </p>
              <div data-hero-name className="relative">
                <h1 id="hero-title" aria-label={profile.name} className="text-bone uppercase">
                  <span data-hero-in className="display-xl hero-name block opacity-0">
                    {profile.firstName}
                  </span>
                  <span data-hero-in className="display-xl hero-name mt-[0.06em] flex items-end gap-[0.08em] opacity-0">
                    <span className="hl bg-brass text-void" style={{ rotate: '-2deg' }}>
                      {profile.lastName}
                    </span>
                    <span aria-hidden className="mb-[0.06em] inline-block size-[0.16em] bg-copper" />
                  </span>
                </h1>
                {/* GitHub handle, stuck on like a desk label */}
                <a
                  data-hero-in
                  href={links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group pointer-events-auto absolute left-[58%] top-[16%] hidden items-center opacity-0 lg:flex"
                >
                  <LabelTape tilt={-4} className="transition-transform duration-300 group-hover:-translate-y-0.5">
                    @Addy-coder786
                  </LabelTape>
                  <Sticker tilt={9} className="-ml-2 !rounded-[16px] !p-2 transition-transform duration-300 group-hover:rotate-0">
                    <GitHubIcon size={26} />
                  </Sticker>
                  <span className="sr-only">GitHub profile (opens in a new tab)</span>
                </a>
              </div>
              <div data-hero-in data-hero-role className="mt-8 opacity-0">
                <RoleCycler />
              </div>
              <p data-hero-in data-hero-bio className="mt-5 max-w-[34rem] text-[0.98rem] leading-relaxed text-bone/85 opacity-0 sm:text-[1.05rem]">
                Third-year Computer Engineering student in Pune. I build full-stack and applied ML systems
                <span className="max-sm:hidden">, from a street-level flood nowcaster for Mumbai to a real-time sign-language translator</span>.
                I founded{' '}
                <span className="text-bone">Team Bit Flare</span>: {achievementStats.firsts} first places and{' '}
                {achievementStats.national} national titles in 2026.
              </p>
              <div data-hero-actions className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-5 sm:mt-9">
              <div data-hero-in data-hero-buttons className="pointer-events-auto flex flex-wrap gap-3 opacity-0">
                <Magnetic>
                  <Button
                    size="lg"
                    href="#projects"
                    onClick={(e) => {
                      e.preventDefault()
                      scrollToId('projects')
                    }}
                    arrow={false}
                    icon={<ArrowDown className="size-4" aria-hidden />}
                    className="max-sm:h-12 max-sm:px-5"
                  >
                    See the work
                  </Button>
                </Magnetic>
                <Magnetic>
                  <Button
                    size="lg"
                    variant="ghost-dark"
                    className="max-sm:h-12 max-sm:px-5"
                    href="#contact"
                    onClick={(e) => {
                      e.preventDefault()
                      scrollToId('contact')
                    }}
                  >
                    Get in touch
                  </Button>
                </Magnetic>
              </div>
              <ul data-hero-in aria-label="Profiles" className="pointer-events-auto flex flex-wrap items-center gap-x-1 gap-y-1 opacity-0">
                {[
                  { href: links.github, label: 'GitHub', icon: <GitHubIcon size={15} />, external: true },
                  { href: links.linkedin, label: 'LinkedIn', icon: <LinkedInIcon size={15} />, external: true },
                  { href: links.resumePage, label: 'Résumé', icon: <FileText className="size-[15px]" aria-hidden />, external: false },
                ].map((l) => (
                  <li key={l.label} className="first:-ml-3">
                    <a
                      href={l.href}
                      {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-mono text-[0.7rem] tracking-[0.14em] text-bone/90 uppercase transition-colors hover:text-brass"
                    >
                      {l.icon}
                      {l.label}
                      {l.external && <span className="sr-only">(opens in a new tab)</span>}
                    </a>
                  </li>
                ))}
              </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar: real numbers, scroll cue, explore */}
        <div
          data-hero-bar
          className={cn('absolute inset-x-0 bottom-0 transition-opacity duration-500', explore && 'pointer-events-none opacity-0')}
        >
          <div className="container-x flex items-end justify-between gap-6 pb-6">
            <dl data-hero-in data-hero-stats className="hidden items-end gap-8 opacity-0 md:flex">
              {[
                { v: String(achievementStats.firsts), l: 'First places', c: 'var(--color-brass)' },
                { v: String(achievementStats.national), l: 'National titles', c: 'var(--color-copper)' },
                { v: `₹${Math.floor(achievementStats.prize / 10000) / 10}L+`, l: 'Prize money', c: 'var(--color-lilac)' },
                { v: String(projects.length), l: 'Projects', c: 'var(--color-steel)' },
              ].map((s) => (
                <div key={s.l} className="flex flex-col-reverse">
                  <dt className="mt-1 flex items-center gap-1.5 font-mono text-[0.62rem] tracking-[0.14em] text-bone/78 uppercase">
                    <span aria-hidden className="size-1.5 rounded-full" style={{ background: s.c }} />
                    {s.l}
                  </dt>
                  <dd className="font-display text-3xl font-bold tracking-[-0.02em] text-bone">{s.v}</dd>
                </div>
              ))}
            </dl>
            <p data-hero-in data-hero-scroll className="flex items-center gap-2 font-mono text-[0.66rem] tracking-[0.16em] text-bone/78 uppercase opacity-0">
              <span className="relative inline-flex h-6 w-3.5 justify-center rounded-full border border-bone/25 pt-1">
                <span className="h-1.5 w-0.5 animate-bounce rounded-full bg-brass" />
              </span>
              Scroll
            </p>
            {canExplore && (
              <button
                data-hero-in
                data-cursor="Enter"
                type="button"
                onClick={() => {
                  window.scrollTo({ top: 0 })
                  sceneStore.set({ explore: true })
                }}
                className="flex items-center gap-2 rounded-full border border-bone/20 px-4 py-2 font-mono text-[0.66rem] tracking-[0.16em] text-bone/90 uppercase opacity-0 transition-colors hover:border-brass hover:text-brass"
              >
                <Move3d className="size-3.5" aria-hidden />
                Explore the core
              </button>
            )}
          </div>
        </div>

        {/* Next-chapter teaser revealed mid-scroll */}
        {!reduced && (
          <div data-hero-next aria-hidden className="pointer-events-none invisible absolute inset-x-0 bottom-[16%] text-center opacity-0">
            <p className="eyebrow text-brass">[01] Entering the core</p>
            <p className="display-md mt-4 text-bone">
              Code, models <span className="text-brass">&amp;</span> hardware.
            </p>
          </div>
        )}

        {/* Explore HUD */}
        {explore && <ExploreHUD />}
      </div>
    </section>
  )
}
