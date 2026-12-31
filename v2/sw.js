const version='jade2-13',core=['./','auth/config.js?v=07','auth/welcome.js?v=13','auth/glass.css','index.html','manifest.webmanifest','jade.css?v=10','studio.css?v=13','app.js?v=13','studio.js?v=13','writer.js','data/course.js',...['192.png','512.png','apple-touch-icon.png','jade.svg','day.webp','night.webp','seasons.webp','cranes.webp','brush.woff','manrope.woff'].map(n=>'assets/'+n)]
const extra=['data/strokes.json',...Array.from({length:41},(_,i)=>'data/audio'+i+'.json')]
// Keep the already downloaded recordings and strokes from the first beta.
const mediaCache='jade2-01'
const media=new Set(extra.map(n=>new URL(n,self.registration.scope).href))
const urls=new Set([...core,...extra].map(n=>new URL(n,self.registration.scope).href))
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 const requests=core.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'}))
 await cache.addAll(requests)
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 if(e.request.method!=='GET'||!urls.has(e.request.url))return
 e.respondWith(caches.open(media.has(e.request.url)?mediaCache:version).then(async c=>{
  const hit=await c.match(e.request)
  if(hit)return hit
  const r=await fetch(e.request)
  if(r.ok)await c.put(e.request,r.clone()).catch(()=>{})
  return r
 }))
}
self.onmessage=e=>{
 if(e.data!=='download')return
 const send=t=>e.ports[0].postMessage(t)
 e.waitUntil((async()=>{
  const c=await caches.open(mediaCache)
  for(const [i,url] of extra.entries()){
   send('Загрузка · '+Math.round(i/extra.length*100)+'%')
   if(!await c.match(url))await c.add(url)
  }
  send('Курс доступен офлайн ✓')
 })().catch(()=>send('Проверь сеть и свободное место')))
}
