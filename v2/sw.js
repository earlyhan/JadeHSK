const version='jade2-01',core=['./','index.html','manifest.webmanifest','jade.css','studio.css','app.js','studio.js','writer.js','data/course.js',...['192.png','512.png','apple-touch-icon.png','jade.svg','seasons.webp','cranes.webp','brush.woff','manrope.woff'].map(n=>'assets/'+n)]
const extra=['data/strokes.json',...Array.from({length:41},(_,i)=>'data/audio'+i+'.json')]
const urls=new Set([...core,...extra].map(n=>new URL(n,self.registration.scope).href))
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(core)))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 if(e.request.method!=='GET'||!urls.has(e.request.url))return
 e.respondWith(caches.open(version).then(async c=>{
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
  const c=await caches.open(version)
  for(const [i,url] of extra.entries()){
   send('Загрузка · '+Math.round(i/extra.length*100)+'%')
   if(!await c.match(url))await c.add(url)
  }
  send('Курс доступен офлайн ✓')
 })().catch(()=>send('Проверь сеть и свободное место')))
}
