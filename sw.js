// My Teams service worker: app opens fast and works offline with the last data seen.
const V='my-teams-v4';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const isImg=u=>/\.(png|jpe?g|gif|webp|svg)(\?|$)/i.test(u.pathname)||/a\.espncdn\.com|thumbs\.redditmedia|preview\.redd\.it|i\.redd\.it/.test(u.host);
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(isImg(u)){ // images: cache first
    e.respondWith(caches.open(V+'-img').then(async c=>{const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}));
    return;
  }
  // everything else (app + live data): network first, fall back to last copy offline
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(u.origin===location.origin?V:V+'-data').then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));
});
