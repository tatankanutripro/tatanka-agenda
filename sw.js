/* TATANKA Agenda: prima la rete, la copia salvata serve solo senza internet. Tocca solo le proprie copie. */
const C='agenda-15',F=['./','index.html','cliente.html','cliente','comune.js','comune.css','manifest.json','cliente.json','logo-neutro.png','icon_192.png','logo.png','guida-allenatore.html','guida-cliente.html','video-allenatore.jpg','video-cliente.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('agenda-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope)||/\.mp4/.test(r.url))return;
  e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,y)))}return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||Response.error())));
});
