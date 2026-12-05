# Adnan Shaikh — The Engineering Universe

Personal portfolio: React 19, Vite, TypeScript, Tailwind CSS 4, three.js with React Three Fiber and Drei, GSAP ScrollTrigger, Framer Motion and Lenis.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ on http://localhost:4173
npm run lint
npm test           # content checks (images exist, links are https, stats add up, pages have no third-party scripts)
npm run check      # typecheck + lint + test + build: run before every deploy
```

## Deploy

`dist/` is a static site with no backend, no database and no secrets.

**Live:** https://adnan-shaikh.adnan2005t.workers.dev, an assets-only Cloudflare Worker (`cloudflare.config.ts`). To redeploy:

```bash
SITE_URL=https://adnan-shaikh.adnan2005t.workers.dev npm run build
npx cf deploy ./dist
```

It works on Cloudflare Pages or Netlify too (build command `npm run build`, output `dist`).

Set **`SITE_URL`** to the live address in the host's build settings, e.g. `SITE_URL=https://adnan.example`. With it, the build adds canonical links, absolute `og:image` / `twitter:image` URLs (needed for link previews on LinkedIn, WhatsApp and X), `sitemap.xml`, and a `Sitemap:` line in `robots.txt`. Without it the build warns and skips them.

Optional: set **`CF_ANALYTICS_TOKEN`** to a Cloudflare Web Analytics site token (Cloudflare dashboard → Analytics & Logs → Web Analytics → Add a site). The build then adds the cookieless beacon to every page, allows it in the security policy, and updates `privacy.html` to say analytics are on. Without it the site has no analytics, and the privacy page says so. Don't use the dashboard's automatic injection instead: the security policy would block it.

The build also writes `dist/_headers` (from `build/sitePlugin.ts`), which Cloudflare Pages and Netlify apply automatically:

- Content-Security-Policy: scripts only from the site, plus the one inline colour-mode script pinned by its SHA-256 hash; fonts and images only from the site; no framing.
- HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` (camera, microphone, location and payment off), `Cross-Origin-Opener-Policy`.
- Caching: hashed bundles in `/static/` for a year (immutable); `/fonts/` and `/assets/` images cached and revalidated.

On Vercel, `_headers` is ignored: copy the same headers into `vercel.json`. Both hosts serve HTTPS and redirect HTTP by default, and both serve `404.html` for unknown paths.

After deploying, check:

- the response headers, e.g. with securityheaders.com;
- the link preview, by pasting the URL into LinkedIn's Post Inspector;
- the sitemap, by submitting `/sitemap.xml` in Google Search Console.

Fonts (Bricolage Grotesque, Geist, JetBrains Mono; SIL Open Font License) are self-hosted in `public/fonts/`, so the site makes no third-party requests and sets no cookies. The only thing stored in the browser is the light/dark preference, in `localStorage`.

## Edit content

All content lives in `src/data/`; components only read from it.

| File | What it holds |
| --- | --- |
| `portfolioData.ts` | Profile, links, email, `resumeUrl`, education, about copy, timeline, hero modules |
| `projects.ts` | Every project: problem, solution, features, stack, images, live / GitHub links. Flagships first, then `group`: web, hardware or software |
| `achievements.ts` | 2026 season results; stats are computed from this list |
| `skills.ts` | Skill clusters and the evidence for each skill |
| `bitflare.ts` | Team Bitflare identity, team and the projects featured in its section |

Links only render when a value is set.

**Resume:** the site's only resume is `public/Adnan_Shaikh_Resume.pdf`. To update it, replace the file and keep the name: every Resume link and download button points to `profile.resumeUrl`, and `public/_redirects` sends the old `/resume` address to it.


## Structure

```
src/
  components/   navigation, layout (smooth scroll, progress, footer), ui, animations, three (SceneSlot)
  scenes/       WebGL scenes: EngineeringCore, SkillConstellation, AchievementVault, BitFlareEmblem, ContactScene
  sections/     Hero, About, Experience, Skills, Projects, Achievements, BitFlare, Contact
  data/         editable content (above)
  hooks/ lib/ utils/ styles/
build/          Vite plugin that writes _headers, sitemap.xml and canonical links
tests/          content checks (Vitest)
public/         images, self-hosted fonts, 404.html, robots.txt
```

## Performance and fallbacks

- Every 3D scene is lazy-loaded, mounted only near the viewport and paused (`frameloop="never"`) when off-screen.
- Device tiers: desktop gets full scenes; tablets and phones get lighter ones (fewer traces and particles, no code panels, 2D skill constellation); low-power devices and browsers without WebGL get static SVG/CSS fallbacks.
- `prefers-reduced-motion`: no intro, no smooth scroll, no scroll-scrubbed motion, frozen 3D animation.
- Test flags: `?webgl=0` simulates no WebGL; `?lite` forces the low tier.
