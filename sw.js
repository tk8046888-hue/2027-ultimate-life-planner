const cacheName='willow-buyer-2027-eec6438db486eeeec0bc'
const base=new URL(self.registration.scope).pathname
const assets=["/index.html","/manifest.webmanifest","/icon-180.png","/icon-192.png","/icon-512.png"].map(path=>base+path.slice(1))
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets.map(path=>new Request(path,{cache:'reload'}))))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('willow-buyer-2027-')&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin)return
 const path=u.pathname===base?base+'index.html':u.pathname
 if(!assets.includes(path))return
 e.respondWith(caches.open(cacheName).then(async c=>(await c.match(path))||fetch(e.request)))
})

