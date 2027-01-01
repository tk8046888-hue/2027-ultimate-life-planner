const cacheName='willow-__VERSION__'
const assets=__ASSETS__
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets.map(path=>new Request(path,{cache:'reload'}))))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('willow-')&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin)return
 const path=u.pathname==='/'?'/index.html':u.pathname
 if(!assets.includes(path))return
 e.respondWith(caches.open(cacheName).then(async c=>(await c.match(path))||fetch(e.request)))
})
