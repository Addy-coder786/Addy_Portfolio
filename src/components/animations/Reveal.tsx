import { useRef, type ReactNode, type ElementType } from 'react'
import { gsap, useGSAP } from '../../lib/gsap'
import { useReducedMotion } from '../../hooks/useReducedMotion'

/** Fades and lifts its children into place when scrolled into view. `stagger` animates direct children. */
export function Reveal({
  children,
  as: Tag = 'div',
  className,
  y = 36,
  delay = 0,
  stagger,
  start = 'top 85%',
}: {
  children: ReactNode
  as?: ElementType
  className?: string
  y?: number
  delay?: number
  stagger?: number
  start?: string
}) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      if (reduced || !ref.current) return
      const targets = stagger ? Array.from(ref.current.children) : ref.current
      gsap.from(targets, {
        y,
        autoAlpha: 0,
        duration: 1.1,
        ease: 'expo.out',
        delay,
        stagger,
        scrollTrigger: { trigger: ref.current, start, once: true },
      })
    },
    { scope: ref, dependencies: [reduced] },
  )

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}
