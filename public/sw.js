'use strict';
// Uyir Nanban by CodeQor — offline shell.
// Cache-first for the app shell (emergency numbers + accident steps are
// embedded in app.js/index.html, so they open without internet).
// API data is NEVER cached. Navigation falls back to the cached shell.
const CACHE = 'uyir-nanban-v2-night-dawn';
const SHELL = ['/', '/index.html', '/app.js', '/styles.css', '/manifest.webmanifest', '/icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // maps/share links go straight out
  if (url.pathname.startsWith('/api/')) return; // live data only, never cached

  // Cache-first shell: instant emergency screen, refresh cache in background.
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      const network = fetch(request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(() => null);
      if (cached) {
        event.waitUntil(network); // stale-while-revalidate
        return cached;
      }
      return network.then((res) => res || caches.match('/index.html'));
    })
  );
});

// Reminder / check-in notifications: tap opens the app at the right screen.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || '/#/home';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.navigate(target).catch(() => {});
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    })
  );
});
