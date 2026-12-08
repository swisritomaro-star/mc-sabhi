/* MINDOX - service-worker.js : cache hors ligne (Phase 1) */

const CACHE = 'mindox-v1.6.0';

const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/themes.css',
  './css/style.css',
  './css/responsive.css',
  './js/data.js',
  './js/language.js',
  './js/storage.js',
  './js/search.js',
  './js/navigation.js',
  './js/app.js',
  './js/pages.js',
  './js/kit.js',
  './js/avkit.js',
  './js/videokit.js',
  './js/seckit.js',
  './js/geokit.js',
  './js/lib/gif.js',
  './js/lib/gif.worker.js',
  './js/lib/qrcode.js',
  './js/lib/jsqr.js',
  './js/lib/jszip.js',
  './js/lib/jsbarcode.js',
  './js/lib/piexif.js',
  './js/lib/pdf-lib.js',
  './js/lib/pdf.min.js',
  './js/lib/pdf.worker.min.js',
  './js/lib/fontkit.js',
  './js/pdfkit.js',
  './js/pdfcrypto.js',
  './js/bizkit.js',
  './assets/fonts/cairo.ttf',
  './assets/fonts/amiri.ttf',
  './assets/fonts/cairo-arabic.woff2',
  './assets/fonts/cairo-latin.woff2',
  './assets/fonts/cairo-latin-ext.woff2',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(e.request).then(res => {
        if (res.ok && new URL(e.request.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
