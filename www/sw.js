/* Hors ligne : réseau d'abord pour la page, copie locale sinon. Changez VERSION si vous modifiez la liste. */
const VERSION = 'compteur-16';
const FILES = ['./', 'index.html', 'platform.js', 'lecteur.js', 'modele.js', 'modele-six.js', 'vendor/capacitor.js', 'vendor/preferences.js', 'vendor/app.js', 'fonts.css', 'manifest.webmanifest', 'icons/192.png', 'icons/512.png', 'icons/apple.png',
  ...['anton-latin-400', 'bangers-latin-400', 'fredoka-latin-700', 'lilita-one-latin-400', 'righteous-latin-400', 'russo-one-latin-400', 'rubik-latin-400', 'rubik-latin-500', 'rubik-latin-600', 'rubik-latin-700', 'rubik-latin-900'].map(f => `fonts/${f}-normal.woff2`)];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('compteur-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(VERSION).then(x => x.put(e.request, c))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
