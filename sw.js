// Start ohne Netz. Bei JEDER Änderung die Version hochzählen, sonst sehen Geräte die neue Fassung nie.
// Alle Apps unter benediktcohaupt.github.io teilen sich den Speicher: nur eigene Caches (wocheneinkauf-app-) löschen.
const APP = 'wocheneinkauf-app-v7';
const FILES = ['./', 'app.js', 'sync.js', 'manifest.webmanifest', 'icon-180.png?v=1', 'icon-192.png?v=1', 'lib/jspdf.umd.min.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(APP).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('wocheneinkauf-app-') && n !== APP).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
// Zuerst der gespeicherte Stand: startet sofort, und alle Dateien stammen aus einer Version.
// Neue Versionen lädt der Browser im Hintergrund; die App übernimmt sie direkt nach dem Öffnen oder bietet sie an.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(APP).then(async c => (await c.match(r.mode === 'navigate' ? './' : r)) || fetch(r)));
});
