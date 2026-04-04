/* Offline-safe shell: cache static assets; API calls stay network-first. */
const CACHE = 'retina-v1'
self.addEventListener('install', (e) => {
  self.skipWaiting()
})
self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim())
})
self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET' || request.url.includes('/localhost:8000')) return
  e.respondWith(
    caches.open(CACHE).then((cache) =>
      fetch(request)
        .then((res) => {
          cache.put(request, res.clone())
          return res
        })
        .catch(() => caches.match(request))
    )
  )
})
