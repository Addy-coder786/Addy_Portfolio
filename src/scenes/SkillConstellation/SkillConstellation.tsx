import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, Line } from '@react-three/drei'
import { Vector3, type Group, type Mesh } from 'three'
import { skillClusters } from '../../data/skills'
import { clusterLabelEls, sceneStore, useSceneStore } from '../shared/store'
import { useAdaptiveDpr } from '../shared/quality'

const screen = new Vector3()

const RADIUS = 2.75

function Core({ frozen }: { frozen: boolean }) {
  const solid = useRef<Mesh>(null)
  const wire = useRef<Mesh>(null)
  useFrame((_, d) => {
    if (frozen) return
    if (solid.current) solid.current.rotation.y += d * 0.25
    if (wire.current) {
      wire.current.rotation.y -= d * 0.12
      wire.current.rotation.x += d * 0.05
    }
  })
  return (
    <group>
      <mesh ref={solid}>
        <icosahedronGeometry args={[0.8, 0]} />
        <meshPhysicalMaterial color="#1A3E80" metalness={0.6} roughness={0.22} clearcoat={1} clearcoatRoughness={0.1} emissive="#A8E6FF" emissiveIntensity={0.18} flatShading />
      </mesh>
      <mesh ref={wire}>
        <icosahedronGeometry args={[1.08, 1]} />
        <meshBasicMaterial color="#FFE600" wireframe transparent opacity={0.3} />
      </mesh>
    </group>
  )
}

function Cluster({ index, frozen }: { index: number; frozen: boolean }) {
  const cluster = skillClusters[index]
  const angle = (index / skillClusters.length) * Math.PI * 2
  const pos: [number, number, number] = [Math.cos(angle) * RADIUS, Math.sin(angle * 2) * 0.35, Math.sin(angle) * RADIUS]
  const active = useSceneStore((s) => s.activeCluster === cluster.id)
  const sats = useRef<Group>(null)
  const node = useRef<Mesh>(null)
  const satellites = useMemo(
    () =>
      cluster.skills.map((_, i) => {
        const a = (i / cluster.skills.length) * Math.PI * 2
        return { a, tilt: (i % 3) * 0.5 - 0.5, r: 0.48 + (i % 2) * 0.12 }
      }),
    [cluster.skills],
  )

  useFrame((state, d) => {
    const t = state.clock.elapsedTime
    if (sats.current && !frozen) {
      sats.current.rotation.y += d * (active ? 0.9 : 0.35)
      sats.current.rotation.z = Math.sin(t * 0.3 + index) * 0.3
    }
    if (node.current) {
      const cur = node.current.scale.x
      node.current.scale.setScalar(cur + ((active ? 1.25 : 1) - cur) * 0.12)
      // Move this cluster's DOM label (rendered by the Skills section) onto the node.
      const el = clusterLabelEls[index]
      if (el) {
        node.current.getWorldPosition(screen).project(state.camera)
        const x = (screen.x * 0.5 + 0.5) * state.size.width
        const y = (-screen.y * 0.5 + 0.5) * state.size.height
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
        el.style.zIndex = String(Math.round((1 - screen.z) * 10000))
        el.style.opacity = '1'
      }
    }
  })

  return (
    <group position={pos}>
      <Line points={[[0, 0, 0], [-pos[0], -pos[1], -pos[2]]]} color={active ? cluster.color : '#6F8DC2'} lineWidth={active ? 1.8 : 1} transparent opacity={active ? 0.9 : 0.5} dashed={!active} dashSize={0.08} gapSize={0.08} />
      <mesh
        ref={node}
        onClick={(e) => {
          e.stopPropagation()
          sceneStore.set({ activeCluster: cluster.id })
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <sphereGeometry args={[0.24, 32, 32]} />
        <meshStandardMaterial color={cluster.color} metalness={0.3} roughness={0.25} emissive={cluster.color} emissiveIntensity={active ? 0.6 : 0.15} />
      </mesh>
      <group ref={sats}>
        {satellites.map((s, i) => (
          <mesh key={i} position={[Math.cos(s.a) * s.r, s.tilt * 0.3, Math.sin(s.a) * s.r]}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshStandardMaterial color={active ? cluster.color : '#6F8DC2'} emissive={active ? cluster.color : '#000'} emissiveIntensity={active ? 0.4 : 0} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Rig({ frozen }: { frozen: boolean }) {
  const group = useRef<Group>(null)
  useFrame((state, d) => {
    if (!group.current) return
    if (!frozen) group.current.rotation.y += d * 0.06
    group.current.rotation.x = 0.32 + state.pointer.y * 0.08
    group.current.rotation.z = state.pointer.x * 0.05
  })
  const ring = useMemo(
    () => Array.from({ length: 129 }, (_, i) => {
      const a = (i / 128) * Math.PI * 2
      return [Math.cos(a) * RADIUS, 0, Math.sin(a) * RADIUS] as [number, number, number]
    }),
    [],
  )
  return (
    <group ref={group}>
      <Line points={ring} color="#3B64A8" lineWidth={1} transparent opacity={0.8} />
      <Core frozen={frozen} />
      {skillClusters.map((c, i) => (
        <Cluster key={c.id} index={i} frozen={frozen} />
      ))}
    </group>
  )
}

/** Technology constellation: a central core with five orbiting skill clusters. Lazy-loaded. */
export default function SkillConstellation({ active, reduced }: { active: boolean; reduced: boolean }) {
  const [dpr, monitor] = useAdaptiveDpr('high')
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={dpr}
      camera={{ position: [0, 1.4, 7.8], fov: 40 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ camera }) => camera.lookAt(0, -0.15, 0)}
      aria-hidden
    >
      {monitor}
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 6, 5]} intensity={1.6} />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2} position={[0, 5, -3]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1} position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} color="#E9C7FF" />
      </Environment>
      <Rig frozen={reduced} />
    </Canvas>
  )
}
