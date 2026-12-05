/**
 * The signal palette by name. Values are CSS variables, so they follow light / dark mode;
 * use them in inline styles. 3D scenes need real colours: use HEX (dark-mode values) there.
 */
export const TONE = {
  brass: 'var(--color-brass)',
  steel: 'var(--color-steel)',
  lilac: 'var(--color-lilac)',
  copper: 'var(--color-copper)',
  sage: 'var(--color-sage)',
  bone: 'var(--color-bone)',
} as const
export type Tone = keyof typeof TONE

/** Dark-mode hex values of the tones, for WebGL materials and data files. */
export const HEX: Record<Tone, string> = {
  brass: '#FFE600',
  steel: '#A8E6FF',
  lilac: '#E9C7FF',
  copper: '#FFBE8A',
  sage: '#B6F0A0',
  bone: '#F7F6F2',
}

const BY_HEX: Record<string, string> = Object.fromEntries(
  (Object.keys(HEX) as Tone[]).map((t) => [HEX[t].toUpperCase(), TONE[t]]),
)

/** Maps a palette hex (as stored in data files) to its theme-aware CSS variable. */
export function toneVar(hex: string) {
  return BY_HEX[hex.toUpperCase()] ?? hex
}

/** Picks a tone for a project from its category, so every card is colour-coded by discipline. */
export function projectTone(category: string): Tone {
  const c = category.toLowerCase()
  if (c.includes('iot') || c.includes('hardware') || c.includes('packaging')) return 'copper'
  if (c.startsWith('full-stack') || c.includes('real-time')) return 'steel'
  if (c.includes('geospatial') || c.startsWith('mobile')) return 'sage'
  if (c.startsWith('energy')) return 'steel'
  if (/\bai\b|\brag\b|\b3d\b/.test(c)) return 'lilac'
  return 'brass'
}

/** Any CSS colour (hex or var()) at the given opacity. */
export function alpha(color: string, a: number) {
  return `color-mix(in srgb, ${color} ${Math.round(a * 100)}%, transparent)`
}
