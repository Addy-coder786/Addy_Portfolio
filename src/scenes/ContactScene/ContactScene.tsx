import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { AdditiveBlending, type Group, type Mesh, type MeshBasicMaterial } from 'three'
import { Particles } from '../shared/Particles'
import { useAdaptiveDpr } from '../shared/quality'

function Terminal({ frozen }: { frozen: boolean }) {
  const rings = useRef<Group>(null)
  const pulse = useRef<Mesh>(null)
  const pulseMat = useRef<MeshBasicMaterial>(null)
  const start = useRef<number | null>(null)

  useFrame((state, d) => {
    const t = state.clock.elapsedTime
    if (start.current === null) start.current = t
    const on = Math.min(1, (t - start.current) / 1.6) // activation ramp when first shown
    if (rings.current) {
      rings.current.children.forEach((r, i) => {
        if (!frozen) {
          r.rotation.x += d * (0.12 + i * 0.05) * (i % 2 ? 1 : -1)
          r.rotation.y += d * (0.08 + i * 0.04)
        }
        r.scale.setScalar(0.6 + on * 0.4)
      })
    }
    if (pulse.current && pulseMat.current) {
      const p = frozen ? 0.5 : (t * 0.45) % 1
      pulse.current.scale.setScalar(0.8 + p * 4)
      pulseMat.current.opacity = (1 - p) * 0.35 * on
    }
  })

  return (
    <group>
      <group ref={rings}>
        {[1.3, 1.75, 2.25, 2.8].map((r, i) => (
          <mesh key={r} rotation={[i * 0.6, i * 0.4, 0]}>
            <torusGeometry args={[r, i === 0 ? 0.012 : 0.006, 8, 180]} />
            <meshBasicMaterial color={i % 2 ? '#FFBE8A' : '#FFE600'} transparent opacity={0.55 - i * 0.08} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <mesh>
        <icosahedronGeometry args={[0.5, 2]} />
        <meshBasicMaterial color="#FFE600" wireframe transparent opacity={0.22} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.12, 24, 24]} />
        <meshBasicMaterial color="#FFF59A" toneMapped={false} />
      </mesh>
      <mesh ref={pulse}>
        <ringGeometry args={[0.48, 0.5, 96]} />
        <meshBasicMaterial ref={pulseMat} color="#FFF59A" transparent opacity={0} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Communication terminal: a signal core inside counter-rotating rings. Lazy-loaded. */
export default function ContactScene({ active, reduced }: { active: boolean; reduced: boolean }) {
  const [dpr, monitor] = useAdaptiveDpr('high')
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={dpr} camera={{ position: [0, 0, 8], fov: 42 }} gl={{ alpha: true, antialias: true }} aria-hidden>
      {monitor}
      <group position={[0, -1.1, 0]} scale={1.25}>
        <Terminal frozen={reduced} />
      </group>
      <group position={[0, -4, -2]}>
        <Particles count={240} spread={[18, 8]} height={8} size={1.8} opacity={0.5} frozen={reduced} />
      </group>
    </Canvas>
  )
}
