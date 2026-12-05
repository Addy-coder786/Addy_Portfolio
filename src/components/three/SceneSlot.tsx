import { Component, Suspense, useRef, type ReactNode } from 'react'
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
 * Lazy-mounts a WebGL scene when it nears the viewport and pauses it when it leaves.
 * Falls back to static content when disabled, while loading, or if the scene throws.
 */
export function SceneSlot({
  enabled,
  fallback,
  render,
  className,
  mountMargin = '400px',
}: {
  enabled: boolean
  fallback: ReactNode
  render: (active: boolean) => ReactNode
  className?: string
  mountMargin?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useInView(ref, { rootMargin: mountMargin, once: true })
  const visible = useInView(ref, { rootMargin: '80px' })

  return (
    <div ref={ref} className={cn(!/\b(absolute|fixed)\b/.test(className ?? '') && 'relative', className)}>
      {enabled && near ? (
        <SceneBoundary fallback={fallback}>
          <Suspense fallback={fallback}>{render(visible)}</Suspense>
        </SceneBoundary>
      ) : (
        fallback
      )}
    </div>
  )
}
