import { useSyncExternalStore } from 'react'

/** Small shared UI store bridging the DOM and the 3D scenes. */
interface SceneState {
  hoveredModule: number | null
  explore: boolean
  /** Explore mode: module the camera has flown to (0-3), or null while orbiting. */
  inspect: number | null
  /** Explore mission progress: modules inspected (0-3) and 4 = processor overclocked. */
  mapped: number[]
  introDone: boolean
  activeCluster: string
  activeProject: string | null
}

let state: SceneState = {
  hoveredModule: null,
  explore: false,
  inspect: null,
  mapped: [],
  introDone: false,
  activeCluster: 'programming',
  activeProject: null,
}
const listeners = new Set<() => void>()

export const sceneStore = {
  get: () => state,
  set(patch: Partial<SceneState>) {
    state = { ...state, ...patch }
    listeners.forEach((l) => l())
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}

export function useSceneStore<T>(selector: (s: SceneState) => T): T {
  return useSyncExternalStore(sceneStore.subscribe, () => selector(state), () => selector(state))
}

/** Per-frame values written by GSAP/DOM and read inside useFrame (no React renders). */
export const heroMotion = {
  /** 0 → 1 while the hero is scrolled through. */
  progress: 0,
  /** Seconds (performance.now) when the power-on began; -Infinity until it starts. */
  powerStart: Number.NEGATIVE_INFINITY,
  /** performance.now() seconds of the last overclock surge (Explore mode). */
  surge: -100,
}

/** DOM label elements for the hero modules; positioned each frame by the 3D scene. */
export const moduleLabelEls: (HTMLElement | null)[] = []

/** DOM label anchors for the skill clusters; positioned each frame by the constellation scene. */
export const clusterLabelEls: (HTMLElement | null)[] = []
