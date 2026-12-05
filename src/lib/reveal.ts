import { gsap, ScrollTrigger } from './gsap'

/**
 * Scroll reveals, tuned so content is never left blank on screen:
 * - they start as soon as an element's top is 40px inside the viewport (not 85% down),
 * - they are short (0.7s),
 * - and they snap straight to the end when the element is already scrolled past
 *   (deep links, refresh mid-page) or the reader is scrolling fast.
 */
export const REVEAL_START = 'top bottom-=40'
export const REVEAL_DURATION = 0.7
/** Scroll speed (px/s) above which a reveal is shown at once instead of animated. */
const FAST_SCROLL = 2600

type Target = gsap.TweenTarget

/** Plays `animation` when `trigger` scrolls in, or completes it instantly when animating would leave a gap. */
export function playOnEnter(animation: gsap.core.Animation, trigger: Element, start = REVEAL_START) {
  animation.pause(0)
  ScrollTrigger.create({
    trigger,
    start,
    once: true,
    onEnter: (self) => {
      const passed = trigger.getBoundingClientRect().bottom < 0
      if (passed || Math.abs(self.getVelocity()) > FAST_SCROLL) animation.progress(1)
      else animation.play()
    },
  })
  return animation
}

/** `gsap.from` that runs when `trigger` scrolls into view. */
export function revealFrom(targets: Target, vars: gsap.TweenVars, trigger: Element, start?: string) {
  return playOnEnter(gsap.from(targets, { duration: REVEAL_DURATION, ease: 'expo.out', ...vars }), trigger, start)
}
