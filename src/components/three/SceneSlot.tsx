import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { useInView } from '../../hooks/useInView'
import { cn } from '../../utils/cn'

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    console.warn('[3D] Scene failed, showing static fallback.', error)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/**
 * Mounts inside the scene's Suspense boundary, so it only runs once the scene's code has
 * loaded. When the scene is on screen it waits a few frames (the first WebGL frame
 * compiles shaders) and then reports that the canvas has something to show.
 */
function FirstFrame({ active, onReady }: { active: boolean; onReady: () => void }) {
  useEffect(() => {
    if (!active) return
    let id = 0
    let frames = 3
    const tick = () => (--frames > 0 ? (id = requestAnimationFrame(tick)) : onReady())
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [active, onReady])
  return null
}

const FADE_MS = 600

/**
 * Lazy-mounts a WebGL scene when it nears the viewport and pauses it when it leaves.
 * The static fallback stays on screen until the scene has drawn, then the two cross-fade,
 * so there is no blank or flashing frame. The fallback also covers disabled, failed scenes.
 */
export function SceneSlot({
  enabled,
  fallback,
  render,
  className,
  mountMargin = '900px',
  keepAlive = true,
}: {
  enabled: boolean
  fallback: ReactNode
  render: (active: boolean) => ReactNode
  className?: string
  mountMargin?: string
  /** false: unmount the scene (freeing its WebGL context and GPU memory) once it is far off screen. */
  keepAlive?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useInView(ref, { rootMargin: mountMargin, once: true })
  const visible = useInView(ref, { rootMargin: '80px' })
  const inRange = useInView(ref, { rootMargin: '1500px 0px' })
  const [ready, setReady] = useState(false)
  const [fallbackGone, setFallbackGone] = useState(false)
  const markReady = useRef(() => setReady(true)).current
  const mounted = enabled && near && (keepAlive || inRange)

  // When the scene is released, show the fallback again so it can cross-fade back in later.
  const [wasMounted, setWasMounted] = useState(mounted)
  if (mounted !== wasMounted) {
    setWasMounted(mounted)
    if (!mounted) {
      setReady(false)
      setFallbackGone(false)
    }
  }

  // Drop the fallback once the fade has finished.
  useEffect(() => {
    if (!ready) return
    const id = window.setTimeout(() => setFallbackGone(true), FADE_MS + 50)
    return () => window.clearTimeout(id)
  }, [ready])

  return (
    <div ref={ref} className={cn(!/\b(absolute|fixed)\b/.test(className ?? '') && 'relative', className)}>
      {!fallbackGone && (
        <div
          data-scene-layer
          aria-hidden={ready || undefined}
          className="h-full transition-opacity ease-out"
          style={{ opacity: ready ? 0 : 1, transitionDuration: `${FADE_MS}ms` }}
        >
          {fallback}
        </div>
      )}
      {mounted && (
        <div
          data-scene-layer
          className="absolute inset-0 transition-opacity ease-out"
          style={{ opacity: ready ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
        >
          <SceneBoundary fallback={null}>
            <Suspense fallback={null}>
              {render(visible)}
              <FirstFrame active={visible} onReady={markReady} />
            </Suspense>
          </SceneBoundary>
        </div>
      )}
    </div>
  )
}
