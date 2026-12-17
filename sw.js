// Retiring the service worker for now: while the app is changing every few
// minutes, a SW's own update timing was causing stale builds to keep showing
// on devices that had visited earlier — confirmed via curl that the server
// always has the current files with no cache headers at all, so the
// staleness was entirely this SW's own cache storage. This version cleans
// itself off any device that still has an earlier one installed, then
// unregisters so plain network fetches (no caching layer in the way) take
// over. Revisit proper offline support once the UI has stabilized.
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window' });
    clients.forEach((client) => client.navigate(client.url));
  })());
});
