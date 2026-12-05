import { useEffect } from 'react'
import { Moon, Sun } from 'lucide-react'
import { toggleColorMode, useColorMode, watchSystemColorMode } from '../../lib/colorMode'
import { cn } from '../../utils/cn'

/** Sun / moon switch. The icons swap with a quarter turn; the page re-themes from the button outward. */
export function ThemeToggle({ className }: { className?: string }) {
  const mode = useColorMode()
  const light = mode === 'light'

  useEffect(() => watchSystemColorMode(), [])

  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        toggleColorMode({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
      }}
      aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}
      title={light ? 'Dark mode' : 'Light mode'}
      className={cn('relative grid size-10 place-items-center overflow-hidden rounded-full transition-colors', className)}
    >
      <Sun
        aria-hidden
        className={cn(
          'absolute size-[1.1rem] transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)]',
          light ? 'rotate-0 opacity-100' : '-rotate-90 scale-50 opacity-0',
        )}
      />
      <Moon
        aria-hidden
        className={cn(
          'absolute size-[1.1rem] transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)]',
          light ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 opacity-100',
        )}
      />
    </button>
  )
}
