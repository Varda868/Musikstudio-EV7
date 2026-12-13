const V='ev7-v8',FILES=['./','index.html','manifest.webmanifest','logo.jpg','icon-192.png','icon-512.png','icon-mask.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if((res.ok||res.type==='opaque')&&(new URL(e.request.url).origin===location.origin||/fonts\.g|jsdelivr|cdnjs/.test(e.request.url))){const c=res.clone();caches.open(V).then(x=>x.put(e.request,c))}return res}).catch(()=>caches.match('index.html'))))});
