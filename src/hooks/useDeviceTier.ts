import { useSyncExternalStore } from 'react'
import { hasWebGL } from '../utils/webgl'

/**
 * high: desktop, full 3D · mid: tablet / phone, simplified 3D · low: static fallbacks.
 * `?lite` forces the low tier for testing.
 */
export type Tier = 'high' | 'mid' | 'low'

function detect(): Tier {
  if (typeof window === 'undefined') return 'low'
  if (new URLSearchParams(window.location.search).has('lite')) return 'low'
  if (!hasWebGL()) return 'low'
  const nav = navigator as Navigator & { deviceMemory?: number }
  const cores = nav.hardwareConcurrency ?? 4
  const memory = nav.deviceMemory ?? 4
  if (cores <= 2 || memory <= 2) return 'low'
  const coarse = window.matchMedia('(pointer: coarse)').matches
  if (window.innerWidth < 1024 || coarse) return 'mid'
  return 'high'
}

let tier: Tier | null = null
function subscribe(cb: () => void) {
  let t: number | undefined
  const onResize = () => {
    window.clearTimeout(t)
    t = window.setTimeout(() => {
      const next = detect()
      if (next !== tier) {
        tier = next
        cb()
      }
    }, 250)
  }
  window.addEventListener('resize', onResize)
  return () => window.removeEventListener('resize', onResize)
}

export function useDeviceTier(): Tier {
  return useSyncExternalStore(
    subscribe,
    () => (tier ??= detect()),
    () => 'low',
  )
}

export function useIsDesktopPointer(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)')
      mql.addEventListener('change', cb)
      return () => mql.removeEventListener('change', cb)
    },
    () => window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)').matches,
    () => false,
  )
}
