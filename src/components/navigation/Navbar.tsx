import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FileText, Menu, X } from 'lucide-react'
import { navItems, links, profile } from '../../data/portfolioData'
import type { Theme } from '../../data/types'
import { scrollToId, startScroll, stopScroll } from '../../lib/scroll'
import { useSceneStore } from '../../scenes/shared/store'
import { cn } from '../../utils/cn'
import { ThemeToggle } from '../ui/ThemeToggle'
import { Logo } from './Logo'

const PROBE = 34

/** Floating nav that switches between glass-dark and clean-light based on the section beneath it. */
export function Navbar() {
  const [theme, setTheme] = useState<Theme>('dark')
  const [active, setActive] = useState('home')
  const [open, setOpen] = useState(false)
  const introDone = useSceneStore((s) => s.introDone)
  const explore = useSceneStore((s) => s.explore)
  const menuButton = useRef<HTMLButtonElement>(null)
  const firstLink = useRef<HTMLAnchorElement>(null)
  const menu = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      let nextTheme: Theme = 'dark'
      document.querySelectorAll<HTMLElement>('[data-theme]').forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.top <= PROBE && r.bottom > PROBE) nextTheme = el.dataset.theme as Theme
      })
      let nextActive = 'home'
      document.querySelectorAll<HTMLElement>('[data-nav]').forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.top <= window.innerHeight * 0.4 && r.bottom > window.innerHeight * 0.4) nextActive = el.dataset.nav!
      })
      setTheme(nextTheme)
      setActive(nextActive)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Mobile menu: lock scroll, close on Escape, manage focus.
  useEffect(() => {
    if (!open) return
    const trigger = menuButton.current
    stopScroll()
    document.documentElement.style.overflow = 'hidden'
    firstLink.current?.focus()
    // The page behind the menu is inert: no focus, no taps, hidden from screen readers.
    const behind = [document.getElementById('main'), document.querySelector('footer')].filter((el): el is HTMLElement => !!el)
    behind.forEach((el) => el.setAttribute('inert', ''))
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return setOpen(false)
      if (e.key !== 'Tab') return
      // Keep Tab inside the menu and its close button.
      const items = [trigger, ...(menu.current?.querySelectorAll<HTMLElement>('a[href]') ?? [])].filter((el): el is HTMLElement => !!el)
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      behind.forEach((el) => el.removeAttribute('inert'))
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
      startScroll()
      trigger?.focus()
    }
  }, [open])

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    // Wait one frame so the menu's scroll lock is released first.
    requestAnimationFrame(() => scrollToId(id))
  }

  const dark = theme === 'dark'
  const hidden = !introDone || explore

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-4 z-[80] -translate-y-24 rounded-full bg-brass px-4 py-2 text-sm font-semibold text-void focus:translate-y-0"
      >
        Skip to content
      </a>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[env(safe-area-inset-top)] transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)]',
          hidden ? 'pointer-events-none -translate-y-6 opacity-0' : 'opacity-100',
        )}
      >
        <nav
          aria-label="Primary"
          className={cn(
            'mx-auto mt-3 flex h-14 w-[calc(100%-1.5rem)] max-w-[1320px] items-center justify-between rounded-full border pl-4 pr-2 backdrop-blur-xl transition-colors duration-500 sm:mt-4 sm:pl-5',
            dark
              ? 'border-white/10 bg-void/55 text-bone'
              : 'border-void/10 bg-bone/85 text-void shadow-[0_8px_30px_-12px_rgba(10,20,45,0.3)]',
          )}
        >
          <a href="#home" onClick={go('home')} aria-label={`${profile.name}, back to top`} className="flex h-11 items-center rounded-full">
            <Logo />
          </a>

          <ul className="hidden items-center gap-0.5 lg:flex">
            {navItems.map((item) => {
              const isActive = active === item.id
              return (
                <li key={item.id} className="relative">
                  <a
                    href={`#${item.id}`}
                    onClick={go(item.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={cn(
                      'relative z-10 block rounded-full px-3.5 py-2 pointer-coarse:py-3.5 font-mono text-[0.68rem] tracking-[0.14em] uppercase transition-colors duration-300',
                      isActive
                        ? dark
                          ? 'text-bone'
                          : 'text-void'
                        : dark
                          ? 'text-bone/85 hover:text-bone'
                          : 'text-void/85 hover:text-void',
                    )}
                  >
                    {item.label}
                  </a>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active"
                      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                      className={cn('absolute inset-0 rounded-full', dark ? 'bg-white/10' : 'bg-void/[0.08]')}
                    >
                      <span className="absolute left-1/2 top-1 size-1 -translate-x-1/2 rounded-full bg-brass" />
                    </motion.span>
                  )}
                </li>
              )
            })}
          </ul>

          <div className="flex items-center gap-2">
            <ThemeToggle className={dark ? 'bg-white/10 text-bone hover:bg-white/15' : 'bg-void/[0.08] text-void hover:bg-void/[0.14]'} />
            <a
              href={profile.resumeUrl}
              target="_blank" rel="noopener noreferrer"
              className={cn(
                'hidden h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors sm:inline-flex',
                dark ? 'bg-brass text-void hover:bg-bone' : 'bg-void text-bone hover:bg-graphite',
              )}
            >
              <FileText className="size-4" aria-hidden />
              Resume
              <span className="sr-only">(PDF, opens in a new tab)</span>
            </a>
            <button
              ref={menuButton}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className={cn(
                'grid size-10 place-items-center rounded-full lg:hidden',
                dark ? 'bg-white/10 text-bone' : 'bg-void/[0.08] text-void',
              )}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            ref={menu}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto overscroll-contain bg-void/97 pl-[max(1.5rem,env(safe-area-inset-left))] pr-[max(1.5rem,env(safe-area-inset-right))] pb-[max(2rem,env(safe-area-inset-bottom))] pt-[calc(6rem+env(safe-area-inset-top))] backdrop-blur-xl lg:hidden"
          >
            <ul className="flex flex-col gap-1">
              {navItems.map((item, i) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + i * 0.04, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <a
                    ref={i === 0 ? firstLink : undefined}
                    href={`#${item.id}`}
                    onClick={go(item.id)}
                    className={cn(
                      'font-display flex min-h-12 items-baseline gap-4 py-1.5 text-[clamp(1.75rem,min(10vw,7.5svh),2.6rem)] leading-none font-bold tracking-[-0.02em]',
                      active === item.id ? 'text-brass' : 'text-bone/85',
                    )}
                  >
                    <span className="font-mono text-xs tracking-[0.15em] text-bone/78">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap gap-x-2 pt-8 font-mono text-xs tracking-[0.14em] text-bone/85 uppercase [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center [&>a]:px-2 [&>a:first-child]:-ml-2">
              <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="hover:text-brass">Resume<span className="sr-only"> (PDF, opens in a new tab)</span></a>
              <a href={links.email} className="hover:text-brass">Email</a>
              <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-brass">LinkedIn</a>
              <a href={links.github} target="_blank" rel="noopener noreferrer" className="hover:text-brass">GitHub</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
