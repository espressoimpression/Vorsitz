// Offline-Speicher fuer die Vorsitz-App.
// Holt bei Internet immer die neueste Fassung (neue Wochen), sonst die gespeicherte.
const CACHE='vorsitz-v3';
const FILES=['./','index.html','weeks.json','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const net=await Promise.race([fetch(r,{cache:'no-store'}),new Promise((_,x)=>setTimeout(()=>x(new Error('timeout')),3000))]);
      if(net&&net.ok)cache.put(r,net.clone());
      return net;
    }catch(err){
      return (await cache.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?await cache.match('index.html'):Response.error());
    }
  })());
});
