let cached: boolean | null = null

/** True when the browser can create a WebGL context. `?webgl=0` forces the fallback for testing. */
export function hasWebGL(): boolean {
  if (cached !== null) return cached
  if (typeof window === 'undefined') return false
  if (new URLSearchParams(window.location.search).get('webgl') === '0') return (cached = false)
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    cached = !!gl
    ;(gl as WebGLRenderingContext | null)?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    cached = false
  }
  return cached
}
