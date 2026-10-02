/* ==========================================================================
   PROJECT ZARA: OFFLINE SERVICE WORKER
   100% Offline Caching for Sanctuary App
   ========================================================================== */

const CACHE_NAME = 'zara-sanctuary-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './css/main.css',
  './css/cosmic.css',
  './css/components.css',
  './js/audio.js',
  './js/canvas3d.js',
  './js/letters.js',
  './js/studio.js',
  './js/terminal.js',
  './js/milestones.js',
  './js/capsule.js',
  './js/game.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('🌌 [ServiceWorker] Pre-caching Sanctuary assets...');
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('🌌 [ServiceWorker] Purging legacy cache:', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Offline-first strategy: Return cache first, fallback to network
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).catch(() => {
        // Fallback to index if navigating
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
