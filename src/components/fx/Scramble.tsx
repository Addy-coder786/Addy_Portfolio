import { useEffect, useRef, useState, type ElementType } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/\\[]{}'

/**
 * Text that "decodes" from random glyphs into the real string the first time it
 * enters the viewport (and again on hover when `hover` is set).
 * Screen readers always get the real text.
 */
export function Scramble({
  text,
  as: Tag = 'span',
  className,
  hover = false,
  duration = 900,
  trigger = 'view',
}: {
  text: string
  as?: ElementType
  className?: string
  hover?: boolean
  duration?: number
  /** 'view' runs when scrolled into view, 'mount' runs immediately. */
  trigger?: 'view' | 'mount'
}) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const [out, setOut] = useState(text)
  const raf = useRef(0)

  const run = () => {
    if (reduced) return
    cancelAnimationFrame(raf.current)
    const start = performance.now()
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      const revealed = Math.floor(p * text.length)
      let s = ''
      for (let i = 0; i < text.length; i++) {
        const c = text[i]
        if (i < revealed || c === ' ' || c === '·' || c === '—') s += c
        else s += GLYPHS[(Math.random() * GLYPHS.length) | 0]
      }
      setOut(s)
      if (p < 1) raf.current = requestAnimationFrame(step)
      else setOut(text)
    }
    raf.current = requestAnimationFrame(step)
  }

  useEffect(() => {
    if (reduced) return
    const el = ref.current
    if (!el) return
    if (trigger === 'mount') {
      run()
      return () => cancelAnimationFrame(raf.current)
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          run()
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, reduced, trigger])

  return (
    <Tag ref={ref} className={className} onMouseEnter={hover ? run : undefined}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{out}</span>
    </Tag>
  )
}
