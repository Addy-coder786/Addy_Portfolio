import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float, Lightformer } from '@react-three/drei'
import { AdditiveBlending, Color, LatheGeometry, Vector2, type Group } from 'three'
import { useAdaptiveDpr } from '../shared/quality'

/** Trophy cup profile, revolved with a lathe. */
function useTrophyGeometry() {
  return useMemo(() => {
    const pts = [
      [0.0, 0.0],
      [0.42, 0.0],
      [0.42, 0.07],
      [0.3, 0.1],
      [0.13, 0.16],
      [0.08, 0.26],
      [0.07, 0.52],
      [0.13, 0.58],
      [0.07, 0.64],
      [0.09, 0.72],
      [0.2, 0.8],
      [0.34, 0.95],
      [0.42, 1.18],
      [0.45, 1.42],
      [0.47, 1.46],
      [0.43, 1.46],
      [0.41, 1.25],
      [0.33, 1.05],
      [0.18, 0.93],
      [0.0, 0.9],
    ].map(([x, y]) => new Vector2(x, y))
    return new LatheGeometry(pts, 64)
  }, [])
}

const METALS = {
  gold: { color: '#d9c38a', roughness: 0.22 },
  silver: { color: '#D8D2C6', roughness: 0.18 },
}

function Trophy({ x, metal, frozen, delay }: { x: number; metal: keyof typeof METALS; frozen: boolean; delay: number }) {
  const geometry = useTrophyGeometry()
  const group = useRef<Group>(null)
  useFrame((state, d) => {
    if (!group.current) return
    if (!frozen) group.current.rotation.y += d * 0.35
    const t = Math.min(1, Math.max(0, state.clock.elapsedTime * 0.8 - delay))
    const e = 1 - Math.pow(1 - t, 3)
    group.current.position.y = 0.55 - (1 - e) * 0.6
    group.current.scale.setScalar(0.85 + e * 0.15)
  })
  const m = METALS[metal]
  return (
    <group position={[x, 0, 0]}>
      {/* glass plinth */}
      <mesh position={[0, -0.4, 0]}>
        <boxGeometry args={[1.25, 1.1, 1.25]} />
        <meshPhysicalMaterial color="#1E4A92" metalness={0.5} roughness={0.3} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0.16, 0]}>
        <boxGeometry args={[1.3, 0.03, 1.3]} />
        <meshBasicMaterial color="#FFE600" toneMapped={false} />
      </mesh>
      {/* light cone */}
      <mesh position={[0, 1.9, 0]}>
        <coneGeometry args={[0.9, 3.4, 32, 1, true]} />
        <meshBasicMaterial color={new Color('#FFF59A')} transparent opacity={0.05} blending={AdditiveBlending} depthWrite={false} side={2} />
      </mesh>
      <Float speed={frozen ? 0 : 1.4} floatIntensity={0.25} rotationIntensity={0}>
        <group ref={group} position={[0, 0.55, 0]}>
          <mesh geometry={geometry} scale={1}>
            <meshStandardMaterial color={m.color} metalness={0.9} roughness={m.roughness + 0.08} side={2} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.46, 1.18, 0]} rotation={[0, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2]}>
              <torusGeometry args={[0.2, 0.035, 12, 32, Math.PI]} />
              <meshStandardMaterial color={m.color} metalness={0.9} roughness={m.roughness + 0.08} />
            </mesh>
          ))}
        </group>
      </Float>
    </group>
  )
}

/** Three illuminated trophies for the headline wins. Lazy-loaded. */
export default function TrophyVault({
  active,
  reduced,
  metals,
}: {
  active: boolean
  reduced: boolean
  metals: ('gold' | 'silver')[]
}) {
  const spacing = 3.1
  const [dpr, monitor] = useAdaptiveDpr('high')
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={dpr}
      camera={{ position: [0, 1.25, 8.2], fov: 34 }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden
      onCreated={({ camera }) => camera.lookAt(0, 0.75, 0)}
    >
      {monitor}
      <ambientLight intensity={0.5} />
      <directionalLight position={[0, 3, 8]} intensity={1.2} color="#F4F7FF" />
      {metals.map((_, i) => (
        <spotLight
          key={i}
          position={[(i - (metals.length - 1) / 2) * spacing, 5, 1.5]}
          angle={0.35}
          penumbra={0.8}
          intensity={40}
          color="#F4F7FF"
        />
      ))}
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, -2]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={1.8} position={[0, 1.5, 7]} scale={[14, 4, 1]} color="#F7F9FF" />
        <Lightformer form="rect" intensity={1.6} position={[-5, 2, 3]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} color="#FFF59A" />
        <Lightformer form="rect" intensity={1.6} position={[5, 2, 3]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} color="#FFBE8A" />
      </Environment>
      {metals.map((metal, i) => (
        <Trophy key={i} x={(i - (metals.length - 1) / 2) * spacing} metal={metal} frozen={reduced} delay={i * 0.25} />
      ))}
    </Canvas>
  )
}
