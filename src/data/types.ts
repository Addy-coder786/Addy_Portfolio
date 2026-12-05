export type Theme = 'dark' | 'light'

export interface NavItem {
  id: string
  label: string
}

export interface ImageAsset {
  src: string
  alt: string
}

export interface Metric {
  value: string
  label: string
}

export type ProjectGroup = 'web' | 'hardware' | 'software'

export interface Project {
  id: string
  name: string
  /** Optional longer display title used in the detail view. */
  fullName?: string
  /** 'flagship' = large showcase card; 'lab' = grouped by discipline below it. */
  tier: 'flagship' | 'lab'
  /** Discipline group for lab projects. */
  group?: ProjectGroup
  category: string
  tagline: string
  summary: string
  problem: string
  solution: string
  features: string[]
  stack: string[]
  images: ImageAsset[]
  status: string
  github?: string
  live?: string
  award?: string
  builtWith?: string
  metrics?: Metric[]
  /** Honest caveat shown in the detail view (e.g. "research prototype"). */
  note?: string
}

export type Placement = 'first' | 'second' | 'third' | 'runner-up' | 'finalist' | 'top'

export interface Achievement {
  id: string
  event: string
  host: string
  position: string
  placement: Placement
  /** ISO date used for sorting; dateLabel is what is displayed. */
  date: string
  dateLabel: string
  location?: string
  /** Prize in INR, only when confirmed. */
  prize?: number
  detail: string
  image?: string
  national?: boolean
  /** Shown as one of Adnan's headline wins (listed on his resume). */
  headline?: boolean
  /** Shown in the photo vault even though it is not a first place or headline win. */
  vault?: boolean
  tag?: string
}

export interface Skill {
  name: string
  /** Where this skill is demonstrated. */
  evidence?: string
}

export interface SkillCluster {
  id: string
  name: string
  short: string
  color: string
  summary: string
  skills: Skill[]
}

export interface TimelineItem {
  id: string
  period: string
  title: string
  org: string
  kind: 'education' | 'leadership' | 'work' | 'milestone'
  points: string[]
}

export interface TeamMember {
  name: string
  role: string
  founder?: boolean
}
