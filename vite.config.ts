import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { sitePlugin } from './build/sitePlugin'

export default defineConfig({
  plugins: [react(), tailwindcss(), sitePlugin()],
  build: {
    target: 'es2022',
    // Hashed bundles go to /static (cached for a year); /assets holds the named images in public/.
    assetsDir: 'static',
    // three.js + R3F live in lazily loaded chunks; only fetched when a 3D scene mounts.
    chunkSizeWarningLimit: 1400,
    rollupOptions: {
      // Two pages: the portfolio and a printable one-page résumé built from the same data.
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        resume: fileURLToPath(new URL('./resume.html', import.meta.url)),
        privacy: fileURLToPath(new URL('./privacy.html', import.meta.url)),
      },
    },
  },
})
