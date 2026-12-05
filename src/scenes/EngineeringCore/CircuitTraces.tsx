import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  NormalBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  InstancedMesh,
  Object3D,
  type MeshBasicMaterial,
  type ShaderMaterial,
} from 'three'
import { generateTraces, viaPoints, type TracePath } from './layout'
import { introPower } from '../shared/intro'
import { sceneStore } from '../shared/store'
import { surgeAge } from './actions'

const vertex = /* glsl */ `
  attribute float aDist;
  attribute float aGroup;
  attribute float aSeed;
  attribute float aKind;
  varying float vDist;
  varying float vGroup;
  varying float vSeed;
  varying float vKind;
  void main() {
    vDist = aDist; vGroup = aGroup; vSeed = aSeed; vKind = aKind;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const fragment = /* glsl */ `
  uniform float uTime;
  uniform float uPower;
  uniform float uHover;
  uniform vec3 uBase;
  uniform vec3 uPulse;
  uniform vec3 uAccent;
  uniform float uLight;
  uniform float uSurge;
  varying float vDist;
  varying float vGroup;
  varying float vSeed;
  varying float vKind;
  void main() {
    float radius = uPower * 13.0;
    float reveal = 1.0 - smoothstep(radius - 0.9, radius, vDist);
    if (reveal < 0.001) discard;
    float front = (1.0 - smoothstep(0.0, 0.7, abs(vDist - radius))) * (1.0 - step(0.999, uPower));

    float isBg = step(1.5, vKind);
    float isBus = step(0.5, vKind) * (1.0 - isBg);
    float hovered = 1.0 - step(0.5, abs(vGroup - uHover));

    float speed = (0.22 + vSeed * 0.3) * (1.0 + hovered * 1.6 + isBus * 0.6);
    float phase = fract(vDist * 0.16 - uTime * speed + vSeed * 17.0);
    float pulse = smoothstep(0.0, 0.012, phase) * (1.0 - smoothstep(0.012, 0.075, phase));
    pulse *= 1.0 - isBg * 0.7;

    float baseA = mix(0.30, 0.10, isBg) + isBus * 0.28;
    // Overclock: a bright ring racing outward from the chip.
    float sr = uSurge * 7.5;
    float surge = (1.0 - smoothstep(0.0, 0.9, abs(vDist - sr))) * (1.0 - smoothstep(0.8, 2.4, uSurge)) * step(0.0, uSurge);
    // Dark mode: light added onto a dark board.
    vec3 dCol = uBase * (1.0 + isBus * 0.8) + uPulse * pulse * (1.3 + hovered * 1.6)
             + uAccent * hovered * 0.6 + vec3(1.0, 0.97, 0.6) * (front + surge * 1.6);
    float dA = (baseA + pulse * 0.8 + hovered * 0.5 + front + surge) * reveal;
    // Light mode: ink traces printed on paper, pulses in copper.
    vec3 lCol = mix(uBase, uPulse, clamp(pulse * 1.4, 0.0, 1.0));
    lCol = mix(lCol, uAccent, hovered * 0.55);
    lCol = mix(lCol, uPulse, clamp(front + surge, 0.0, 1.0));
    float lA = clamp((baseA * 1.5 + pulse * 0.9 + hovered * 0.35 + front * 0.8 + surge) * reveal, 0.0, 1.0);
    gl_FragColor = vec4(mix(dCol, lCol, uLight), mix(dA, lA, uLight));
    #include <colorspace_fragment>
  }
