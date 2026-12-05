import type { TeamMember } from './types'

/** Team Bit Flare — a student-led technical team from Pune (bitflareclub.pages.dev). */
export const bitflare = {
  logo: '/assets/logo.webp',
  headline: 'Engineering the future through rapid prototyping and scalable architecture.',
  identity:
    'A student-led technical collective from Pune that turns complex problem statements into deployable, market-oriented prototypes in AI, web, IoT and embedded systems.',
  motto: ['Think.', 'Build.', 'Innovate.'],
  goal: 'Our goal is to turn ideas into working solutions that can grow and make a difference.',
  disciplines: [
    'Software Engineering',
    'Artificial Intelligence',
    'UI / UX',
    'Hardware Engineering',
    'Rapid Prototyping',
    'Product Development',
  ],
  team: [
    { name: 'Adnan Shaikh', role: 'Founder · Team Lead · Full-stack developer', founder: true },
    { name: 'Aryan Hinge', role: 'Technical Lead · Full-stack developer' },
    { name: 'Mohammad Aqib Pansare', role: 'Innovation Lead · Data engineering & agent systems' },
    { name: 'Gloria Rodriques', role: 'Technical Researcher · UI & UX developer' },
    { name: 'Rohan Patil', role: 'Testing & Automation · Full-stack & UI engineer' },
  ] satisfies TeamMember[],
  /**
   * Team builds featured in the Bit Flare section (ids from projects.ts).
   * The first two get image cards; the rest are listed as links.
   */
  featuredProjectIds: ['sajag', 'feederfleet', 'floodnet', 'parivaar-saathi', 'switchify'],
}
