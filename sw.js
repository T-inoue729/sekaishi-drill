// ネット優先（更新がすぐ届く）。取得できないときだけキャッシュを使う。
const C='sekaishi-drill-v1';
const FILES=["./chusei/data.js", "./chusei/index.html", "./chusei/main.js", "./chusei/theme.css", "./gendai/data.js", "./gendai/index.html", "./gendai/main.js", "./gendai/theme.css", "./icon-180.png", "./icon-192.png", "./icon-32.png", "./icon-512.png", "./index.html", "./kindai/data.js", "./kindai/index.html", "./kindai/main.js", "./kindai/theme.css", "./kinsei/data.js", "./kinsei/index.html", "./kinsei/main.js", "./kinsei/theme.css", "./kodai/data.js", "./kodai/index.html", "./kodai/main.js", "./kodai/theme.css", "./manifest.webmanifest", "./shared/core.css", "./shared/core.js", "./shared/gen-history.js", "./", "./kodai/", "./chusei/", "./kinsei/", "./kindai/", "./gendai/"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{if(r&&r.ok&&new URL(e.request.url).origin===location.origin){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r})
 .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});
