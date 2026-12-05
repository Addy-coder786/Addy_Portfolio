import { heroModules } from '../../data/portfolioData'
import { scrollToId } from '../../lib/scroll'
import { heroMotion, sceneStore } from '../shared/store'

/** Hero module click: optionally pre-select a skill cluster, then travel to the section. */
export function activateModule(index: number) {
  const mod = heroModules[index]
  if (!mod) return
  if (mod.cluster) sceneStore.set({ activeCluster: mod.cluster })
  sceneStore.set({ explore: false, inspect: null, hoveredModule: null })
  document.body.style.cursor = ''
  requestAnimationFrame(() => scrollToId(mod.target))
}

function mark(n: number) {
  const { mapped } = sceneStore.get()
  if (!mapped.includes(n)) sceneStore.set({ mapped: [...mapped, n] })
}

/** Explore mode: fly the camera to a module and open its spec card. */
export function inspectModule(index: number) {
  if (!heroModules[index]) return
  mark(index)
  sceneStore.set({ inspect: index })
}

/** Explore mode: send a power surge from the processor along every trace. */
export function overclock() {
  heroMotion.surge = performance.now() / 1000
  mark(4)
}

/** Seconds since the last surge (large when there has not been one). */
export function surgeAge() {
  return performance.now() / 1000 - heroMotion.surge
}

/** Module click: inspect while exploring, otherwise travel to the section. */
export function pressModule(index: number) {
  if (sceneStore.get().explore) inspectModule(index)
  else activateModule(index)
}
