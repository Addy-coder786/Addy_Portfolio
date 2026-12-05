import { heroMotion } from './store'

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

const now = () => performance.now() / 1000

/** Circuit power-on: 0 → 1 over ~2s after the terminal sequence. */
export function introPower() {
  if (!Number.isFinite(heroMotion.powerStart)) return 0
  return easeOutCubic(clamp01((now() - heroMotion.powerStart) / 2.1))
}

/** Camera pull-back: starts just after power-on begins. */
export function introPull() {
  if (!Number.isFinite(heroMotion.powerStart)) return 0
  return easeInOutCubic(clamp01((now() - heroMotion.powerStart - 0.35) / 2.6))
}

/** Start (or skip straight to the end of) the power-on sequence. */
export function startPowerOn(immediate = false) {
  if (Number.isFinite(heroMotion.powerStart) && !immediate) return
  heroMotion.powerStart = immediate ? now() - 100 : now()
}
