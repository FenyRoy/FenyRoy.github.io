import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'

// GitHub Pages cannot set HTTP headers, so ship a CSP via <meta> in production builds only
// (dev needs inline scripts for HMR).
const csp = {
  name: 'inject-csp',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: {
        'http-equiv': 'Content-Security-Policy',
        content:
          "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; base-uri 'self'; form-action 'self'",
      },
      injectTo: 'head-prepend',
    },
  ],
}

// GitHub Pages serves 404.html for unknown URLs; do the same in dev and preview.
const notFoundPage = {
  name: 'not-found-page',
  // Braces matter: a returned function would be run by Vite as a post-middleware hook.
  configureServer(server) {
    server.middlewares.use(serve404([server.config.root, server.config.publicDir], server.config.base))
  },
  configurePreviewServer(server) {
    const dist = path.resolve(server.config.root, server.config.build.outDir)
    server.middlewares.use(serve404([dist], server.config.base))
  },
}

function serve404(roots, base) {
  return (req, _res, next) => {
    if (!req.headers.accept?.includes('text/html')) return next()
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).slice(base.length - 1)
    const exists = (f) => fs.existsSync(f) && fs.statSync(f).isFile()
    const found = roots.some((root) => {
      const file = path.join(root, rel)
      return exists(file) || exists(path.join(file, 'index.html'))
    })
    if (!found) req.url = `${base}404.html`
    next()
  }
}

export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  appType: 'mpa',
  build: { rollupOptions: { input: { main: 'index.html', notFound: '404.html' } } },
  plugins: [csp, notFoundPage],
})
