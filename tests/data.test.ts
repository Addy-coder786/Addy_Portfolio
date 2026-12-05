import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as portfolio from '../src/data/portfolioData'
import { bitflare } from '../src/data/bitflare'
import { achievements, achievementStats, sortedAchievements } from '../src/data/achievements'
import { flagshipProjects, labProjects, projectById, projectGroups, projects } from '../src/data/projects'
import { skillClusters } from '../src/data/skills'

/**
 * Content checks: the site is data-driven, so a typo in a data file is the most likely
 * way to ship a broken image, a dead link or a number that doesn't add up.
 */

const PUBLIC = new URL('../public/', import.meta.url)

/** Every string anywhere inside a value. */
function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out))
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => strings(v, out))
  return out
}

const allData = [portfolio, bitflare, achievements, projects, skillClusters]
const all = strings(allData)

describe('local files', () => {
  const local = [...new Set(all.filter((s) => /^\/[\w./-]+\.(webp|png|jpe?g|svg|pdf|avif)$/i.test(s)))]

  it('references some local assets', () => {
    expect(local.length).toBeGreaterThan(20)
  })

  it.each(local)('%s exists in public/', (path) => {
    expect(existsSync(new URL('.' + path, PUBLIC))).toBe(true)
  })

  it('the resume is the PDF, and the old /resume address redirects to it', () => {
    expect(portfolio.profile.resumeUrl).toMatch(/^\/[\w-]+\.pdf$/)
    const redirects = readFileSync(new URL('../public/_redirects', import.meta.url), 'utf8')
    expect(redirects).toContain(`/resume ${portfolio.profile.resumeUrl} 301`)
  })

  it('every page linked from the data exists', () => {
    const pages = [portfolio.links.privacyPage]
    for (const p of pages) expect(existsSync(new URL(`..${p}.html`, import.meta.url)), p).toBe(true)
  })
})

describe('links', () => {
  const urls = [...new Set(all.filter((s) => /^[a-z]+:\/\/\S+$/i.test(s)))]

  it.each(urls)('%s is a valid https URL', (url) => {
    const u = new URL(url)
    expect(u.protocol).toBe('https:')
    expect(u.hostname).toContain('.')
  })

  it('mailto links carry an address', () => {
    for (const m of all.filter((s) => s.startsWith('mailto:'))) expect(m).toMatch(/^mailto:[^@\s]+@[^@\s]+\.[a-z]+$/i)
  })
})

describe('projects', () => {
  it('ids are unique', () => {
    expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length)
  })

  it('has the three flagships the Flagships section renders', () => {
    expect(flagshipProjects.map((p) => p.id)).toEqual(['floodnet', 'mudra', 'queueless'])
  })

  it('every lab project belongs to a group, and every group has projects', () => {
    const groups = new Set<string>(projectGroups.map((g) => g.id))
    for (const p of labProjects) expect(groups.has(p.group ?? ''), p.id).toBe(true)
    for (const g of projectGroups) expect(labProjects.some((p) => p.group === g.id), g.id).toBe(true)
  })

  it('every lab project has a screenshot with alt text', () => {
    for (const p of labProjects) {
      expect(p.images.length, p.id).toBeGreaterThan(0)
      for (const img of p.images) expect(img.alt.trim().length, `${p.id} ${img.src}`).toBeGreaterThan(5)
    }
  })

  it('links point at the expected hosts', () => {
    for (const p of projects) {
      if (p.github) expect(p.github, p.id).toMatch(/^https:\/\/github\.com\/Addy-coder786\/[\w.-]+$/)
      if (p.live) expect(p.live, p.id).toMatch(/^https:\/\//)
    }
  })

  it('MUDRA has no links, as agreed (no public repo or demo)', () => {
    const mudra = projectById('mudra')!
    expect(mudra.github).toBeUndefined()
    expect(mudra.live).toBeUndefined()
  })

  it('Bitflare section features only existing projects', () => {
    for (const id of bitflare.featuredProjectIds) expect(projectById(id), id).toBeDefined()
  })
})

describe('achievements', () => {
  it('ids are unique and dates are ISO', () => {
    expect(new Set(achievements.map((a) => a.id)).size).toBe(achievements.length)
    for (const a of achievements) expect(Number.isNaN(Date.parse(a.date)), a.id).toBe(false)
  })

  it('stats add up', () => {
    expect(achievementStats.results).toBe(achievements.length)
    expect(achievementStats.firsts).toBe(achievements.filter((a) => a.placement === 'first').length)
    expect(achievementStats.prize).toBe(achievements.reduce((s, a) => s + (a.prize ?? 0), 0))
  })

  it('sorted newest first', () => {
    const dates = sortedAchievements.map((a) => a.date)
    expect(dates).toEqual([...dates].sort().reverse())
  })

  it('removed results stay removed', () => {
    const ids = achievements.map((a) => a.id)
    for (const id of ['ideaverse', 'power-bi-1st', 'power-bi-runnerup']) expect(ids).not.toContain(id)
  })

  it('copy that states the first-place count matches the data', () => {
    const lines = strings(portfolio).filter((s) => /first places/.test(s) && /\d/.test(s))
    for (const l of lines) expect(l).toMatch(new RegExp(`\\b${achievementStats.firsts} first places`))
  })
})

describe('skills', () => {
  it('evidence never names a project that is not on the site', () => {
    const removed = ['Recovr', 'Senital', 'SmartFactory', 'Wraply', 'Thinkly', 'watsonx']
    for (const c of skillClusters)
      for (const s of c.skills) for (const r of removed) expect(s.evidence ?? '', `${c.id}/${s.name}`).not.toContain(r)
  })
})

describe('pages', () => {
  const read = (f: string) => readFileSync(new URL('../' + f, import.meta.url), 'utf8')

  it.each(['index.html', 'privacy.html', 'public/404.html'])('%s has a title, lang and viewport, and no third-party scripts or fonts', (f) => {
    const html = read(f)
    expect(html).toMatch(/<html lang="en">/)
    expect(html).toMatch(/<title>[^<]{10,}<\/title>/)
    expect(html).toMatch(/name="viewport"/)
    expect(html).not.toMatch(/<script[^>]+src="https?:/)
    expect(html).not.toMatch(/fonts\.(googleapis|gstatic)\.com/)
  })

  it('index.html has one inline script (the colour-mode switch the CSP hashes)', () => {
    const inline = [...read('index.html').matchAll(/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>/g)]
    expect(inline).toHaveLength(1)
  })
})
