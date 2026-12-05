import { CanvasTexture, SRGBColorSpace } from 'three'

/** Draws to a 2D canvas and wraps it as a texture; redraws once web fonts are ready. */
export function createCanvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  const paint = () => {
    ctx.clearRect(0, 0, width, height)
    draw(ctx)
    texture.needsUpdate = true
  }
  paint()
  document.fonts?.ready.then(paint).catch(() => {})
  return texture
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}
