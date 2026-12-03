import { readFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

// Used for canonical/OG URLs, robots.txt and sitemap.xml. Override with the
// SITE_URL environment variable (or a .env file) when deploying elsewhere.
const DEFAULT_SITE_URL = 'https://hiteshsingh01.github.io/hitesh-dev'

function siteMeta(siteUrl: string): Plugin {
  const pageUrl = `${siteUrl}/`
  const lastModified = new Date().toISOString().slice(0, 10)
  const notFoundTemplate = readFileSync(
    new URL('./src/404.html', import.meta.url),
    'utf8',
  )
  const notFound = notFoundTemplate.replaceAll('%SITE_URL%', siteUrl)
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${pageUrl}</loc>
    <lastmod>${lastModified}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`
  const robots = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`

  const serveNotFound = (
    request: IncomingMessage,
    response: ServerResponse,
  ) => {
    const url = (request.url || '').split('?')[0]
    const acceptsHtml = (request.headers.accept || '').includes('text/html')
    if (
      request.method === 'GET' &&
      acceptsHtml &&
      url !== '/' &&
      url !== '/index.html' &&
      !url.includes('.')
    ) {
      response.statusCode = 404
      response.setHeader('Content-Type', 'text/html; charset=utf-8')
      response.end(notFound)
      return true
    }
    return false
  }

  return {
    name: 'site-meta',
    transformIndexHtml(html) {
      return html.replaceAll('%SITE_URL%', siteUrl)
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots })
      this.emitFile({ type: 'asset', fileName: '404.html', source: notFound })
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url === '/sitemap.xml') {
          response.setHeader('Content-Type', 'application/xml; charset=utf-8')
          response.end(sitemap)
          return
        }
        if (request.url === '/robots.txt') {
          response.setHeader('Content-Type', 'text/plain; charset=utf-8')
          response.end(robots)
          return
        }
        if (request.url === '/404.html') {
          response.setHeader('Content-Type', 'text/html; charset=utf-8')
          response.end(notFound)
          return
        }
        if (serveNotFound(request, response)) return
        next()
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((request, response, next) => {
        if (serveNotFound(request, response)) return
        next()
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = (
    env.SITE_URL ||
    process.env.SITE_URL ||
    DEFAULT_SITE_URL
  ).replace(/\/+$/, '')

  return {
    // Relative base keeps the build portable across GitHub Pages project sites
    // (https://<user>.github.io/<repo>/) and Vercel/custom domains.
    base: './',
    // No client-side router: unknown paths should 404 instead of falling back
    // to index.html with broken relative asset URLs.
    appType: 'mpa',
    plugins: [react(), tailwindcss(), siteMeta(siteUrl)],
  }
})
