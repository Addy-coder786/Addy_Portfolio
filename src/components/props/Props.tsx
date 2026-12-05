import type { CSSProperties, ReactNode } from 'react'
import { cn } from '../../utils/cn'

/*
 * Desk props from the blueprint-poster look: masking tape, push-pins, paperclips, die-cut
 * stickers and label-maker tape. All decorative pieces are aria-hidden and ignore the pointer.
 * Real content that should look like paper goes in an element with the `paper` class
 * (see index.css), which carries its own ink colours in both modes.
 */

/** A strip of masking tape with torn ends. Position it with className (absolute). */
export function Tape({ className, style }: { className?: string; style?: CSSProperties }) {
  return <span aria-hidden className={cn('tape pointer-events-none absolute z-20 h-7 w-28', className)} style={style} />
}

/** A push-pin, drawn from above at a slight angle. Its point is at the bottom centre. */
export function Pin({ className, color = '#1F5BEB' }: { className?: string; color?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 32"
      className={cn('pointer-events-none absolute z-20 h-8 w-6 drop-shadow-[3px_5px_3px_rgba(10,20,45,0.35)]', className)}
    >
      <path d="M12 17v13" stroke="#8E97AA" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="12" cy="16.5" rx="7.2" ry="2.6" fill={color} />
      <path d="M8.2 6.5h7.6l-1.3 9.4H9.5z" fill={color} />
      <path d="M8.2 6.5h7.6l-1.3 9.4H9.5z" fill="#000" opacity="0.18" />
      <ellipse cx="12" cy="6.4" rx="6.4" ry="3.6" fill={color} />
      <ellipse cx="9.8" cy="5.3" rx="2.4" ry="1.2" fill="#fff" opacity="0.6" />
    </svg>
  )
}

/** A steel paperclip gripping the top edge of whatever it sits on. */
export function Paperclip({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 22 60"
      className={cn('pointer-events-none absolute z-20 h-16 w-6 drop-shadow-[2px_3px_2px_rgba(10,20,45,0.3)]', className)}
      fill="none"
      stroke="#B9C0CC"
      strokeWidth="2.4"
      strokeLinecap="round"
    >
      <path d="M15 20V49a5 5 0 0 1-10 0V12a8 8 0 0 1 16 0v34" />
      <path d="M15 20V49a5 5 0 0 1-10 0V12a8 8 0 0 1 16 0v34" stroke="#fff" strokeWidth="0.8" opacity="0.7" />
    </svg>
  )
}

/** Die-cut sticker: white border, soft shadow, slight tilt. */
export function Sticker({
  children,
  className,
  tilt = -4,
  style,
}: {
  children: ReactNode
  className?: string
  tilt?: number
  style?: CSSProperties
}) {
  return (
    <span className={cn('sticker inline-flex items-center gap-2', className)} style={{ rotate: `${tilt}deg`, ...style }}>
      {children}
    </span>
  )
}

/** Label-maker tape: dark strip, white mono type, like a "@handle" label on a desk. */
export function LabelTape({ children, className, tilt = -2 }: { children: ReactNode; className?: string; tilt?: number }) {
  return (
    <span className={cn('label-tape inline-flex items-center gap-2', className)} style={{ rotate: `${tilt}deg` }}>
      {children}
    </span>
  )
}
