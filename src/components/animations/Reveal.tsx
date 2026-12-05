import { useRef, type ReactNode, type ElementType } from 'react'
import { useGSAP } from '../../lib/gsap'
import { revealFrom } from '../../lib/reveal'
import { useReducedMotion } from '../../hooks/useReducedMotion'

/** Fades and lifts its children into place when scrolled into view. `stagger` animates direct children. */
export function Reveal({
  children,
  as: Tag = 'div',
  className,
  y = 28,
  delay = 0,
  stagger,
  start,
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
      revealFrom(targets, { y, autoAlpha: 0, delay, stagger }, ref.current, start)
    },
    { scope: ref, dependencies: [reduced] },
  )

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}
