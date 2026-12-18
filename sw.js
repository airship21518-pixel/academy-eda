const precache = [
  "apple-touch-icon.png",
  "assets/cafe-photos-vIWlSMtM.jpg",
  "assets/index-BePBY8tj.js",
  "assets/index-CwQYSYhl.css",
  "assets/menu-photos-DUDKuvoH.jpg",
  "favicon.svg",
  "icon-192.png",
  "icon-512.png",
  "index.html",
  "ios.css",
  "manifest.webmanifest",
  "register.js"
]
const scope = new URL(self.registration.scope)
const cachePrefix = `academy-food-ios:${scope.href}::`
const cacheName = `${cachePrefix}61d1654e9840d93d0843`
const indexAlias = new URL('index.html', scope)
// Some static hosts redirect index.html to the directory URL.
const assets = new Set(precache.map((path) => path === 'index.html' ? scope.href : new URL(path, scope).href))

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll([...assets].map((url) => new Request(url, {
      cache: 'reload',
      redirect: 'error',
    })))
  })())
})

self.addEventListener('activate', (event) => {
  // A new worker activates once the previous version no longer controls any clients.
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys
      .filter((key) => key.startsWith(cachePrefix) && key !== cacheName)
      .map((key) => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== scope.origin) return

  const home = request.mode === 'navigate' && (url.pathname === scope.pathname || url.pathname === indexAlias.pathname)
  if (!home && !assets.has(url.href)) return

  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    return (await cache.match(home ? scope.href : url.href)) ?? fetch(request)
  })())
})
