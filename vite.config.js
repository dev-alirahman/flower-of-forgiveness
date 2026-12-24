import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { readFileSync } from 'node:fs'

// Keep the favicon with the page, including when the standalone HTML is shared.
const favicon = readFileSync(new URL('./src/assets/favicon.svg', import.meta.url), 'utf8')
const inlineFavicon = {
  name: 'inline-flower-favicon',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html.replace('href="/src/assets/favicon.svg"', `href="data:image/svg+xml,${encodeURIComponent(favicon)}"`),
  },
}

// `npm run build:single` produces one self-contained HTML file (fonts inlined)
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [inlineFavicon, react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  build: { assetsInlineLimit: mode === 'single' ? 100_000_000 : 4096, chunkSizeWarningLimit: 2000 },
}))
