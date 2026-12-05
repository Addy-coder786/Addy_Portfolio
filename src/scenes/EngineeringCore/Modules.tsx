import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { Vector3, type Group, type MeshBasicMaterial, type MeshStandardMaterial } from 'three'
import { heroModules } from '../../data/portfolioData'
import { createCanvasTexture } from '../shared/canvasTexture'
import { introPower, smoothstep } from '../shared/intro'
import { heroMotion, moduleLabelEls, sceneStore, useSceneStore } from '../shared/store'
import { MODULE_POSITIONS, MODULE_SIZE } from './layout'
import { pressModule } from './actions'

function ModuleTop({ index, color }: { index: string; color: string }) {
  const tex = useMemo(
    () =>
      createCanvasTexture(512, 352, (ctx) => {
        ctx.fillStyle = color
        ctx.globalAlpha = 0.95
        ctx.font = '700 150px "JetBrains Mono", ui-monospace, monospace'
        ctx.fillText(index, 36, 200)
        ctx.globalAlpha = 0.55
        ctx.font = '500 30px "JetBrains Mono", ui-monospace, monospace'
        ctx.fillText('MODULE', 40, 270)
        ctx.globalAlpha = 0.45
        ctx.strokeStyle = color
        ctx.lineWidth = 3
        ctx.strokeRect(14, 14, 484, 324)
      }),
    [index, color],
  )
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.063}>
      <planeGeometry args={[MODULE_SIZE[0] * 0.92, MODULE_SIZE[1] * 0.92]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

const anchor = new Vector3()

function Module({ i }: { i: number }) {
  const mod = heroModules[i]
  const [x, z] = MODULE_POSITIONS[i]
  const group = useRef<Group>(null)
  const edge = useRef<MeshBasicMaterial>(null)
  const body = useRef<MeshStandardMaterial>(null)
  const hovered = useSceneStore((s) => s.hoveredModule === i)

  useFrame((state) => {
    const p = introPower()
    const el = moduleLabelEls[i]
    const appear = smoothstep(0.35, 0.85, p)
    const t = state.clock.elapsedTime
    if (group.current) {
      group.current.position.y = 0.06 + Math.sin(t * 0.9 + i * 1.7) * 0.025 + (hovered ? 0.08 : 0)
      group.current.scale.setScalar(0.6 + appear * 0.4)
      group.current.visible = appear > 0.01
    }
    if (edge.current) edge.current.opacity = appear * (hovered ? 1 : 0.45)
    if (body.current) body.current.emissiveIntensity = hovered ? 0.5 : 0.12
    if (el) {
      // Project the label anchor to screen space and move the DOM label there.
      anchor.set(x, 0.5, z).project(state.camera)
      const sx = (anchor.x * 0.5 + 0.5) * state.size.width
      const sy = (-anchor.y * 0.5 + 0.5) * state.size.height
      const inspecting = sceneStore.get().inspect !== null
      const fade = appear * (1 - smoothstep(0.08, 0.35, heroMotion.progress)) * (anchor.z < 1 && !inspecting ? 1 : 0)
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`
      el.style.opacity = fade.toFixed(3)
      el.style.visibility = fade > 0.02 ? 'visible' : 'hidden'
      el.style.pointerEvents = fade > 0.5 ? 'auto' : 'none'
    }
  })

  const enter = () => {
    sceneStore.set({ hoveredModule: i })
    document.body.style.cursor = 'pointer'
  }
  const leave = () => {
    if (sceneStore.get().hoveredModule === i) sceneStore.set({ hoveredModule: null })
    document.body.style.cursor = ''
  }

  return (
    <group position={[x, 0, z]}>
      <group ref={group}>
        <RoundedBox
          args={[MODULE_SIZE[0], 0.1, MODULE_SIZE[1]]}
          radius={0.03}
          smoothness={2}
          onPointerOver={(e) => {
            e.stopPropagation()
            enter()
          }}
          onPointerOut={leave}
          onClick={(e) => {
            e.stopPropagation()
            pressModule(i)
          }}
        >
          <meshStandardMaterial ref={body} color="#0E1A33" emissive={mod.color} emissiveIntensity={0.12} metalness={0.5} roughness={0.4} />
        </RoundedBox>
        <mesh rotation-x={-Math.PI / 2} position-y={-0.045} scale={[MODULE_SIZE[0] + 0.08, MODULE_SIZE[1] + 0.08, 1]}>
          <planeGeometry />
          <meshBasicMaterial ref={edge} color={mod.color} transparent opacity={0} toneMapped={false} depthWrite={false} />
        </mesh>
        <ModuleTop index={mod.index} color={mod.color} />
      </group>
    </group>
  )
}

/** Four technology modules wired to the processor. Hover lights their circuits; click travels to the section. */
export function Modules() {
  return (
    <>
      {heroModules.map((m, i) => (
        <Module key={m.id} i={i} />
      ))}
    </>
  )
}
