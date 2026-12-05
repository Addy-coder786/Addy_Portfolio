import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'

const ROLES = [
  { text: 'AI models', color: 'var(--color-lilac)' },
  { text: 'full-stack platforms', color: 'var(--color-steel)' },
  { text: 'IoT hardware', color: 'var(--color-copper)' },
  { text: 'hackathon-winning prototypes', color: 'var(--color-brass)' },
]
const GLYPHS = '!<>-_\\/[]{}—=+*^?#01'

/** "I build ___" where the blank decodes through each discipline in its colour. */
export function RoleCycler() {
  const reduced = useReducedMotion()
  const [i, setI] = useState(0)
  const [out, setOut] = useState(ROLES[0].text)
  const raf = useRef(0)

  useEffect(() => {
    if (reduced) return
    const id = window.setInterval(() => setI((v) => (v + 1) % ROLES.length), 2800)
    return () => window.clearInterval(id)
  }, [reduced])

  useEffect(() => {
    if (reduced) return
    const target = ROLES[i].text
    const start = performance.now()
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 700)
      const n = Math.floor(p * target.length)
      let s = target.slice(0, n)
      for (let k = n; k < target.length; k++) s += target[k] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0]
      setOut(s)
      if (p < 1) raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf.current)
  }, [i, reduced])

  return (
    <p className="font-display text-[clamp(1.35rem,2.4vw,2.2rem)] leading-tight font-semibold tracking-[-0.015em] text-bone">
      <span className="sr-only">I build AI models, full-stack platforms, IoT hardware and hackathon-winning prototypes.</span>
      <span aria-hidden>
        I build{' '}
        <span className="font-mono text-[0.82em] font-medium tracking-[-0.015em] transition-colors duration-500" style={{ color: ROLES[i].color }}>
          {reduced ? ROLES[0].text : out}
        </span>
        <span className="caret ml-1 inline-block h-[0.8em] w-[0.42em] translate-y-[0.08em]" style={{ background: ROLES[i].color }} />
      </span>
    </p>
  )
}
