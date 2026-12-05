import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './App'
import { ScrollTrigger } from './lib/gsap'
import { scrollToId } from './lib/scroll'

// Start at the top (the hero power-on plays there) unless the URL names a section.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
const target = decodeURIComponent(location.hash.slice(1))
window.scrollTo(0, 0)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

/**
 * Deep links and refreshes (/#projects): jump to the section once fonts, images and the
 * pinned scroll sections have settled, because those change where the section sits.
 */
if (target && /^[\w-]+$/.test(target)) {
  const go = () => {
    if (!document.getElementById(target)) return
    ScrollTrigger.refresh()
    requestAnimationFrame(() => scrollToId(target, { immediate: true }))
  }
  const ready = document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => addEventListener('load', r, { once: true }))
  Promise.all([ready, document.fonts?.ready]).then(() => setTimeout(go, 150))
}
