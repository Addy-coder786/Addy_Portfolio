import type { Project, ProjectGroup } from './types'

const img = (file: string, alt: string) => ({ src: `/assets/projects/${file}`, alt })

/**
 * Projects. Live / GitHub links appear only when set.
 * tier: 'flagship' = large showcase; 'lab' = grouped by discipline (web, hardware, software).
 */
export const projects: Project[] = [
  {
    id: 'floodnet',
    name: 'FloodNet',
    fullName: 'FloodNet — Street-Level Flood Nowcasting for Mumbai',
    tier: 'flagship',
    category: 'AI · Geospatial Intelligence · Smart Cities',
    tagline: 'Predictive intelligence for urban resilience.',
    summary:
      'A research prototype that forecasts street-level flood depth across a Mumbai pilot area every 5 minutes, up to 3 hours ahead, and routes vehicles and rescue teams around the water.',
    problem:
      'Mumbai floods street by street, not city by city. A ward-level rainfall alert does not tell a driver, a commuter or a rescue team which road will be under water in the next hour.',
    solution:
      'FloodNet couples rainfall forecasts, a 10 m terrain grid built from municipal (MCGM) GIS data and the stormwater drainage network into one surface-flow simulation. It forecasts depth per street segment, then plans routes and rescue assignments against those forecasts.',
    features: [
      'Coupled surface-flow and stormwater-drainage simulation on a 10 m grid',
      'Depth forecasts every 5 minutes, 0–3 hours ahead, across 2,978 street segments',
      'Flood-aware routing that checks each road’s forecast depth at the vehicle’s arrival time',
      'Planner that assigns rescue teams, vehicles and shelters',
      'Vulnerable road and intersection hotspots, with CAP 1.2 alert drafts',
      '2D / 3D terrain view and voice briefings in English, Hindi and Marathi',
      'Replay of the 26 July 2005 Mumbai storm',
    ],
    stack: ['Python', 'FastAPI', 'NumPy', 'NetworkX', 'React', 'Vite', 'Leaflet', 'Three.js', 'Docker', 'Vercel'],
    images: [
      img('floodnet-1.webp', 'FloodNet dashboard showing forecast flood depth over Mumbai streets'),
      img('floodnet-2.webp', 'FloodNet control centre with scenario, map layers and flood-depth legend'),
      img('floodnet-3.webp', 'FloodNet landing page'),
    ],
    status: 'Research prototype',
    live: 'https://code-craft-floodnet.vercel.app',
    github: 'https://github.com/Addy-coder786/CodeCraft_Floodnet',
    award: '1st Place, Code Craft 2026 · Best Open-Source AI Project',
    builtWith: 'Team Bitflare',
    metrics: [
      { value: '2,978', label: 'street segments forecast' },
      { value: '10 m', label: 'terrain grid from MCGM GIS' },
      { value: '0–3 h', label: 'forecast horizon' },
      { value: '5 min', label: 'update interval' },
    ],
    note: 'A research prototype for a ~4.7 km² pilot area around Hindmata and Dadar–Parel–Matunga. It is not an operational warning system, and the public demo runs without live IMD rainfall.',
  },
  {
    id: 'mudra',
    name: 'MUDRA',
    fullName: 'MUDRA — Real-Time Indian Sign Language Translator',
    tier: 'flagship',
    category: 'AI · Computer Vision · Accessibility',
    tagline: 'Indian Sign Language, translated in real time. No video leaves the device.',
    summary:
      'Hand landmarks are extracted in the browser, streamed over WebSockets and classified by a PyTorch BiLSTM across 339 signs. A Three.js avatar signs typed or spoken text back.',
    problem:
      'Conversations between Deaf signers and people who don’t know Indian Sign Language usually need a human interpreter, and camera-based tools raise real privacy concerns.',
    solution:
      'MediaPipe runs in the browser, so only landmarks travel over the network. A FastAPI service segments continuous signing and classifies each sign with a BiLSTM; new signs can be learned from five examples without retraining.',
    features: [
      'In-browser MediaPipe landmarks: no video leaves the device',
      'WebSocket stream to a FastAPI service that segments and classifies signs',
      'PyTorch BiLSTM sequence model over 339 signs',
      'Few-shot learning of new signs from 5 examples, no retraining',
      'Embedding audit that found and fixed 20 mislabelled training clips',
      'Three.js avatar that signs typed or spoken text',
    ],
    stack: ['React', 'FastAPI', 'PyTorch', 'MediaPipe', 'WebSockets', 'Three.js'],
    images: [img('mudra-1.webp', 'MUDRA home screen: the 3D signing avatar beside the ISL sign to text to voice pipeline')],
    status: 'Prototype',
    metrics: [
      { value: '93.8%', label: 'word accuracy on held-out test streams' },
      { value: '41.8%', label: 'first model version, same benchmark' },
      { value: '66.7%', label: 'on unseen recording sessions' },
      { value: '81.6%', label: 'few-shot accuracy from 5 examples' },
    ],
  },
  {
    id: 'queueless',
    name: 'QueueLess',
    fullName: 'QueueLess — Multi-Tenant Virtual Queue Platform',
    tier: 'flagship',
    category: 'Full-Stack · Real-Time Systems · Multi-Tenant',
    tagline: 'Join by QR. Wait anywhere. Get called on time.',
    summary:
      'A virtual queue for walk-in offices: visitors join by QR code and wait anywhere, staff call the next person from a live console, and a TV board shows who is up next.',
    problem:
      'College offices and walk-in counters run on physical lines. People stand for long stretches with no idea of their position, and two counters can call the same person.',
    solution:
      '“Call Next” is a single atomic MongoDB findOneAndUpdate backed by a partial unique index, so a visitor can never be assigned twice, even under simultaneous requests. Socket.io keeps every screen live, with REST re-sync after reconnects.',
    features: [
      'QR-code joining with a token, live position and estimated wait',
      'Staff counter console and a live TV display board on Socket.io',
      'REST re-sync after reconnects so screens never drift',
      'Atomic “Call Next”, verified by a 20-request concurrency test',
      'JWT auth with rotating refresh cookies and per-tenant query isolation',
      'Admin analytics, with integration tests running in CI',
    ],
    stack: ['MongoDB', 'Express.js', 'React', 'Node.js', 'Socket.io', 'JWT', 'Tailwind CSS', 'Vitest', 'Docker', 'Render'],
    images: [
      img('queueless-1.webp', 'QueueLess admin dashboard with queues and waiting counts'),
      img('queueless-2.webp', 'QueueLess staff counter console'),
      img('queueless-3.webp', 'QueueLess TV display board with a scan-to-join QR code'),
      img('queueless-4.webp', 'QueueLess visitor view on a phone, choosing a service'),
      img('queueless-5.webp', 'QueueLess admin analytics'),
    ],
    status: 'Live',
    live: 'https://queueless-x58z.onrender.com',
    github: 'https://github.com/Addy-coder786/Queueless',
    metrics: [
      { value: '20 → 1', label: 'simultaneous “Call Next” requests, one assignment' },
      { value: 'Multi-tenant', label: 'per-tenant query isolation' },
    ],
    note: 'Hosted on Render’s free plan, so the first load can take up to a minute.',
  },

  // ------------------------------------------------------- Web development
  {
    id: 'bitflare-site',
    name: 'Bitflare Website',
    fullName: 'Team Bitflare — Team Website',
    tier: 'lab',
    group: 'web',
    category: 'Web · Three.js · Cloudflare',
    tagline: 'The team’s home on the web.',
    summary:
      'The public site for Team Bitflare: a Three.js landing page, the 2026 hackathon results with event photos, and the team’s projects. It runs on Cloudflare Pages, with Pages Functions and a D1 SQL database.',
    problem:
      'A student hackathon team needs one place where organisers, sponsors and recruiters can see who is on the team, what it has built and what it has won.',
    solution:
      'A fast static site on Cloudflare Pages with an interactive Three.js landing. Server-side logic runs as Cloudflare Pages Functions on a D1 SQL database, so there is no separate server to run.',
    features: [
      'Interactive Three.js landing page',
      'Season results page: headline wins, event photos and totals',
      'Team and project pages',
      'Cloudflare Pages Functions with a D1 SQL database',
      'Cookie consent banner',
    ],
    stack: ['Three.js', 'JavaScript', 'HTML & CSS', 'Cloudflare Pages', 'Pages Functions', 'D1 (SQL)'],
    images: [
      img('bitflare-site-1.webp', 'Team Bitflare website landing page with the team emblem'),
      img('bitflare-site-2.webp', 'Team Bitflare hackathon wins page listing 2026 results'),
    ],
    status: 'Live',
    live: 'https://bitflareclub.pages.dev',
    note: 'The source repository is private, so only the live site is linked.',
  },
  {
    id: 'desi-throttle',
    name: 'Desi Throttle',
    tier: 'lab',
    group: 'web',
    category: 'Web · 3D · Creative Coding',
    tagline: '“Raaste Apne, Andaaz Apna.”',
    summary:
      'A side project: a first-person motorcycle ride through painted Indian roads, from Pangong Tso and Spiti to the Chikmagalur ghats, with a road-trip playlist. It runs in the browser, on desktop and on phones.',
    problem:
      'A side project, not a client brief: how much of a road trip can a browser scene carry, with weather, music and controls that still work on a phone?',
    solution:
      'A React Three Fiber scene with custom GLSL shaders and post-processing paints each route. Zustand holds the ride state, GSAP drives the transitions, and the Web Audio and Spotify iFrame APIs supply the sound and the playlist.',
    features: [
      'Routes from Pangong Tso and Spiti to the Chikmagalur ghats',
      'Six motorcycles to choose from',
      'Weather and time-of-day settings',
      'Road-trip playlist through the Spotify iFrame API',
      'On-screen controls on phones',
    ],
    stack: ['React 19', 'Three.js', 'React Three Fiber', 'Drei', 'GLSL', 'Postprocessing', 'GSAP', 'Zustand', 'Web Audio API', 'Tailwind CSS', 'Vite', 'Vercel'],
    images: [
      img('desithrottle-1.webp', 'Desi Throttle start screen on a mountain road by a lake'),
      img('desithrottle-2.webp', 'Desi Throttle ride view with location, weather and music controls'),
    ],
    status: 'Live',
    live: 'https://desi-throttle.vercel.app',
    github: 'https://github.com/Addy-coder786/desi-throttle',
  },

  // -------------------------------------------------------------- Hardware
  {
    id: 'switchify',
    name: 'Switchify',
    tier: 'lab',
    group: 'hardware',
    category: 'IoT · Smart Automation · Energy Monitoring',
    tagline: '“Aam Ghar Ka Smart Upgrade.”',
    summary:
      'A Raspberry Pi retrofit that turns the switchboards already in homes, offices and institutions into smart, voice-controlled, energy-aware controls, with no rewiring.',
    problem:
      'Smart-home upgrades usually mean new appliances or new wiring, which puts them out of reach for most existing homes and institutions.',
    solution:
      'A Raspberry Pi module that fits into existing switchboards with zero structural changes. It processes voice commands at the edge to switch relays, and a live dashboard shows relays, load, consumption and automation rules.',
    features: [
      'Appliance automation through relays on the existing switchboard',
      'Voice control processed locally, at the edge',
      'Energy monitoring: live load and consumption',
      'Safety-focused controls',
      'Works locally and offline; the dashboard stays available as a backup',
      'An affordable upgrade, not a replacement',
    ],
    stack: ['Raspberry Pi', 'Relay control', 'Edge voice processing', 'Web dashboard'],
    images: [
      img('switchify-cover.webp', 'Switchify module and dashboard'),
      img('switchify-2.webp', 'Switchify dashboard showing relays and energy use'),
    ],
    status: 'Hackathon prototype',
    builtWith: 'Team Bitflare',
  },
  {
    id: 'siltloop',
    name: 'SiltLoop',
    fullName: 'SiltLoop — Road-Dust Digital Twin of Wakad, Pune',
    tier: 'lab',
    group: 'hardware',
    category: 'Hardware · Digital Twin · Air Quality',
    tagline: 'A digital twin for the dust on one neighbourhood’s roads.',
    summary:
      'A digital twin of Wakad, Pimpri-Chinchwad, built on 1,679 real road stretches (84 km) and 1,378 buildings, with a sensor kit designed to measure dust from municipal vehicles.',
    problem:
      'A city cannot easily test a road-dust plan street by street before it spends on sweeping, enforcement and sensors.',
    solution:
      'Real roads and buildings from OpenStreetMap and weather from Open-Meteo and Copernicus CAMS feed a Three.js twin. Road-dust emissions follow the US EPA AP-42 paved-road equation, and a headless 30-day run tests the twin end to end.',
    features: [
      'Real roads, buildings and weather for Wakad',
      'Before / after view of road dust on every stretch',
      'Burn Watch: dashcam alert view for garbage burning',
      'Sensor kit design: ESP32, two PMS5003 dust sensors, NEO-6M GPS, SHT31, microSD and ESP32-CAM',
      'Operations dashboard for the city',
      'Headless 30-day test run',
    ],
    stack: ['Three.js', 'Chart.js', 'Node.js', 'JavaScript', 'OpenStreetMap', 'ESP32 (kit design)'],
    images: [
      img('siltloop-1.webp', 'SiltLoop 3D digital twin of Wakad roads and buildings'),
      img('siltloop-2.webp', 'SiltLoop operations dashboard with dust levels and work orders'),
      img('siltloop-3.webp', 'SiltLoop hardware kit view on municipal vehicles'),
    ],
    status: 'Hackathon demo',
    live: 'https://siltloop.vercel.app',
    github: 'https://github.com/Addy-coder786/AQI_LOOP',
  },

  // -------------------------------------------------------------- Software
  {
    id: 'feederfleet',
    name: 'FeederFleet',
    fullName: 'FeederFleet — The Feeder as a Power Plant',
    tier: 'lab',
    group: 'software',
    category: 'Energy · Virtual Power Plant · Front-end',
    tagline: 'Turn home batteries into feeder flexibility.',
    summary:
      'A concept demo of a virtual power plant, built for Avartan ’26 at IIT Gandhinagar (Track 8, “The Feeder as a Power Plant”). It coordinates the homes on a 12-transformer, 500-home feeder model to cut its evening peak.',
    problem:
      'A distribution feeder’s evening peak can overload its transformers, while the homes on it hold batteries and flexible loads that nobody coordinates.',
    solution:
      'Each peak event runs step by step: measure and forecast the feeder, find stressed transformers, check reserves, match homes, dispatch, replan, verify and settle. A DISCOM control room and a community view show the same event from both sides.',
    features: [
      'Event flow from measure and forecast through dispatch, replan, verify and settle',
      'DISCOM control room with per-transformer loading',
      'Community view for the participating homes',
      'Demo scenario: feeder peak cut from 922 kW to 836 kW (−9.4%)',
      'Reports its own shortfall: transformer DT-10 falls from 115% to 103% load, short of the 90% target',
      'Unit tests with Vitest',
    ],
    stack: ['React 18', 'Vite', 'Tailwind CSS', 'Recharts', 'Vitest'],
    images: [
      img('feederfleet-1.webp', 'FeederFleet feeder map with transformers and homes'),
      img('feederfleet-2.webp', 'FeederFleet DISCOM control room with transformer loading'),
      img('feederfleet-3.webp', 'FeederFleet community view of the feeder'),
    ],
    status: 'Ideathon prototype',
    live: 'https://feederfleet.vercel.app',
    github: 'https://github.com/Addy-coder786/feederfleet',
    builtWith: 'Team Bitflare',
    metrics: [
      { value: '922 → 836 kW', label: 'feeder peak, demo scenario' },
      { value: '−9.4%', label: 'peak reduction in the demo' },
      { value: '12', label: 'transformers in the feeder model' },
      { value: '500', label: 'homes in the feeder model' },
    ],
  },
  {
    id: 'parivaar-saathi',
    name: 'Parivaar Saathi',
    tier: 'lab',
    group: 'software',
    category: 'AI · Full-Stack · Career Guidance',
    tagline: 'Career decisions, made as a family.',
    summary:
      'A 24-hour hackathon prototype for SIH26241: a learner and a parent join one session, the platform spots the parent’s objections and answers them with source-labelled local evidence, and hard cases go to a human counsellor.',
    problem:
      'Career decisions in Indian families are made together, but students and parents often work from different information and talk past each other.',
    solution:
      'A FastAPI WebSocket backend runs the shared session. An optional LLM (Groq, Claude or any OpenAI-compatible model) may only use facts from the dataset. Parents can join over WhatsApp, and an admin dashboard shows where resistance comes from.',
    features: [
      'Shared session for a learner and a parent',
      'Objection detection, answered with source-labelled local evidence',
      'Escalation to a human counsellor',
      'Career explorer with local job and training data',
      'Admin “resistance intelligence” dashboard and district map',
      'WhatsApp parent channel (Twilio Sandbox) and an IVR survey flow',
    ],
    stack: ['React 18', 'Vite', 'Tailwind CSS', 'Recharts', 'MapLibre GL', 'FastAPI', 'WebSockets', 'Pydantic', 'SQLite', 'LLM (optional)'],
    images: [
      img('parivaarsaathi-1.webp', 'Parivaar Saathi family session with learner and parent'),
      img('parivaarsaathi-2.webp', 'Parivaar Saathi admin resistance-intelligence dashboard'),
      img('parivaarsaathi-3.webp', 'Parivaar Saathi career explorer'),
      img('parivaarsaathi-4.webp', 'Parivaar Saathi district map of nearby opportunities'),
    ],
    status: 'Hackathon prototype',
    live: 'https://parivaarsaathi.onrender.com',
    github: 'https://github.com/Addy-coder786/Parivaar_Saathi',
    builtWith: 'Team Bitflare',
  },
  {
    id: 'sajag',
    name: 'Sajag',
    fullName: 'Sajag (सजग) — Scam Defence for Senior Citizens',
    tier: 'lab',
    group: 'software',
    category: 'Mobile · Fraud Prevention · Accessibility',
    tagline: '“Ruko”: stop before you pay.',
    summary:
      'A voice-first app in Hindi, Marathi and English that helps senior citizens stop online financial scams before they pay. It works offline, with no login and no backend.',
    problem:
      'Online scams push people to pay or share an OTP before they stop to think, and once money is gone, many people do not know the first steps to take.',
    solution:
      'One large RUKO (“stop”) button starts a guided pause. An on-device checker reads a suspicious message, masks OTPs and Aadhaar numbers, and never calls anything “safe”. Practice drills rehearse common scams, and an “I lost money” flow lists the first steps.',
    features: [
      'Voice-first, in Hindi, Marathi and English',
      'RUKO pause flow for the moment someone asks for money',
      '“Is This Safe?” checker that runs on the device and masks OTP and Aadhaar numbers',
      'Practice drills for common scam calls',
      '“I lost money” steps: the 1930 helpline and cybercrime.gov.in',
      'Trusted people and verified helplines, all offline',
    ],
    stack: ['Expo SDK 58', 'React Native', 'TypeScript', 'Expo Router', 'expo-speech', 'AsyncStorage', 'Jest'],
    images: [
      img('sajag-1.webp', 'Four Sajag screens: home, RUKO pause, message check and a practice drill'),
      img('sajag-2.webp', 'Sajag language and setup screen in the web build'),
    ],
    status: 'Hackathon prototype',
    live: 'https://sajag.adnan2005t.workers.dev',
    github: 'https://github.com/Addy-coder786/Sajag',
    builtWith: 'Team Bitflare',
  },
]

export const projectById = (id: string) => projects.find((p) => p.id === id)
export const flagshipProjects = projects.filter((p) => p.tier === 'flagship')
export const labProjects = projects.filter((p) => p.tier === 'lab')

/** Lab projects by discipline, in display order. */
export const projectGroups = [
  { id: 'web', label: 'Web development' },
  { id: 'hardware', label: 'Hardware' },
  { id: 'software', label: 'Software' },
] as const satisfies { id: ProjectGroup; label: string }[]
