import { useState } from 'react'
import { PerformanceMonitor } from '@react-three/drei'
import type { Tier } from '../../hooks/useDeviceTier'

/** Highest pixel ratio each tier renders at. Phones have 2-3x screens; rendering at that is all fill cost. */
export const MAX_DPR: Record<Tier, number> = { high: 1.75, mid: 1.25, low: 1 }

/**
 * Pixel ratio that adapts to the device: it starts at the tier's cap and steps down when the
 * frame rate drops (and back up when it recovers). Render the returned monitor inside the Canvas.
 */
export function useAdaptiveDpr(tier: Tier) {
  const max = MAX_DPR[tier]
  const [dpr, setDpr] = useState(max)
  const monitor = (
    <PerformanceMonitor
      flipflops={3}
      onDecline={() => setDpr((d) => Math.max(1, +(d - 0.25).toFixed(2)))}
      onIncline={() => setDpr((d) => Math.min(max, +(d + 0.25).toFixed(2)))}
      onFallback={() => setDpr(1)}
    />
  )
  return [dpr, monitor] as const
}
