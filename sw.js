// QERVYN offline support. Bump CACHE when the app changes so testers get the new version.
const CACHE='habitiq-v3.5';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 // the page itself: try the network first so testers get updates, fall back to the saved copy offline
 // (only the app page is saved as the offline app; other pages such as about.html are saved under their own name)
 if(r.mode==='navigate'){const app=/\/(index\.html)?$/.test(u.pathname);e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(app?'./index.html':r,c))}return res}).catch(()=>caches.match(app?'./index.html':r).then(h=>h||caches.match('./index.html'))));return}
 // icons, manifest and the font: answer from the cache, refresh it in the background
 if(u.origin===location.origin||u.host==='fonts.googleapis.com'||u.host==='fonts.gstatic.com'){
  e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res}).catch(()=>hit);return hit||net}))}});
