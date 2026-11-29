import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'

// Pre-cache everything except font subsets the content never uses (English and Swahili need Latin only).
// Those still load from the network if a page ever needs them.
const unusedFontSubset = /-(cyrillic|cyrillic-ext|greek|vietnamese|symbols\d*)-.*\.woff2$/
const assets = (await readdir('dist/assets')).sort()
  .filter((name) => !unusedFontSubset.test(name))
  .map((name) => `/assets/${name}`)
const paths = ['/index.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', ...assets]
const hash = createHash('sha256')
for (const path of paths) {
  hash.update(path).update(await readFile(`dist${path}`))
}
const cacheName = `dsa-guide-${hash.digest('hex').slice(0, 16)}`
const worker = `
const cacheName = ${JSON.stringify(cacheName)}
const paths = ${JSON.stringify(paths)}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(paths)))
})

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('dsa-guide-') && name !== cacheName) await caches.delete(name)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (request.mode === 'navigate' && ['/', '/index.html'].includes(url.pathname)) {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(cacheName)
      return (await cache.match('/index.html', { ignoreVary: true })) ?? Response.error()
    }))
  } else if (paths.includes(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName)
      return (await cache.match(url.pathname, { ignoreVary: true })) ?? fetch(request)
    })())
  }
})
`

await writeFile('dist/sw.js', worker)
