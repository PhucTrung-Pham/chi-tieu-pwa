const CACHE_NAME = 'chi-tieu-pwa-shell-v50';

const APP_SHELL_ASSETS = [
  // './' only: Firebase Hosting redirects index.html, and a redirected copy cannot be shown offline
  './',
  './styles.css',
  './firebase-config.js',
  './firebase-adapter.js',
  './app.js',
  './pupi-motion.js',
  './manifest.json',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Never cache non-GET requests (e.g., POST API calls)
  if (req.method !== 'GET') {
    return;
  }

  const url = new URL(req.url);

  // Strictly NEVER cache Google Apps Script or cross-origin API endpoints
  if (
    url.hostname === 'script.google.com' ||
    url.hostname === 'script.googleusercontent.com' ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  // Network-first with cache fallback for all same-origin app shell files
  // Prevents HTML/JS/CSS version mismatch after updates while preserving offline support
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          const cacheKey = req.mode === 'navigate' ? './' : req;
          caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req.mode === 'navigate' ? './' : req)
      )
  );
});
