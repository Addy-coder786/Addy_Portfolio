import { useRef } from 'react'
import { gsap, useGSAP } from '../../lib/gsap'
import { useReducedMotion } from '../../hooks/useReducedMotion'

/** Number that counts up once when scrolled into view. */
export function Counter({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  className,
}: {
  value: number
  decimals?: number
  prefix?: string
  suffix?: string
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  const format = (n: number) => `${prefix}${n.toFixed(decimals)}${suffix}`

  useGSAP(
    () => {
      const el = ref.current
      if (!el || reduced) return
      const obj = { n: 0 }
      el.textContent = format(0)
      gsap.to(obj, {
        n: value,
        duration: 1.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: () => {
          el.textContent = format(obj.n)
        },
      })
    },
    { dependencies: [value, reduced] },
  )

  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  )
}
