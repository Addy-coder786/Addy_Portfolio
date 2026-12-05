import { ArrowUpRight } from 'lucide-react'
import { GitHubIcon } from '../../components/ui/BrandIcons'
import type { Project } from '../../data/types'
import { labProjects, projectGroups } from '../../data/projects'
import { Reveal } from '../../components/animations/Reveal'
import { RevealHeading } from '../../components/animations/RevealHeading'
import { trackSpotlight } from '../../components/fx/spotlight'
import { StackChips } from './ProjectBits'
import { openProject } from './openProject'
import { alpha, projectTone, TONE } from '../../utils/tone'
import { cn } from '../../utils/cn'

const linkClass =
  'inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/15 px-3.5 font-mono text-[0.66rem] tracking-[0.12em] text-bone uppercase transition-colors hover:border-brass hover:text-brass'

/**
 * Image-led project card. The title button stretches over the whole card (opens the case
 * study); the live and source links sit above that layer so they stay separately clickable.
 */
function MediaCard({ project }: { project: Project }) {
  const tone = TONE[projectTone(project.category)]
  const cover = project.images[0]
  return (
    <article
      onPointerMove={trackSpotlight}
      data-cursor="Open"
      className="spotlight group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-white/10 bg-carbon transition-[border-color,transform] duration-500 hover:-translate-y-1"
      style={{ ['--spot' as string]: alpha(tone, 0.16) }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = alpha(tone, 0.5))}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = '')}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-graphite">
        {cover && (
          <img
            src={cover.src}
            alt={cover.alt}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
          />
        )}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-x-100"
          style={{ background: tone }}
        />
        {project.images.length > 1 && (
          <span className="absolute right-4 top-4 rounded-full bg-[#0E1A33]/75 px-2.5 py-1 font-mono text-[0.6rem] tracking-[0.12em] text-[#F7F6F2] uppercase backdrop-blur">
            {project.images.length} screens
          </span>
        )}
        <span
          className="absolute left-4 top-4 rounded-full px-2.5 py-1 font-mono text-[0.6rem] font-bold tracking-[0.12em] text-void uppercase"
          style={{ background: tone }}
        >
          {project.category.split(' · ')[0]}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-4">
          <h5 className="display-sm text-bone">
            <button
              type="button"
              onClick={() => openProject(project.id)}
              aria-describedby={`tagline-${project.id}`}
              className="text-left after:absolute after:inset-0 after:rounded-[28px] after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-brass"
            >
              {project.name}
            </button>
          </h5>
          <span
            aria-hidden
            className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-white/15 text-bone transition-[color,transform,border-color] duration-500 group-hover:rotate-45 group-hover:border-transparent group-hover:text-void"
          >
            <span className="absolute inset-0 scale-0 rounded-full transition-transform duration-500 group-hover:scale-100" style={{ background: tone }} />
            <ArrowUpRight className="relative size-4" />
          </span>
        </div>
        <p id={`tagline-${project.id}`} className="mt-1.5 font-medium" style={{ color: tone }}>
          {project.tagline}
        </p>
        <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-bone/85">{project.summary}</p>
        <div className="mt-5">
          <StackChips stack={project.stack} limit={4} />
        </div>

        <div className="relative z-10 mt-auto flex flex-wrap items-center gap-2 pt-6">
          {project.live && (
            <a href={project.live} target="_blank" rel="noopener noreferrer" className={linkClass}>
              Live <ArrowUpRight className="size-3.5" aria-hidden />
              <span className="sr-only"> demo of {project.name} (opens in a new tab)</span>
            </a>
          )}
          {project.github ? (
            <a href={project.github} target="_blank" rel="noopener noreferrer" className={linkClass}>
              <GitHubIcon size={13} /> Source
              <span className="sr-only"> code for {project.name} (opens in a new tab)</span>
            </a>
          ) : (
            <span className="px-1 font-mono text-[0.62rem] tracking-[0.12em] text-bone/78 uppercase">No public repo</span>
          )}
          {project.builtWith && (
            <span className="ml-auto font-mono text-[0.62rem] tracking-[0.12em] text-bone/78 uppercase">{project.builtWith}</span>
          )}
        </div>
      </div>
    </article>
  )
}

export function LabBench() {
  return (
    <div id="lab" className="scroll-mt-24">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="eyebrow flex items-center gap-3 text-bone/85">
            <span aria-hidden className="size-2 rotate-45 bg-copper" />
            More projects, by discipline
          </p>
          <RevealHeading
            as="h3"
            className="display-md mt-5"
            lines={['WEB, HARDWARE', 'AND SOFTWARE.']}
            highlight={{ line: 1, className: 'bg-copper text-void', tilt: 1.2 }}
          />
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-bone/85 lg:col-span-4">
          {labProjects.length} more builds: team websites and browser 3D, an IoT retrofit and a sensor-kit digital twin, and
          hackathon software for families, senior citizens and the power grid. Open any card for the problem, approach and
          stack.
        </p>
      </div>

      {projectGroups.map((g, gi) => {
        const items = labProjects.filter((p) => p.group === g.id)
        if (!items.length) return null
        return (
          <section key={g.id} aria-labelledby={`group-${g.id}`} className="mt-16 sm:mt-20">
            <Reveal className="flex items-baseline gap-4 border-b border-white/10 pb-4">
              <span className="font-mono text-xs tracking-[0.14em] text-copper">{String(gi + 1).padStart(2, '0')}</span>
              <h4 id={`group-${g.id}`} className="font-display text-2xl font-semibold tracking-[-0.02em] text-bone sm:text-3xl">
                {g.label}
              </h4>
              <span className="ml-auto font-mono text-[0.66rem] tracking-[0.14em] text-bone/78 uppercase">
                {items.length} {items.length === 1 ? 'project' : 'projects'}
              </span>
            </Reveal>
            <div className={cn('mt-6 grid gap-4 md:grid-cols-2', items.length >= 3 && 'lg:grid-cols-3')}>
              {items.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.06} className="h-full">
                  <MediaCard project={p} />
                </Reveal>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
