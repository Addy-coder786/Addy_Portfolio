import { useRef, type ReactNode } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../utils/cn'

/**
 * Infinite marquee whose speed and skew react to scroll velocity.
 * Scrolling up reverses it. Content is duplicated for a seamless loop.
 */
export function Marquee({
  children,
  className,
  speed = 60,
  reverse = false,
  label,
}: {
  children: ReactNode
  className?: string
  /** Pixels per second at rest. */
  speed?: number
  reverse?: boolean
  /** Accessible text equivalent; the moving copy is hidden from assistive tech. */
  label: string
}) {
  const root = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      const el = track.current
      if (!el || reduced) return
      let x = 0
      let dir = reverse ? 1 : -1
      let boost = 0
      const skewTo = gsap.quickTo(el, 'skewX', { duration: 0.5, ease: 'power3' })
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = self.getVelocity()
          boost = Math.min(Math.abs(v) / 120, 14)
          dir = (v < 0 ? -1 : 1) * (reverse ? 1 : -1)
          skewTo(gsap.utils.clamp(-8, 8, v / -260))
        },
      })
      const tick = (_: number, dt: number) => {
        const half = el.scrollWidth / 2
        if (!half) return
        x += dir * (speed + boost * speed * 0.35) * (dt / 1000)
        boost *= 0.92
        if (x <= -half) x += half
        if (x > 0) x -= half
        gsap.set(el, { x })
        if (boost < 0.05) skewTo(0)
      }
      gsap.ticker.add(tick)
      return () => {
        gsap.ticker.remove(tick)
        st.kill()
      }
    },
    { scope: root, dependencies: [reduced, speed, reverse] },
  )

  return (
    <div ref={root} className={cn('overflow-hidden', className)} role="img" aria-label={label}>
      <div ref={track} aria-hidden className="flex w-max will-change-transform">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center">{children}</div>
      </div>
    </div>
  )
}
