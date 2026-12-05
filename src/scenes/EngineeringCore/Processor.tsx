import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { AdditiveBlending, Color, NormalBlending, InstancedMesh, Object3D, type MeshBasicMaterial, type PointLight, type ShaderMaterial } from 'three'
import { createCanvasTexture } from '../shared/canvasTexture'
import { introPower } from '../shared/intro'
import { CHIP_HALF } from './layout'
import { overclock, surgeAge } from './actions'
import { sceneStore } from '../shared/store'

function drawLabel(ctx: CanvasRenderingContext2D) {
  const s = ctx.canvas.width
  ctx.fillStyle = 'rgba(14, 26, 51, 0.78)'
  ctx.textBaseline = 'alphabetic'
  // pin-1 marker
  ctx.beginPath()
  ctx.moveTo(70, 70)
  ctx.lineTo(130, 70)
  ctx.lineTo(70, 130)
  ctx.closePath()
  ctx.fill()
  ctx.font = `600 ${s * 0.095}px "JetBrains Mono", ui-monospace, monospace`
  ctx.fillText('ADNAN', 80, s * 0.5)
  ctx.fillText('SHAIKH', 80, s * 0.61)
  ctx.font = `500 ${s * 0.032}px "JetBrains Mono", ui-monospace, monospace`
  ctx.fillStyle = 'rgba(14, 26, 51, 0.62)'
  ctx.fillText('AS-01 · ENGINEERING CORE', 82, s * 0.71)
  ctx.fillText('PUNE · IN · 2026', 82, s * 0.76)
  ctx.font = `500 ${s * 0.026}px "JetBrains Mono", ui-monospace, monospace`
  ctx.fillText('FULL-STACK · APPLIED ML · IoT', 82, s * 0.86)
  ctx.strokeStyle = 'rgba(14, 26, 51, 0.35)'
  ctx.lineWidth = 3
  ctx.strokeRect(40, 40, s - 80, s - 80)
}

const glowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
const glowFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uLight;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = pow(max(0.0, 1.0 - d), 2.4) * 0.8;
    a *= uIntensity;
    gl_FragColor = vec4(mix(uColor * a, uColor, uLight), a * (1.0 - uLight * 0.45));
    #include <colorspace_fragment>
  }
`

function Pins() {
  const ref = useRef<InstancedMesh>(null)
  const perSide = 16
  const count = perSide * 4
  useEffect(() => {
    const o = new Object3D()
    let i = 0
    for (const [nx, nz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      for (let k = 0; k < perSide; k++) {
        const t = -0.86 + (1.72 * k) / (perSide - 1)
        o.position.set(nx * (CHIP_HALF + 0.06) + -nz * t, 0.012, nz * (CHIP_HALF + 0.06) + nx * t)
        o.rotation.set(0, nx !== 0 ? 0 : Math.PI / 2, 0)
        o.updateMatrix()
        ref.current!.setMatrixAt(i++, o.matrix)
      }
    }
    ref.current!.instanceMatrix.needsUpdate = true
  }, [count])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <boxGeometry args={[0.14, 0.022, 0.05]} />
      <meshStandardMaterial color="#BFC6D2" metalness={1} roughness={0.35} />
    </instancedMesh>
  )
}

/** The central processor: substrate, pins, nickel heat-spreader with engraved label, and a glowing seam. */
export function Processor({ light = false }: { light?: boolean }) {
  const label = useMemo(() => createCanvasTexture(1024, 1024, drawLabel), [])
  const seam = useRef<MeshBasicMaterial>(null)
  const glow = useRef<ShaderMaterial>(null)
  const lamp = useRef<PointLight>(null)
  const glowUniforms = useMemo(() => ({ uColor: { value: new Color('#FFE600') }, uIntensity: { value: 0 }, uLight: { value: 0 } }), [])
  useEffect(() => {
    glowUniforms.uColor.value.set(light ? '#FFD400' : '#FFE600')
    glowUniforms.uLight.value = light ? 1 : 0
  }, [light, glowUniforms])

  useEffect(() => () => label.dispose(), [label])

  useFrame((state) => {
    const p = introPower()
    const breathe = 0.85 + Math.sin(state.clock.elapsedTime * 1.4) * 0.15
    const age = surgeAge()
    const boost = age >= 0 ? Math.exp(-age * 2.2) : 0
    if (seam.current) seam.current.opacity = Math.min(1, p * 1.6 * breathe + boost)
    if (glow.current) glow.current.uniforms.uIntensity.value = p * (0.75 + breathe * 0.25) + boost * 1.6
    if (lamp.current) lamp.current.intensity = p * 6 * breathe + boost * 30
  })

  return (
    <group
      onClick={(e) => {
        if (!sceneStore.get().explore) return
        e.stopPropagation()
        overclock()
      }}
      onPointerOver={() => {
        if (sceneStore.get().explore) document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = ''
      }}
    >
      {/* under-glow on the board */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.003} raycast={() => null}>
        <planeGeometry args={[7, 7]} />
        <shaderMaterial
          ref={glow}
          vertexShader={glowVertex}
          fragmentShader={glowFragment}
          uniforms={glowUniforms}
          transparent
          depthWrite={false}
          blending={light ? NormalBlending : AdditiveBlending}
        />
      </mesh>
      <pointLight ref={lamp} position={[0, 0.9, 0]} color="#FFE600" distance={6} intensity={0} />

      <Pins />
      {/* substrate */}
      <RoundedBox args={[CHIP_HALF * 2, 0.12, CHIP_HALF * 2]} radius={0.035} smoothness={3} position={[0, 0.06, 0]}>
        <meshStandardMaterial color="#101D38" metalness={0.35} roughness={0.55} />
      </RoundedBox>
      {/* glowing seam between substrate and heat-spreader */}
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 4]} position-y={0.124}>
        <ringGeometry args={[0.76 * Math.SQRT2, 0.8 * Math.SQRT2, 4, 1]} />
        <meshBasicMaterial ref={seam} color="#FFF59A" transparent opacity={0} toneMapped={false} />
      </mesh>
      {/* heat-spreader */}
      <RoundedBox args={[1.44, 0.12, 1.44]} radius={0.045} smoothness={4} position={[0, 0.18, 0]}>
        <meshStandardMaterial color="#DDE2EA" metalness={1} roughness={0.3} />
      </RoundedBox>
      <mesh rotation-x={-Math.PI / 2} position-y={0.2405}>
        <planeGeometry args={[1.3, 1.3]} />
        <meshBasicMaterial map={label} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}
