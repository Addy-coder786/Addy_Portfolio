import type { RefObject } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import type { Tier } from '../../hooks/useDeviceTier'
import { useColorMode } from '../../lib/colorMode'
import { Particles } from '../shared/Particles'
import { Board } from './Board'
import { CircuitTraces } from './CircuitTraces'
import { Processor } from './Processor'
import { Modules } from './Modules'
import { CodePanels } from './CodePanels'
import { CameraRig } from './CameraRig'
import { useAdaptiveDpr } from '../shared/quality'

/** Hero scene: a floating motherboard with the processor at its heart. Lazy-loaded. */
export default function EngineeringCore({
  active,
  tier,
  reduced,
  eventSource,
}: {
  active: boolean
  tier: Tier
  reduced: boolean
  eventSource: RefObject<HTMLElement | null>
}) {
  const high = tier === 'high'
  const light = useColorMode() === 'light'
  const bg = light ? '#F7F6F2' : '#24509C'
  const [dpr, monitor] = useAdaptiveDpr(tier)
  return (
    <Canvas
      className="!absolute inset-0"
      frameloop={active ? 'always' : 'never'}
      dpr={dpr}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      camera={{ fov: 34, near: 0.1, far: 60, position: [0.45, 1.05, 2.15] }}
      eventSource={eventSource as RefObject<HTMLElement>}
      eventPrefix="client"
      aria-hidden
    >
      {monitor}
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 10, 26]} />
      <ambientLight intensity={light ? 0.8 : 0.35} />
      <directionalLight position={[4, 8, 5]} intensity={1.1} color="#F4F7FF" />
      <Environment resolution={high ? 128 : 64} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 6, -4]} scale={[12, 2, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={1.4} position={[-6, 3, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} color="#FFF59A" />
        <Lightformer form="rect" intensity={1.2} position={[6, 2, 3]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} color="#FFBE8A" />
        <Lightformer form="circle" intensity={1.5} position={[0, 8, 4]} scale={4} />
      </Environment>

      <Board light={light} />
      <CircuitTraces density={high ? 1 : 0.75} background={high ? 80 : 36} frozen={reduced} light={light} />
      <Processor light={light} />
      <Modules />
      {high && <CodePanels frozen={reduced} light={light} />}
      <Particles
        count={high ? 650 : 120}
        frozen={reduced}
        color={light ? '#1F5BEB' : '#FFF59A'}
        opacity={light ? 0.45 : 0.55}
        additive={!light}
      />
      <CameraRig reduced={reduced} />
    </Canvas>
  )
}
