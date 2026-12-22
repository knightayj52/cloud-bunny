const prefix='cloud-bunny-shell-', version=prefix+'8.3',root=self.registration.scope
const assets=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'].map(f=>new URL(f,root).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const url=new URL(e.request.url);url.search='';url.hash=''
 const link=url.href===root?assets[0]:url.href
 if(!assets.includes(link))return
 e.respondWith((async()=>{
 const cache=await caches.open(version)
 const saved=await cache.match(link)
 if(link!==assets[0]&&saved)return saved
 try{
  const response=await fetch(link,{cache:'no-cache'})
  if(response.ok&&response.type!=='opaque'){
   try{await cache.put(link,response.clone())}catch{}
   return response
  }
  return saved||response
 }catch(err){if(saved)return saved;throw err}
 })())
})
