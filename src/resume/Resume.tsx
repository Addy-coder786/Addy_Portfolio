import { ArrowLeft, Download, Printer } from 'lucide-react'
import { education, links, profile, timeline } from '../data/portfolioData'
import { flagshipProjects, labProjects, projectGroups } from '../data/projects'
import { achievementStats, formatINR, headlineAchievements } from '../data/achievements'
import { skillClusters } from '../data/skills'
import type { Project } from '../data/types'

/*
 * One-page résumé generated from the same data files as the portfolio, so the two never
 * disagree. Prints to a single A4 page (see resume.css). Nothing here is written by hand.
 */

/** Points left off the printed page because the summary or skills already say them. */
const SKIP_POINTS = new Set([
  `${achievementStats.firsts} first places across the 2026 season of hackathons and pitch competitions`,
  'Technical, cultural and sports event coordination',
])

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

/** Flagship bullets: the summary, then the most concrete features and metrics. */
const FLAGSHIP_POINTS: Record<string, (p: Project) => string[]> = {
  floodnet: (p) => [p.summary, p.features[0] + '; ' + p.features[2].charAt(0).toLowerCase() + p.features[2].slice(1) + '.'],
  mudra: (p) => [
    p.summary,
    `${p.metrics![0].value} word accuracy on held-out test streams (first version: ${p.metrics![1].value}); ${p.metrics![3].value} few-shot accuracy from 5 examples.`,
  ],
  queueless: (p) => [p.summary, p.solution.split('. ')[0] + '.', p.features[4] + '.'],
}

function ProjectLinks({ p }: { p: Project }) {
  const items = [p.live && { href: p.live, label: 'Live demo' }, p.github && { href: p.github, label: 'Source' }].filter(
    Boolean,
  ) as { href: string; label: string }[]
  if (!items.length) return null
  return (
    <span className="r-links">
      {items.map((l) => (
        <a key={l.href} href={l.href} title={bare(l.href)}>
          {l.label} ↗
        </a>
      ))}
    </span>
  )
}

export function Resume() {
  const work = timeline.filter((t) => t.kind === 'work' || t.kind === 'leadership')

  return (
    <>
      <nav className="r-toolbar" aria-label="Résumé actions">
        <a href="/" className="r-btn r-btn-ghost">
          <ArrowLeft size={16} aria-hidden /> Portfolio
        </a>
        <span className="r-toolbar-spacer" />
        {profile.resumeUrl && (
          <a href={profile.resumeUrl} download className="r-btn r-btn-ghost">
            <Download size={16} aria-hidden /> PDF résumé
          </a>
        )}
        <button type="button" className="r-btn" onClick={() => window.print()}>
          <Printer size={16} aria-hidden /> Print / save as PDF
        </button>
      </nav>

      <main className="r-page">
        <header className="r-head">
          <div>
            <h1>{profile.name}</h1>
            <p className="r-role">Computer Engineering student · Full-stack &amp; applied ML</p>
          </div>
          <address className="r-contact">
            <a href={links.email}>{profile.email}</a>
            <a href={links.linkedin}>{bare(links.linkedin)}</a>
            <a href={links.github}>{bare(links.github)}</a>
            <span>{profile.location}</span>
          </address>
        </header>
        <p className="r-summary">
          {profile.availability}. Third-year B.E. student (CGPA {education.cgpa.split(' ')[0]}) who builds full-stack and applied
          ML systems end to end, from FastAPI and Node services to React front ends and PyTorch models. Founder of Team Bit
          Flare: {achievementStats.firsts} first places in 2026, including {achievementStats.national} MIT India national
          hackathon titles.
        </p>

        <section>
          <h2>Experience</h2>
          {work.map((t) => (
            <article key={t.id} className="r-item">
              <div className="r-item-head">
                <h3>
                  {t.title} <span className="r-org">· {t.org}</span>
                </h3>
                <span className="r-date">{t.period}</span>
              </div>
              <ul>
                {t.points.filter((pt) => !SKIP_POINTS.has(pt)).map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section>
          <h2>Projects</h2>
          {flagshipProjects.map((p) => (
            <article key={p.id} className="r-item">
              <div className="r-item-head">
                <h3>
                  {p.name} <span className="r-org">· {p.category.split(' · ')[1] ?? p.category}</span>
                </h3>
                <ProjectLinks p={p} />
              </div>
              <ul>
                {(FLAGSHIP_POINTS[p.id]?.(p) ?? [p.summary]).map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
                {p.award && <li>{p.award}.</li>}
              </ul>
              <p className="r-stack">{p.stack.join(' · ')}</p>
            </article>
          ))}
          <p className="r-also">
            <strong>Also built</strong>
            {projectGroups.map((g) => {
              const items = labProjects.filter((p) => p.group === g.id)
              return (
                <span key={g.id}>
                  {' · '}
                  <span className="r-muted">{g.label}:</span>{' '}
                  {items.map((p, i) => (
                    <span key={p.id}>
                      {p.live || p.github ? <a href={p.live ?? p.github}>{p.name}</a> : p.name}
                      {p.builtWith ? '*' : ''}
                      {i < items.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </span>
              )
            })}
            <span className="r-muted">. * Built with Team Bit Flare.</span>
          </p>
        </section>

        <div className="r-cols">
          <section>
            <h2>Education</h2>
            <article className="r-item">
              <div className="r-item-head">
                <h3>{education.degree}</h3>
                <span className="r-date">{education.graduation}</span>
              </div>
              <p>
                {education.institute} (SPPU) · {education.stage} · CGPA {education.cgpa}
              </p>
              <p className="r-muted">Coursework: {education.coursework.join(', ')}</p>
            </article>

          </section>
          <section>
            <h2>Selected results</h2>
            <ul className="r-results">
              {headlineAchievements.map((a) => (
                <li key={a.id}>
                  <strong>{a.position}</strong>, {a.event}
                  {a.prize ? ` (${formatINR(a.prize)})` : ''}
                </li>
              ))}
              <li className="r-muted">
                All in 2026 with Team Bit Flare; {achievementStats.results} results in total.
              </li>
            </ul>
          </section>

        </div>

        <section>
          <h2>Skills</h2>
          <dl className="r-skills">
            {skillClusters.map((c) => (
              <div key={c.id}>
                <dt>{c.short}</dt>
                <dd>{c.skills.map((s) => s.name).join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
    </>
  )
}
