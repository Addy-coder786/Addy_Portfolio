import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, ChevronLeft, ChevronRight, Info, X } from 'lucide-react'
import { projectById } from '../../data/projects'
import { sceneStore, useSceneStore } from '../../scenes/shared/store'
import { startScroll, stopScroll } from '../../lib/scroll'
import { GitHubIcon } from '../../components/ui/BrandIcons'
import { StackChips, StatusPill } from './ProjectBits'
import { projectTone, TONE } from '../../utils/tone'

/** Accessible project detail dialog: focus trap, Escape to close, focus restored on close. */
export function ProjectModal() {
  const id = useSceneStore((s) => s.activeProject)
  const project = id ? projectById(id) : undefined
  const dialog = useRef<HTMLDivElement>(null)
  const restore = useRef<HTMLElement | null>(null)
  const [slide, setSlide] = useState(0)
  const close = () => sceneStore.set({ activeProject: null })

  useEffect(() => {
    if (!project) return
    setSlide(0)
    restore.current = document.activeElement as HTMLElement
    stopScroll()
    document.documentElement.style.overflow = 'hidden'
    const t = setTimeout(() => dialog.current?.querySelector<HTMLElement>('[data-close]')?.focus(), 50)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'Tab' && dialog.current) {
        const f = dialog.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
      startScroll()
      restore.current?.focus({ preventScroll: true })
    }
  }, [project])

  const images = project?.images ?? []
  // Swipe between screenshots on touch screens (a horizontal drag of 40px or more).
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const onTouchStart = (e: React.TouchEvent) => {
    swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = swipe.current
    swipe.current = null
    if (!start || images.length < 2) return
    const dx = e.changedTouches[0].clientX - start.x
    const dy = e.changedTouches[0].clientY - start.y
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    setSlide((s) => (dx < 0 ? (s + 1) % images.length : (s - 1 + images.length) % images.length))
  }
  const accent = project ? TONE[projectTone(project.category)] : TONE.brass

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="backdrop"
          className="fixed inset-0 z-[90] flex items-end justify-center bg-void/75 backdrop-blur-md sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 60, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-h-[92svh] w-full max-w-5xl overflow-y-auto overscroll-contain rounded-t-[28px] border border-white/10 bg-carbon text-bone shadow-2xl sm:rounded-[28px]"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/10 bg-carbon/90 px-6 py-4 backdrop-blur sm:px-8">
              <div className="flex items-center gap-3">
                <StatusPill project={project} />
                <span className="eyebrow hidden text-bone/78 sm:inline">{project.category}</span>
              </div>
              <button
                type="button"
                data-close
                onClick={close}
                aria-label="Close project details"
                className="grid size-10 place-items-center rounded-full bg-white/8 transition-colors hover:bg-brass hover:text-void"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>

            <div className="px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-8 sm:px-10">
              <h2 id="modal-title" className="display-md">
                {project.fullName ?? project.name}
              </h2>
              <p className="font-display mt-3 text-xl font-medium tracking-[-0.02em] sm:text-2xl" style={{ color: accent }}>
                {project.tagline}
              </p>

              {images.length > 0 && (
                <figure className="mt-8">
                  <div
                    className="relative touch-pan-y overflow-hidden rounded-2xl border border-white/10 bg-void"
                    onTouchStart={onTouchStart}
                    onTouchEnd={onTouchEnd}
                  >
                    <img
                      key={images[slide].src}
                      src={images[slide].src}
                      alt={images[slide].alt}
                      className="max-h-[60svh] w-full object-contain"
                    />
                    {images.length > 1 && (
                      <>
                        <button
                          type="button"
                          aria-label="Previous screenshot"
                          onClick={() => setSlide((s) => (s - 1 + images.length) % images.length)}
                          className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-void/80 text-bone shadow"
                        >
                          <ChevronLeft className="size-5" aria-hidden />
                        </button>
                        <button
                          type="button"
                          aria-label="Next screenshot"
                          onClick={() => setSlide((s) => (s + 1) % images.length)}
                          className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-void/80 text-bone shadow"
                        >
                          <ChevronRight className="size-5" aria-hidden />
                        </button>
                      </>
                    )}
                  </div>
                  {images.length > 1 && (
                    <figcaption className="mt-2 font-mono text-xs text-bone/78" aria-live="polite">
                      Screen {slide + 1} of {images.length}
                      <span className="pointer-fine:hidden"> · swipe for more</span>
                    </figcaption>
                  )}
                </figure>
              )}

              {project.metrics && (
                <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-4">
                  {project.metrics.map((m) => (
                    <div key={m.label} className="flex flex-col-reverse bg-carbon p-4">
                      <dt className="mt-1 text-xs leading-snug text-bone/85">{m.label}</dt>
                      <dd className="font-display text-2xl font-bold tracking-[-0.015em]" style={{ color: accent }}>
                        {m.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              <div className="mt-10 grid gap-10 md:grid-cols-2">
                <section>
                  <h3 className="eyebrow" style={{ color: accent }}>The problem</h3>
                  <p className="mt-3 leading-relaxed text-bone/95">{project.problem}</p>
                </section>
                <section>
                  <h3 className="eyebrow" style={{ color: accent }}>The solution</h3>
                  <p className="mt-3 leading-relaxed text-bone/95">{project.solution}</p>
                </section>
              </div>

              <section className="mt-10">
                <h3 className="eyebrow" style={{ color: accent }}>Key features</h3>
                <ul className="mt-4 grid gap-x-8 gap-y-3 md:grid-cols-2">
                  {project.features.map((f) => (
                    <li key={f} className="flex gap-3 text-[0.95rem] leading-relaxed">
                      <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rotate-45" style={{ background: accent }} />
                      {f}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="mt-10">
                <h3 className="eyebrow" style={{ color: accent }}>Technology</h3>
                <div className="mt-4">
                  <StackChips stack={project.stack} />
                </div>
              </section>

              {(project.award || project.builtWith) && (
                <p className="mt-8 text-sm text-bone/85">
                  {project.award && <span className="font-medium text-bone">{project.award}. </span>}
                  {project.builtWith && <>Built with {project.builtWith}.</>}
                </p>
              )}

              {project.note && (
                <p className="mt-6 flex gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-bone/90">
                  <Info className="mt-0.5 size-4 shrink-0" style={{ color: accent }} aria-hidden />
                  {project.note}
                </p>
              )}

              {(project.live || project.github) && (
                <div className="mt-8 flex flex-wrap gap-3">
                  {project.live && (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-void hover:brightness-110"
                      style={{ background: accent }}
                    >
                      Open live demo <ArrowUpRight className="size-4" aria-hidden />
                    </a>
                  )}
                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 px-5 text-sm font-semibold hover:border-bone"
                    >
                      <GitHubIcon size={16} /> View source
                    </a>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
