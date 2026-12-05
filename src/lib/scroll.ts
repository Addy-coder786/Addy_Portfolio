import type Lenis from 'lenis'

let lenis: Lenis | null = null

export const setLenis = (instance: Lenis | null) => {
  lenis = instance
}

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Smooth-scrolls to a section id, using Lenis when it is running. */
export function scrollToId(id: string, opts: { immediate?: boolean } = {}) {
  const el = id === 'home' ? document.body : document.getElementById(id)
  if (!el) return
  const immediate = opts.immediate || prefersReduced()
  if (lenis) {
    lenis.scrollTo(id === 'home' ? 0 : el, { offset: 0, immediate, duration: 1.4 })
  } else if (id === 'home') {
    window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' })
  } else {
    el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth', block: 'start' })
  }
  // Move focus for keyboard and screen-reader users without a second scroll jump.
  if (id !== 'home') {
    const target = el as HTMLElement
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  }
}

export function stopScroll() {
  lenis?.stop()
}
export function startScroll() {
  lenis?.start()
}