`

const WIDTH: Record<number, number> = { 0: 0.026, 1: 0.034, 2: 0.02 }

function buildGeometry(traces: TracePath[]) {
  const pos: number[] = []
  const dist: number[] = []
  const group: number[] = []
  const seed: number[] = []
  const kind: number[] = []
  const index: number[] = []
  let v = 0
  const y = 0.004
  for (const t of traces) {
    const w = WIDTH[t.kind] / 2
    let acc = t.startDist
    for (let i = 0; i < t.pts.length - 1; i++) {
      const [x0, z0] = t.pts[i]
      const [x1, z1] = t.pts[i + 1]
      const len = Math.hypot(x1 - x0, z1 - z0)
      if (len < 1e-4) continue
      const dx = (x1 - x0) / len
      const dz = (z1 - z0) / len
      const nx = -dz * w
      const nz = dx * w
      // extend by half-width so joints overlap cleanly
      const ax = x0 - dx * w
      const az = z0 - dz * w
      const bx = x1 + dx * w
      const bz = z1 + dz * w
      pos.push(ax - nx, y, az - nz, ax + nx, y, az + nz, bx + nx, y, bz + nz, bx - nx, y, bz - nz)
      dist.push(acc, acc, acc + len, acc + len)
      for (let k = 0; k < 4; k++) {
        group.push(t.group)
        seed.push(t.seed)
        kind.push(t.kind)
      }
      index.push(v, v + 1, v + 2, v, v + 2, v + 3) // counter-clockwise from above
      v += 4
      acc += len
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('aDist', new BufferAttribute(new Float32Array(dist), 1))
  g.setAttribute('aGroup', new BufferAttribute(new Float32Array(group), 1))
  g.setAttribute('aSeed', new BufferAttribute(new Float32Array(seed), 1))
  g.setAttribute('aKind', new BufferAttribute(new Float32Array(kind), 1))
  g.setIndex(index)
  g.computeBoundingSphere()
  return g
}

/** All circuit traces in a single draw call; pulses, power-on wave and hover glow run in the shader. */
export function CircuitTraces({
  density = 1,
  background = 70,
  frozen = false,
  light = false,
}: {
  density?: number
  background?: number
  frozen?: boolean
  light?: boolean
}) {
  const traces = useMemo(() => generateTraces({ density, background }), [density, background])
  const geometry = useMemo(() => buildGeometry(traces), [traces])
  const vias = useMemo(() => viaPoints(traces), [traces])
  const mat = useRef<ShaderMaterial>(null)
  const viaMesh = useRef<InstancedMesh>(null)
  const viaMat = useRef<MeshBasicMaterial>(null)
  const hover = useRef(-1)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 0 },
      uHover: { value: -1 },
      uBase: { value: new Color() },
      uPulse: { value: new Color() },
      uAccent: { value: new Color() },
      uLight: { value: 0 },
      uSurge: { value: 100 },
    }),
    [],
  )

  useEffect(() => {
    uniforms.uBase.value.set(light ? '#8197C2' : '#3A5F96')
    uniforms.uPulse.value.set(light ? '#BF2A20' : '#FFF27A')
    uniforms.uAccent.value.set(light ? '#1F5BEB' : '#FFBE8A')
    uniforms.uLight.value = light ? 1 : 0
  }, [light, uniforms])

  useEffect(() => () => geometry.dispose(), [geometry])

  useEffect(() => {
    if (!viaMesh.current) return
    const o = new Object3D()
    vias.forEach(([x, z], i) => {
      o.position.set(x, 0.005, z)
      o.rotation.set(-Math.PI / 2, 0, 0)
      o.updateMatrix()
      viaMesh.current!.setMatrixAt(i, o.matrix)
    })
    viaMesh.current.instanceMatrix.needsUpdate = true
  }, [vias])

  useFrame((_, delta) => {
    const u = mat.current?.uniforms
    if (!u) return
    if (!frozen) u.uTime.value += delta
    const power = introPower()
    u.uPower.value = power
    u.uSurge.value = surgeAge()
    const target = sceneStore.get().hoveredModule ?? -1
    hover.current = target
    u.uHover.value = target
    if (viaMat.current) viaMat.current.opacity = 0.55 * Math.max(0, power * 1.4 - 0.4)
  })

  return (
    <group>
      <mesh geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={mat}
          vertexShader={vertex}
          fragmentShader={fragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={light ? NormalBlending : AdditiveBlending}
        />
      </mesh>
      <instancedMesh ref={viaMesh} args={[undefined, undefined, vias.length]} frustumCulled={false}>
        <ringGeometry args={[0.028, 0.05, 16]} />
        <meshBasicMaterial ref={viaMat} color={light ? '#1F5BEB' : '#FFE600'} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </instancedMesh>
    </group>
  )
}
