import { Scramble } from '../fx/Scramble'
import { cn } from '../../utils/cn'

/**
 * "[03] PROJECTS // Selected work" printed on label-maker tape, decoded on entry.
 * `accent` is a CSS colour for the diamond; `tone` is the surface it sits on.
 */
export function SectionLabel({
  index,
  title,
  chapter,
  accent = 'var(--color-brass)',
  tone = 'dark',
  className,
}: {
  index: string
  title: string
  chapter?: string
  accent?: string
  tone?: 'light' | 'dark'
  className?: string
}) {
  return (
    <p className={cn('flex', className)}>
      <span
        className={cn(
          'label-tape inline-flex flex-wrap items-center gap-x-3 gap-y-1 !text-[0.7rem]',
          tone === 'light' && '!bg-[#24509C]',
        )}
        style={{ rotate: '-1.5deg' }}
      >
        <span aria-hidden className="size-2 rotate-45" style={{ background: accent }} />
        <span>[{index}]</span>
        <Scramble text={title} />
        {chapter && (
          <>
            <span aria-hidden className="opacity-70">
              //
            </span>
            <Scramble text={chapter} className="text-[rgb(255_255_255/0.85)]" />
          </>
        )}
      </span>
    </p>
  )
}
