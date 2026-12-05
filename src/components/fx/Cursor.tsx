import { useEffect, useRef, useState } from 'react'
import { useIsDesktopPointer } from '../../hooks/useDeviceTier'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../utils/cn'

/**
 * Two-part cursor: a dot that tracks the pointer exactly and a ring that trails it.
 * Over [data-cursor] elements the ring grows and shows the attribute's text ("Open", "Drag"...).
 * Over links and buttons it grows without a label. Desktop pointers only; off for reduced motion.
 */
export function Cursor() {
  const desktop = useIsDesktopPointer()
  const reduced = useReducedMotion()
  const enabled = desktop && !reduced
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('')
  const [mode, setMode] = useState<'idle' | 'link' | 'label' | 'text'>('idle')
  const [hidden, setHidden] = useState(true)
  const [down, setDown] = useState(false)

  useEffect(() => {
    if (!enabled) return
    document.documentElement.classList.add('has-cursor')
    const pos = { x: -100, y: -100 }
    const lag = { x: -100, y: -100 }
    let raf = 0

    const tick = () => {
      lag.x += (pos.x - lag.x) * 0.2
      lag.y += (pos.y - lag.y) * 0.2
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
      if (ring.current) ring.current.style.transform = `translate3d(${lag.x}px, ${lag.y}px, 0)`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pos.x = e.clientX
      pos.y = e.clientY
      setHidden(false)
      const t = e.target as HTMLElement | null
      const labelled = t?.closest<HTMLElement>('[data-cursor]')
      if (labelled) {
        setMode('label')
        setLabel(labelled.dataset.cursor ?? '')
        return
      }
      if (t?.closest('a, button, [role="tab"], label, select')) {
        setMode('link')
        return
      }
      if (t?.closest('input, textarea')) {
        setMode('text')
        return
      }
      setMode('idle')
    }
    const onLeave = () => setHidden(true)
    const onDown = () => setDown(true)
    const onUp = () => setDown(false)

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div aria-hidden className={cn('pointer-events-none fixed inset-0 z-[120] transition-opacity duration-300', hidden && 'opacity-0')}>
      <div ref={ring} className="absolute left-0 top-0 will-change-transform">
        <div
          className={cn(
            'grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition-[width,height,background-color,border-color] duration-300 ease-[var(--ease-out-expo)]',
            mode === 'label' && 'size-24 bg-brass text-void',
            mode === 'link' && 'size-14 border border-brass bg-brass/10',
            mode === 'idle' && 'size-9 border border-bone/40',
            mode === 'text' && 'size-2',
            down && 'scale-90',
          )}
        >
          {mode === 'label' && (
            <span className="font-mono text-[0.62rem] font-bold tracking-[0.14em] uppercase">{label}</span>
          )}
        </div>
      </div>
      <div ref={dot} className="absolute left-0 top-0 will-change-transform">
        <div
          className={cn(
            'size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brass transition-opacity',
            mode === 'label' && 'opacity-0',
          )}
        />
      </div>
    </div>
  )
}
