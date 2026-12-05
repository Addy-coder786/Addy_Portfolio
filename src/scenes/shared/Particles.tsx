import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { AdditiveBlending, Color, NormalBlending, type ShaderMaterial } from 'three'

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform float uHeight;
  attribute float aScale;
  attribute float aSpeed;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.y = mod(p.y + uTime * aSpeed, uHeight) + 0.1;
    p.x += sin(uTime * 0.25 + position.z * 1.7) * 0.18;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * uPixelRatio * (10.0 / -mv.z);
    vAlpha = smoothstep(0.1, 0.9, p.y) * (1.0 - smoothstep(uHeight - 1.2, uHeight, p.y));
  }
`
const fragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, a * a * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`

/** Slow drifting dust motes. One draw call; motion lives in the vertex shader. */
export function Particles({
  count = 500,
  spread = [22, 16] as [number, number],
  height = 5,
  color = '#FFF59A',
  size = 2.2,
  opacity = 0.7,
  frozen = false,
  additive = true,
}: {
  count?: number
  spread?: [number, number]
  height?: number
  color?: string
  size?: number
  opacity?: number
  frozen?: boolean
  /** Additive glow for dark backgrounds; plain blending for light ones. */
  additive?: boolean
}) {
  const material = useRef<ShaderMaterial>(null)
  const dpr = useThree((s) => s.viewport.dpr)
  const { positions, scales, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const scales = new Float32Array(count)
    const speeds = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * spread[0]
      positions[i * 3 + 1] = Math.random() * height
      positions[i * 3 + 2] = (Math.random() - 0.5) * spread[1]
      scales[i] = 0.4 + Math.random() * 1.2
      speeds[i] = 0.04 + Math.random() * 0.12
    }
    return { positions, scales, speeds }
  }, [count, spread, height])
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uSize: { value: size },
      uHeight: { value: height },
      uColor: { value: new Color(color) },
      uOpacity: { value: opacity },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  useEffect(() => {
    uniforms.uColor.value.set(color)
    uniforms.uOpacity.value = opacity
  }, [color, opacity, uniforms])
  useFrame((_, delta) => {
    if (!material.current) return
    if (!frozen) material.current.uniforms.uTime.value += delta
    material.current.uniforms.uPixelRatio.value = dpr
  })
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
        <bufferAttribute attach="attributes-aSpeed" args={[speeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={additive ? AdditiveBlending : NormalBlending}
      />
    </points>
  )
}
