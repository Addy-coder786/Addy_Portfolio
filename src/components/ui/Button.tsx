import type { ReactNode, MouseEvent } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '../../utils/cn'

type Variant = 'primary' | 'secondary' | 'ghost-dark' | 'ghost-light' | 'light'

interface ButtonProps {
  children: ReactNode
  href?: string
  onClick?: (e: MouseEvent<HTMLElement>) => void
  variant?: Variant
  icon?: ReactNode
  /** Show the default arrow when no icon is given. */
  arrow?: boolean
  external?: boolean
  /** Link only: download the target (e.g. a PDF) instead of opening it. */
  download?: boolean
  className?: string
  ariaLabel?: string
  size?: 'md' | 'lg'
  type?: 'button' | 'submit'
}

const variants: Record<Variant, string> = {
  primary: 'bg-brass text-void hover:bg-bone',
  secondary: 'bg-graphite text-bone hover:bg-bone hover:text-void',
  light: 'bg-bone text-void hover:bg-brass',
  'ghost-dark': 'border border-bone/20 text-bone hover:border-brass hover:text-brass',
  'ghost-light': 'border border-void/20 text-void hover:border-void hover:bg-void hover:text-bone',
}

/** Link-or-button with a sliding arrow. Renders <a> when href is given. */
export function Button({
  children,
  href,
  onClick,
  variant = 'primary',
  icon,
  arrow = true,
  external,
  download,
  className,
  ariaLabel,
  size = 'md',
  type = 'button',
}: ButtonProps) {
  const classes = cn(
    'group/btn relative inline-flex items-center justify-center gap-2.5 rounded-full font-semibold tracking-[-0.01em] transition-[background-color,border-color,color,transform] duration-300 ease-out active:scale-[0.98] select-none whitespace-nowrap',
    size === 'lg' ? 'h-13 px-7 text-[0.95rem]' : 'h-11 px-5 text-sm',
    variants[variant],
    className,
  )
  const content = (
    <>
      {icon}
      <span>{children}</span>
      {!icon && arrow && (
        <span className="relative -mr-1 inline-flex size-4 overflow-hidden" aria-hidden>
          <ArrowUpRight className="size-4 transition-transform duration-300 group-hover/btn:-translate-y-4 group-hover/btn:translate-x-4" />
          <ArrowUpRight className="absolute size-4 -translate-x-4 translate-y-4 transition-transform duration-300 group-hover/btn:translate-x-0 group-hover/btn:translate-y-0" />
        </span>
      )}
    </>
  )
  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        className={classes}
        aria-label={ariaLabel}
        download={download || undefined}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {content}
      </a>
    )
  }
  return (
    <button type={type} onClick={onClick} className={classes} aria-label={ariaLabel}>
      {content}
    </button>
  )
}
