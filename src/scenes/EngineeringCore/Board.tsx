import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, type ShaderMaterial } from 'three'
import { introPower } from '../shared/intro'

const vertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`
const fragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uLine;
  uniform vec3 uBg;
  uniform vec3 uGlow;
  uniform float uPower;
  varying vec3 vWorld;
  float grid(vec2 p, float s) {
    vec2 g = abs(fract(p / s - 0.5) - 0.5) * s;
    vec2 fw = fwidth(p);
    vec2 l = 1.0 - smoothstep(vec2(0.0), fw * 1.2, g);
    return max(l.x, l.y);
  }
  void main() {
    vec2 p = vWorld.xz;
    float r = length(p);
    float g = grid(p, 0.5) * 0.25 + grid(p, 2.5) * 0.55;
    vec3 col = mix(uColor, uLine, clamp(g * (0.35 + 0.65 * uPower), 0.0, 1.0));
    col += uGlow * exp(-r * 0.5) * uPower;
    col = mix(uBg, col, smoothstep(15.0, 4.5, r));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

const PALETTE = {
  dark: { color: '#2B59A6', line: '#4C76BC', bg: '#24509C', glow: [0.16, 0.14, 0.0] },
  light: { color: '#EEF0F4', line: '#B9C8E4', bg: '#F7F6F2', glow: [0.0, -0.01, -0.08] },
} as const

/** The motherboard: a plane with a fine engineering grid that fades into the page colour. */
export function Board({ light = false }: { light?: boolean }) {
  const mat = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      uColor: { value: new Color() },
      uLine: { value: new Color() },
      uBg: { value: new Color() },
      uGlow: { value: new Color() },
      uPower: { value: 0 },
    }),
    [],
  )
  useEffect(() => {
    const p = PALETTE[light ? 'light' : 'dark']
    uniforms.uColor.value.set(p.color)
    uniforms.uLine.value.set(p.line)
    uniforms.uBg.value.set(p.bg)
    uniforms.uGlow.value.setRGB(p.glow[0], p.glow[1], p.glow[2])
  }, [light, uniforms])
  useFrame(() => {
    if (mat.current) mat.current.uniforms.uPower.value = introPower()
  })
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.002}>
      <planeGeometry args={[34, 34]} />
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
    </mesh>
  )
}
