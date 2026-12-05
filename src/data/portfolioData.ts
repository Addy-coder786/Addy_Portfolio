import type { NavItem, TimelineItem } from './types'
import { achievementStats } from './achievements'

/**
 * Central profile configuration.
 * Sources: Adnan's resume (v5), github.com/Addy-coder786 and bitflareclub.pages.dev.
 * Edit values here; components read from this file.
 */
export const profile = {
  name: 'Adnan Shaikh',
  firstName: 'Adnan',
  lastName: 'Shaikh',
  role: 'Computer Engineering Student',
  /** One line for recruiters, shown in the hero and on the résumé page. */
  availability: 'Open to software engineering internships',
  location: 'Pune, Maharashtra, India',
  locationShort: 'Pune, IN',
  /** Pune city centre, shown as a small engineering detail in the hero. */
  coordinates: '18.52°N · 73.86°E',
  timeZone: 'Asia/Kolkata',
  photo: '/assets/team/adnan-shaikh.webp',
  email: 'adnan2005t@gmail.com',
  /**
   * Set to a file in /public (e.g. '/Adnan_Shaikh_Resume.pdf') to show
   * every "Download resume" button. Left null until a PDF is added.
   */
  resumeUrl: null as string | null,
}

export const links = {
  email: `mailto:${profile.email}`,
  github: 'https://github.com/Addy-coder786',
  linkedin: 'https://www.linkedin.com/in/shaikh-adnan-143978315',
  bitflare: 'https://bitflareclub.pages.dev',
  bitflareWins: 'https://bitflareclub.pages.dev/hackathons',
  /** Printable one-page résumé built from this data (resume.html, served as /resume). */
  resumePage: '/resume',
  privacyPage: '/privacy',
}

export const navItems: NavItem[] = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'bitflare', label: 'Bit Flare' },
  { id: 'contact', label: 'Contact' },
]

/** The four modules orbiting the processor in the hero scene. */
export const heroModules = [
  { id: 'ai', index: '01', label: 'Artificial Intelligence', target: 'skills', cluster: 'ai', color: '#E9C7FF' },
  { id: 'software', index: '02', label: 'Software Development', target: 'projects', cluster: 'web', color: '#A8E6FF' },
  { id: 'hardware', index: '03', label: 'Hardware & IoT', target: 'lab', cluster: 'engineering', color: '#FFBE8A' },
  { id: 'hackathons', index: '04', label: 'Hackathons & Innovation', target: 'achievements', cluster: null, color: '#FFE600' },
] as const

export const education = {
  institute: 'Keystone School of Engineering, Pune',
  degree: 'B.E. in Computer Engineering',
  stage: 'Third Year (TE)',
  graduation: 'Expected 2028',
  cgpa: '8.66 / 10',
  coursework: ['Data Structures & Algorithms', 'OOP', 'DBMS', 'Operating Systems', 'Computer Networks'],
}

export const about = {
  /** Scroll-lit statement. Each segment can carry a highlight colour (see About.tsx). */
  statement: [
    { text: "I'm Adnan. I take messy problem statements and turn them into working technology:" },
    { text: 'street-level flood forecasts for Mumbai,', tone: 'steel' },
    { text: 'sign language translated in real time,', tone: 'lilac' },
    { text: 'queues nobody has to stand in.', tone: 'brass' },
    { text: 'Then I take them on stage.' },
  ],
  paragraphs: [
    'I’m in my third year of Computer Engineering at Keystone School of Engineering, Pune (SPPU), with a CGPA of 8.66.',
    'Most of what I build starts as a hackathon brief and ends as something you can use: a FastAPI service, a React front end, a trained PyTorch model, or a Raspberry Pi retrofit for the switchboard already on your wall.',
    `In 2026 I founded Team Bit Flare with four other builders. We took ${achievementStats.firsts} first places that season, including two MIT national hackathon titles. I’m also President of ACES, Keystone’s computer engineering students’ association.`,
  ],
  interests: [
    { label: 'Full-stack systems', tone: 'steel' },
    { label: 'Applied machine learning', tone: 'lilac' },
    { label: 'Computer vision', tone: 'lilac' },
    { label: 'IoT & hardware', tone: 'copper' },
    { label: 'Real-time systems', tone: 'steel' },
    { label: 'Urban resilience', tone: 'sage' },
    { label: 'Accessibility tech', tone: 'brass' },
  ],
} as const

export const timeline: TimelineItem[] = [
  {
    id: 'skillfied',
    period: 'Jul 2026 — Aug 2026',
    title: 'MERN Stack Development Intern',
    org: 'Skillfied Mentor Pvt. Ltd. · Remote',
    kind: 'work',
    points: [
      'Built JWT auth with bcrypt-hashed passwords (signup, login, protected routes) for a client blogging platform',
      'Developed REST APIs on MongoDB and responsive React interfaces',
    ],
  },
  {
    id: 'bitflare',
    period: '2026 — Present',
    title: 'Founder & Team Lead',
    org: 'Team Bit Flare, Pune',
    kind: 'leadership',
    points: [
      'Founded and lead a 5-member student engineering team building AI, web and IoT prototypes',
      `${achievementStats.firsts} first places across the 2026 season of hackathons and pitch competitions`,
      'Built the team website: Three.js, Cloudflare Pages Functions and D1 SQL',
    ],
  },
  {
    id: 'aces',
    period: '2026 — Present',
    title: 'President',
    org: 'Association of Computer Engineering Students (ACES), Keystone',
    kind: 'leadership',
    points: [
      'Lead a 25-member committee',
      'Ran Key 2 Nirmaan, a district-level hackathon with 110+ teams, and Tesseract 2K26, the college techfest',
      'Technical, cultural and sports event coordination',
    ],
  },
  {
    id: 'national',
    period: 'Aug — Oct 2026',
    title: 'Two national hackathon titles',
    org: 'MIT India · Pune & New Delhi',
    kind: 'milestone',
    points: [
      '1st place, MIT India National Hackathon (IRS 2026), Pune: ₹1,00,000',
      '1st place, MIT National IES Hackathon Grand Finale, New Delhi: ₹2,00,001',
    ],
  },
  {
    id: 'keystone',
    period: 'Expected 2028',
    title: 'B.E. Computer Engineering',
    org: 'Keystone School of Engineering · SPPU',
    kind: 'education',
    points: [
      'Currently in Third Year (TE) · CGPA 8.66 / 10',
      'Coursework: DSA, OOP, DBMS, Operating Systems, Computer Networks',
    ],
  },
]
