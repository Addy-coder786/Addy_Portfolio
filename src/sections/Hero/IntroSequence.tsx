import { useEffect } from 'react'
import { sceneStore } from '../../scenes/shared/store'
import { startPowerOn } from '../../scenes/shared/intro'
import { useReducedMotion } from '../../hooks/useReducedMotion'

/**
 * Starts the hero's circuit power-on as soon as the page mounts. There is deliberately no
 * loading screen: the copy is readable immediately and the 3D scene powers up behind it.
 * Reduced motion skips straight to the powered-up state.
 */
export function IntroSequence() {
  const reduced = useReducedMotion()

  useEffect(() => {
    startPowerOn(reduced)
    sceneStore.set({ introDone: true })
    // Run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return null
}
