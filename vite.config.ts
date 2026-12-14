import { existsSync, readFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * `vite preview` otherwise answers every deep link with the root
 * index.html (SPA fallback), hiding the per-route static copies
 * written by scripts/prerender-meta.mjs. Serve dist/<route>/index.html
 * when it exists — exactly what a static host does — and
 * dist/404.html (status 404) for unknown page routes. The app
 * itself still renders the branded 404 page from the URL.
 */
function staticRouteCopies(): Plugin {
  return {
    name: 'prk-static-route-copies',
    enforce: 'pre',
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
        if (pathname === '/' || extname(pathname)) return next();
        const dist = resolve(process.cwd(), 'dist');
        const file = resolve(join(dist, pathname, 'index.html'));
        if (file.startsWith(dist) && existsSync(file)) {
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          return res.end(readFileSync(file));
        }
        const notFound = join(dist, '404.html');
        if ((req.headers.accept ?? '').includes('text/html') && existsSync(notFound)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          return res.end(readFileSync(notFound));
        }
        return next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), staticRouteCopies()],
});
