import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { defineConfig, type Plugin } from 'vite';

/** Service worker con la lista de archivos de esta versión: el juego abre sin conexión y se actualiza entero o nada. */
const offline = (): Plugin => ({
  name: 'offline', apply: 'build', enforce: 'post',
  generateBundle(_, bundle) {
    const files = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', ...Object.keys(bundle).filter((f) => !f.endsWith('.html') && !f.endsWith('.woff')).map((f) => `./${f}`)];
    const html = bundle['index.html'], id = createHash('sha256').update(files.join()).update(html?.type === 'asset' ? String(html.source) : '').digest('hex').slice(0, 10);
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: `const NAME = 'torres-${id}', FILES = ${JSON.stringify(files)};
addEventListener('install', (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES)).then(() => skipWaiting())); });
addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('torres-') && n !== NAME).map((n) => caches.delete(n)))).then(() => clients.claim())); });
addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // La página se pide a la red para coger versiones nuevas; sin conexión, la guardada.
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('./', { cacheName: NAME })));
  else e.respondWith(caches.match(e.request, { cacheName: NAME }).then((r) => r ?? fetch(e.request)));
});
` });
  },
});
export default defineConfig({ base: './', plugins: [react(), offline()] });
