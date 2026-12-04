// Retire the old offline cache; cloud responses must never be cached.
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil((async()=>{await caches.delete('soundtrack-v1');await self.registration.unregister();await self.clients.claim();})()));
