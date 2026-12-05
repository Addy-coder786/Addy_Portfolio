import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import { introPull, smoothstep } from '../shared/intro'
import { heroMotion, sceneStore, useSceneStore } from '../shared/store'
import { MODULE_POSITIONS } from './layout'
import { inspectModule, overclock, surgeAge } from './actions'

const START_POS = new Vector3(0.45, 1.05, 2.15)
const START_LOOK = new Vector3(0, 0.12, 0)
const LOOK_WIDE = new Vector3(-0.95, 0, -0.1)
const OFFSET_WIDE = new Vector3(0.9, 5.6, 11.2)
const LOOK_TALL = new Vector3(1.1, 0, 4.5)
const OFFSET_TALL = new Vector3(0, 11, 12.5)
const DIVE_POS = new Vector3(0.6, 8.2, 1.6)
const DIVE_LOOK = new Vector3(0, 0, 0)

/** A short camera tremor after an overclock surge. */
function shake(p: Vector3) {
  const age = surgeAge()
  if (age < 0 || age > 0.7) return
  const a = (0.7 - age) * 0.045
  p.x += (Math.random() - 0.5) * a
  p.y += (Math.random() - 0.5) * a
}

/**
 * Camera director: intro pull-back, pointer parallax, scroll-driven dive toward the processor,
 * and an optional free-orbit Explore mode (drag / WASD / arrows / wheel).
 */
export function CameraRig({ reduced }: { reduced: boolean }) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const explore = useSceneStore((s) => s.explore)
  const inspect = useSceneStore((s) => s.inspect)
  const look = useRef(new Vector3().copy(START_LOOK))
  const tmp = useMemo(() => ({ pos: new Vector3(), look: new Vector3(), final: new Vector3() }), [])
  const orbit = useRef({ theta: 0.08, phi: 0.95, radius: 10.5, tTheta: 0.08, tPhi: 0.95, tRadius: 10.5 })
  const keys = useRef(new Set<string>())
  const first = useRef(true)

  // Start (or resume) the orbit from wherever the camera is now, so nothing jumps.
  useEffect(() => {
    if (!explore || inspect !== null) return
    const o = orbit.current
    const rel = camera.position.clone()
    o.radius = Math.min(16, Math.max(3.6, rel.length()))
    o.tRadius = Math.max(o.radius, 8.5)
    o.theta = o.tTheta = Math.atan2(rel.x, rel.z)
    o.phi = o.tPhi = Math.min(1.38, Math.max(0.3, Math.acos(Math.min(1, Math.max(-1, rel.y / rel.length())))))
  }, [explore, inspect, camera])

  // Leaving Explore closes any open module card.
  useEffect(() => {
    if (!explore && sceneStore.get().inspect !== null) sceneStore.set({ inspect: null })
  }, [explore])

  // Explore-mode input.
  useEffect(() => {
    if (!explore) return
    const o = orbit.current
    const held = keys.current

    let dragging = false
    let lx = 0
    let ly = 0
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button, a, [data-hud]')) return
      if (sceneStore.get().inspect !== null) return
      dragging = true
      lx = e.clientX
      ly = e.clientY
    }
    const move = (e: PointerEvent) => {
      if (!dragging) return
      o.tTheta -= (e.clientX - lx) * 0.006
      o.tPhi = Math.min(1.38, Math.max(0.3, o.tPhi - (e.clientY - ly) * 0.005))
      lx = e.clientX
      ly = e.clientY
    }
    const up = () => (dragging = false)
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      if (sceneStore.get().inspect !== null) return
      o.tRadius = Math.min(16, Math.max(3.6, o.tRadius + e.deltaY * 0.008))
    }
    const kd = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (sceneStore.get().inspect !== null) sceneStore.set({ inspect: null })
        else sceneStore.set({ explore: false })
        return
      }
      if (['1', '2', '3', '4'].includes(e.key)) {
        inspectModule(Number(e.key) - 1)
        return
      }
      if (e.key === ' ' && !(e.target as HTMLElement).closest('input, textarea')) {
        e.preventDefault()
        overclock()
        return
      }
      const k = e.key.toLowerCase()
      if (['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', '+', '-', '='].includes(k)) {
        e.preventDefault()
        keys.current.add(k)
      }
    }
    const ku = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase())
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)
    return () => {
      held.clear()
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('keydown', kd)
      window.removeEventListener('keyup', ku)
    }
  }, [explore, camera])

  useFrame((state, delta) => {
    const k = 1 - Math.exp(-delta * (explore ? 6 : 4.5))

    if (explore && inspect !== null) {
      // Fly to the module: it sits left of centre, leaving room for its card on the right.
      const [mx, mz] = MODULE_POSITIONS[inspect]
      tmp.pos.set(mx + 0.9, 3.3, mz + 3.6)
      tmp.look.set(mx + 0.55, 0, mz - 0.1)
      camera.position.lerp(tmp.pos, k * 0.7)
      look.current.lerp(tmp.look, k * 0.8)
      camera.lookAt(look.current)
      shake(camera.position)
      return
    }

    if (explore) {
      const o = orbit.current
      const has = (...names: string[]) => names.some((n) => keys.current.has(n))
      if (has('a', 'arrowleft')) o.tTheta -= delta * 1.1
      if (has('d', 'arrowright')) o.tTheta += delta * 1.1
      if (has('w', 'arrowup')) o.tPhi = Math.max(0.3, o.tPhi - delta * 0.8)
      if (has('s', 'arrowdown')) o.tPhi = Math.min(1.38, o.tPhi + delta * 0.8)
      if (has('q', '-')) o.tRadius = Math.min(16, o.tRadius + delta * 5)
      if (has('e', '+', '=')) o.tRadius = Math.max(3.6, o.tRadius - delta * 5)
      o.theta += (o.tTheta - o.theta) * k
      o.phi += (o.tPhi - o.phi) * k
      o.radius += (o.tRadius - o.radius) * k
      tmp.pos.set(
        o.radius * Math.sin(o.phi) * Math.sin(o.theta),
        o.radius * Math.cos(o.phi),
        o.radius * Math.sin(o.phi) * Math.cos(o.theta),
      )
      camera.position.lerp(tmp.pos, k)
      look.current.lerp(DIVE_LOOK, k)
      camera.lookAt(look.current)
      shake(camera.position)
      return
    }

    const pull = introPull()
    const tall = size.width / size.height < 0.95
    const baseLook = tall ? LOOK_TALL : LOOK_WIDE
    tmp.final.copy(baseLook).add(tall ? OFFSET_TALL : OFFSET_WIDE)
    tmp.pos.lerpVectors(START_POS, tmp.final, pull)
    tmp.look.lerpVectors(START_LOOK, baseLook, pull)

    if (!reduced) {
      tmp.pos.x += state.pointer.x * 0.7 * pull
      tmp.pos.y += state.pointer.y * 0.4 * pull
    }

    const dive = smoothstep(0.02, 0.95, heroMotion.progress)
    tmp.pos.lerp(DIVE_POS, dive * 0.92)
    tmp.look.lerp(DIVE_LOOK, dive)

    if (first.current) {
      camera.position.copy(tmp.pos)
      look.current.copy(tmp.look)
      first.current = false
    } else {
      camera.position.lerp(tmp.pos, k)
      look.current.lerp(tmp.look, k)
    }
    camera.lookAt(look.current)
  })

  return null
}
