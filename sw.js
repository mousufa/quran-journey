/* Quran Journey service worker: works offline (text, translations, app), recitation streams online. */
const CACHE = 'qj-v1';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'data/meta.json', 'data/ar.json', 'data/en.json', 'data/ml.json', 'data/tj.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.hostname.includes('islamic.network')) return; // audio: straight from the network
  const isApp = u.origin === location.origin, isFont = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!isApp && !isFont) return;
  // app code: network first so updates arrive; data and fonts: cache first
  const codeFile = isApp && /\/(index\.html|app\.js|style\.css)?$|\.(js|css|html)$/.test(u.pathname) && !u.pathname.includes('/data/');
  if (codeFile) {
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; })
      .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
  } else {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; })));
  }
});

const MSG = {
  m: ['Morning Quran', 'Begin the day with the words of Allah. Your morning ayahs are waiting.'],
  e: ['After Maghrib', 'The sun has set — return to the Quran for a few minutes.'],
  n: ['Before sleep', 'End the day with Al-Mulk and Ayat al-Kursi. Allah is always near.'],
  a: ['Quran Journey', 'Keep your streak alive — even a few ayahs is a gift.']
};
self.addEventListener('periodicsync', e => {
  if (e.tag !== 'qj-daily') return;
  const h = new Date().getHours(), k = h >= 3 && h < 12 ? 'm' : h >= 17 && h < 20 ? 'e' : h >= 20 || h < 3 ? 'n' : 'a';
  e.waitUntil(self.registration.showNotification(MSG[k][0], {body: MSG[k][1], icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'qj-daily'}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: 'window'}).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow('./#today')));
});
