import { ArrowUpRight, Plus } from 'lucide-react'
import type { Project } from '../../data/types'
import { GitHubIcon } from '../../components/ui/BrandIcons'
import { openProject } from './openProject'
import { cn } from '../../utils/cn'

export function StackChips({ stack, limit }: { stack: string[]; limit?: number }) {
  const items = limit ? stack.slice(0, limit) : stack
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Technology stack">
      {items.map((s) => (
        <li
          key={s}
          className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[0.64rem] tracking-[0.02em] text-bone/90"
        >
          {s}
        </li>
      ))}
      {limit && stack.length > limit && (
        <li className="px-1 py-1 font-mono text-[0.64rem] text-bone/78">
          +{stack.length - limit}
        </li>
      )}
    </ul>
  )
}

export function ProjectLinks({ project, accent = 'var(--color-brass)' }: { project: Project; accent?: string }) {
  const base = 'inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors'
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => openProject(project.id)}
        className={cn(base, 'text-void hover:brightness-110')}
        style={{ background: accent }}
        aria-label={`Open ${project.name} case study`}
      >
        <Plus className="size-4" aria-hidden /> Case study
      </button>
      {project.live && (
        <a
          href={project.live}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(base, 'border border-white/15 text-bone hover:border-bone')}
        >
          Live demo <ArrowUpRight className="size-4" aria-hidden />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      )}
      {project.github && (
        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(base, 'border border-white/15 text-bone hover:border-bone')}
        >
          <GitHubIcon size={15} /> Source
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      )}
    </div>
  )
}

export function StatusPill({ project }: { project: Project }) {
  const live = project.status === 'Live'
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono text-[0.6rem] tracking-[0.12em] text-bone/90 uppercase">
      <span aria-hidden className="relative inline-flex size-1.5">
        {live && <span className="ping-soft absolute inset-0 rounded-full bg-emerald-400" />}
        <span className={cn('relative size-1.5 rounded-full', live ? 'bg-emerald-400' : 'bg-bone/50')} />
      </span>
      {project.status}
    </span>
  )
}
