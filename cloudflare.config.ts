import { defineConfig } from 'cf/config'

/**
 * Deploys dist/ as an assets-only Cloudflare Worker (no server code).
 *   SITE_URL=https://adnan-shaikh.adnan2005t.workers.dev npm run build && npx cf deploy ./dist
 * Static assets honour dist/_headers (security + caching headers from build/sitePlugin.ts).
 */
export default defineConfig({
  worker: {
    name: 'adnan-shaikh',
    compatibilityDate: '2026-12-01',
    assets: {
      // Unknown paths get public/404.html with a real 404 status.
      notFoundHandling: '404-page',
    },
  },
})
