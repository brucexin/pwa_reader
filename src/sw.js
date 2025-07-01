// // Basic service worker for static file caching (placeholder)
// self.addEventListener('install', event => {
//   self.skipWaiting();
//   event.waitUntil(
//     caches.open('static-v1').then(cache => cache.addAll([
//       '/',
//       '/index.html',
//       '/src/main.js',
//       // Add more static assets as needed
//     ]))
//   );
// });

// self.addEventListener('fetch', event => {
//   event.respondWith(
//     caches.match(event.request).then(response => response || fetch(event.request))
//   );
// });
