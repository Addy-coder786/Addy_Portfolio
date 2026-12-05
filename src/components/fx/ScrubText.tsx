import { useRef, type ElementType } from 'react'
import { gsap, useGSAP } from '../../lib/gsap'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../utils/cn'

export interface ScrubSegment {
  text: string
  /** Optional class for this run of words (e.g. a highlight colour). */
  className?: string
  /** Optional text colour for this run of words. */
  color?: string
}

/**
 * A paragraph whose words light up one by one as it scrolls through the viewport.
 * Words start dim, not invisible, so the text is always readable.
 */
export function ScrubText({
  segments,
  as: Tag = 'p',
  className,
  dim = 0.3,
}: {
  segments: ScrubSegment[]
  as?: ElementType
  className?: string
  dim?: number
}) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      if (reduced || !ref.current) return
      const words = ref.current.querySelectorAll('[data-w]')
      gsap.fromTo(
        words,
        { opacity: dim },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: ref.current, start: 'top 82%', end: 'bottom 45%', scrub: true },
        },
      )
    },
    { scope: ref, dependencies: [reduced] },
  )

  return (
    <Tag ref={ref} className={className}>
      {segments.map((seg, si) =>
        seg.text
          .split(' ')
          .filter(Boolean)
          .map((w, wi) => (
            <span key={`${si}-${wi}`} data-w className={cn('inline-block', seg.className)} style={seg.color ? { color: seg.color } : undefined}>
              {w}
              {' '}
            </span>
          )),
      )}
    </Tag>
  )
}
