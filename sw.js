// Each deployment directory owns a separate cache. Other applications on this origin are untouched.
const root = self.registration.scope
const prefix = 'calculus-lab@' + root + '#'
const cacheName = prefix + 'b59d6871750c3ba023b7'
const files = ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'].map(
  (name) => new URL(name, root).href,
)
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const store = await caches.open(cacheName)
      await store.addAll(files.map((url) => new Request(url, { cache: 'reload' })))
      await self.skipWaiting()
    })(),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name)
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  url.search = ''
  url.hash = ''
  const target = url.href === root ? files[0] : url.href
  if (!files.includes(target)) return
  event.respondWith(
    (async () => {
      const store = await caches.open(cacheName)
      return (await store.match(target)) || fetch(req)
    })(),
  )
})
