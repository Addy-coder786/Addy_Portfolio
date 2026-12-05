import { useSyncExternalStore } from 'react'

/**
 * Light / dark colour mode. The mode lives on <html data-mode="…">: index.html sets it before
 * first paint (stored choice, else the system preference) and the CSS tokens follow it.
 */
export type ColorMode = 'light' | 'dark'

const KEY = 'color-mode'
const META = { dark: '#24509C', light: '#F7F6F2' } as const
const listeners = new Set<() => void>()

export function getColorMode(): ColorMode {
  return document.documentElement.dataset.mode === 'light' ? 'light' : 'dark'
}

function apply(mode: ColorMode) {
  document.documentElement.dataset.mode = mode
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META[mode])
  listeners.forEach((l) => l())
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

/** Current mode; re-renders when it changes. */
export function useColorMode(): ColorMode {
  return useSyncExternalStore(subscribe, getColorMode, () => 'dark')
}

/**
 * Switches mode and remembers the choice. Where the browser supports view transitions the new
 * theme is revealed as a circle growing out of `origin` (the toggle button).
 */
export function toggleColorMode(origin?: { x: number; y: number }) {
  const next: ColorMode = getColorMode() === 'dark' ? 'light' : 'dark'
  try {
    localStorage.setItem(KEY, next)
  } catch {
    /* private mode: the choice just won't persist */
  }
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { ready: Promise<void> }
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!doc.startViewTransition || reduced) {
    apply(next)
    return
  }
  const x = origin?.x ?? window.innerWidth - 40
  const y = origin?.y ?? 40
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  const t = doc.startViewTransition(() => apply(next))
  t.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
    .catch(() => {})
}

/** Follow the system setting live, until the visitor makes their own choice. */
export function watchSystemColorMode() {
  const mq = window.matchMedia('(prefers-color-scheme: light)')
  const onChange = () => {
    let stored: string | null = null
    try {
      stored = localStorage.getItem(KEY)
    } catch {
      /* ignore */
    }
    if (stored !== 'light' && stored !== 'dark') apply(mq.matches ? 'light' : 'dark')
  }
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}
