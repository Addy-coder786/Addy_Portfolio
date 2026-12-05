import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float, Lightformer, RoundedBox } from '@react-three/drei'
import { ExtrudeGeometry, Shape, type Group } from 'three'
import { Particles } from '../shared/Particles'
import type { Tier } from '../../hooks/useDeviceTier'
import { useAdaptiveDpr } from '../shared/quality'

/** Extruded lightning bolt, centred. */
function useBolt() {
  return useMemo(() => {
    const s = new Shape()
    s.moveTo(0.35, 1.25)
    s.lineTo(-0.62, -0.08)
    s.lineTo(-0.04, -0.08)
    s.lineTo(-0.38, -1.25)
    s.lineTo(0.62, 0.12)
    s.lineTo(0.04, 0.12)
    s.closePath()
    const g = new ExtrudeGeometry(s, { depth: 0.28, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4 })
    g.center()
    return g
  }, [])
}

function Emblem({ frozen }: { frozen: boolean }) {
  const bolt = useBolt()
  const rings = useRef<Group>(null)
  const core = useRef<Group>(null)
  useFrame((state, d) => {
    if (frozen) return
    if (core.current) core.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.5
    if (rings.current) {
      rings.current.children.forEach((r, i) => {
        r.rotation.z += d * (0.15 + i * 0.08) * (i % 2 ? -1 : 1)
      })
    }
  })
  return (
    <group>
      <Float speed={frozen ? 0 : 1.2} floatIntensity={0.4} rotationIntensity={0.15}>
        <group ref={core}>
          <mesh geometry={bolt}>
            <meshPhysicalMaterial color="#FFE600" metalness={0.6} roughness={0.18} clearcoat={1} emissive="#6B5F00" emissiveIntensity={0.45} />
          </mesh>
          {/* chip frame behind the bolt */}
          <RoundedBox args={[2.2, 2.2, 0.1]} radius={0.12} smoothness={4} position={[0, 0, -0.36]}>
            <meshPhysicalMaterial color="#1A3E80" metalness={0.7} roughness={0.25} clearcoat={1} />
          </RoundedBox>
          <mesh position={[0, 0, -0.3]} rotation-z={Math.PI / 4}>
            <ringGeometry args={[1.42, 1.47, 4, 1]} />
            <meshBasicMaterial color="#FFF59A" toneMapped={false} />
          </mesh>
        </group>
      </Float>
      <group ref={rings} rotation={[1.15, 0, 0]}>
        {[2.1, 2.55, 3.0].map((r, i) => (
          <group key={r}>
            <mesh>
              <torusGeometry args={[r, 0.006, 8, 160]} />
              <meshBasicMaterial color={i === 1 ? '#FFBE8A' : '#FFE600'} transparent opacity={0.6} toneMapped={false} />
            </mesh>
            {Array.from({ length: 2 }, (_, k) => {
              const a = (k / 2) * Math.PI * 2 + i
              return (
                <mesh key={k} position={[Math.cos(a) * r, Math.sin(a) * r, 0]}>
                  <sphereGeometry args={[0.05, 16, 16]} />
                  <meshBasicMaterial color="#F4F7FF" toneMapped={false} />
                </mesh>
              )
            })}
          </group>
        ))}
      </group>
    </group>
  )
}

/** Team Bit Flare emblem: a lightning core inside a chip, wrapped in orbit rings. Lazy-loaded. */
export default function BitFlareEmblem({ active, reduced, tier }: { active: boolean; reduced: boolean; tier: Tier }) {
  const [dpr, monitor] = useAdaptiveDpr(tier)
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={dpr} camera={{ position: [0, 0, 7.2], fov: 40 }} gl={{ alpha: true, antialias: true }} aria-hidden>
      {monitor}
      <ambientLight intensity={0.4} />
      <pointLight position={[2, 3, 4]} intensity={30} color="#F4F7FF" />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.5} position={[0, 4, 3]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[-4, 0, 2]} rotation-y={Math.PI / 2} scale={[4, 4, 1]} color="#FFBE8A" />
      </Environment>
      <Emblem frozen={reduced} />
      <group position={[0, -2.5, 0]}>
        <Particles count={tier === 'high' ? 160 : 70} spread={[9, 4]} height={5} size={1.6} opacity={0.6} frozen={reduced} />
      </group>
    </Canvas>
  )
}
