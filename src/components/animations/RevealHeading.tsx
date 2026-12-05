import { Fragment, useRef, type ReactNode, type ElementType } from 'react'
import { gsap, useGSAP } from '../../lib/gsap'
import { playOnEnter } from '../../lib/reveal'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../utils/cn'

/** Splits a plain string into word-wrapped letter spans for per-character animation. */
function Letters({ text }: { text: string }) {
  const words = text.split(' ')
  return (
    <>
      {words.map((w, wi) => (
        <Fragment key={wi}>
          <span className="inline-block whitespace-nowrap">
            {Array.from(w).map((c, ci) => (
              <span key={ci} data-ch className="inline-block will-change-transform">
                {c}
              </span>
            ))}
          </span>
          {wi < words.length - 1 && ' '}
        </Fragment>
      ))}
    </>
  )
}

/**
 * Heading whose letters rise out of a mask on scroll. String lines are split
 * into letters; ReactNode lines animate as a whole. The heading text stays
 * intact for screen readers via aria-label when every line is a string.
 */
export function RevealHeading({
  lines,
  as: Tag = 'h2',
  className,
  lineClassName,
  start,
  id,
  highlight,
}: {
  lines: ReactNode[]
  as?: ElementType
  className?: string
  lineClassName?: string | ((i: number) => string)
  start?: string
  id?: string
  /**
   * Paints one line on a tilted highlighter block (the poster look). `className` sets the
   * block colours, e.g. 'bg-brass text-void'. The block wipes in like a marker stroke.
   */
  highlight?: { line: number; className: string; tilt?: number }
}) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const allText = lines.every((l) => typeof l === 'string')

  useGSAP(
    () => {
      if (reduced || !ref.current) return
      const tl = gsap.timeline()
      ref.current.querySelectorAll<HTMLElement>('[data-line]').forEach((line, i) => {
        if (line.dataset.hl !== undefined) {
          tl.fromTo(
            line,
            { clipPath: 'inset(-20% 100% -20% 0%)' },
            { clipPath: 'inset(-20% 0% -20% 0%)', duration: 0.7, ease: 'expo.inOut', clearProps: 'clipPath' },
            i * 0.08,
          )
        }
        const chars = line.querySelectorAll('[data-ch]')
        if (chars.length) {
          tl.from(
            chars,
            { yPercent: 115, rotate: 8, duration: 0.75, ease: 'expo.out', stagger: { amount: Math.min(0.3, chars.length * 0.015) } },
            i * 0.08,
          )
        } else {
          tl.from(line, { yPercent: 115, rotate: 3, duration: 0.8, ease: 'expo.out' }, i * 0.08)
        }
      })
      playOnEnter(tl, ref.current, start)
    },
    { scope: ref, dependencies: [reduced] },
  )

  return (
    <Tag ref={ref} id={id} className={className} aria-label={allText ? (lines as string[]).join(' ') : undefined}>
      {lines.map((line, i) => {
        const hl = highlight?.line === i
        return (
          <span
            key={i}
            aria-hidden={allText || undefined}
            className={cn('block', hl ? 'my-[0.08em]' : 'overflow-hidden pb-[0.1em] -mb-[0.1em]')}
          >
            <span
              data-line
              data-hl={hl ? '' : undefined}
              className={cn(
                hl ? cn('hl overflow-hidden', highlight.className) : 'block origin-bottom-left',
                typeof lineClassName === 'function' ? lineClassName(i) : lineClassName,
              )}
              style={hl ? { rotate: `${highlight.tilt ?? -1.5}deg` } : undefined}
            >
              {typeof line === 'string' ? <Letters text={line} /> : line}
            </span>
          </span>
        )
      })}
    </Tag>
  )
}
