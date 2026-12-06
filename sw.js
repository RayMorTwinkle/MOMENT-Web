const CACHE='moment-web-158a6f768b414fbe', FILES=["./index.html", "./style.css?v=158a6f768b414fbe", "./tokens.css?v=158a6f768b414fbe", "./web.css?v=158a6f768b414fbe", "./core.js?v=158a6f768b414fbe", "./content.js?v=158a6f768b414fbe", "./dictionary.js?v=158a6f768b414fbe", "./rest-scenes.js?v=158a6f768b414fbe", "./toys.js?v=158a6f768b414fbe", "./app.js?v=158a6f768b414fbe", "./web.js?v=158a6f768b414fbe", "./icon.svg?v=158a6f768b414fbe", "./manifest.webmanifest?v=158a6f768b414fbe", "./ECDICT-LICENSE.txt", "./icon.svg"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('moment-web-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname))return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return}
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
