import { cn } from '../../utils/cn'

/** Chip outline with a lightning core: the brand mark. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('size-8', className)} aria-hidden>
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE600" />
          <stop offset="1" stopColor="#A8E6FF" />
        </linearGradient>
      </defs>
      <g stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.6" strokeLinecap="round">
        <path d="M14 3v4M20 3v4M26 3v4M14 33v4M20 33v4M26 33v4M3 14h4M3 20h4M3 26h4M33 14h4M33 20h4M33 26h4" />
      </g>
      <rect x="8.5" y="8.5" width="23" height="23" rx="5" fill="none" stroke="url(#logo-g)" strokeWidth="2" />
      <path d="M22.3 12 15 21.6h4.7L17.7 28 25 18.4h-4.7z" fill="currentColor" />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="font-mono text-[0.78rem] font-medium tracking-[0.16em]">
        ADNAN<span className="text-brass">.</span>SHAIKH
      </span>
    </span>
  )
}
