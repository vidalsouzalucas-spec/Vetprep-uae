const CACHE="vet3d-5f9a21eb7c";
const FILES=["./", "index.html", "core.js", "heart.js", "dog.js", "surgery.js", "app.js", "three.min.js", "font.woff2", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
// VetPrep shares this site and clears other caches when it updates, so the page asks for a refill each time it opens.
const fill=()=>caches.open(CACHE).then(async c=>{for(const f of FILES)if(!await c.match(f))await c.add(new Request(f,{cache:"reload"}))});
self.addEventListener("install",e=>e.waitUntil(fill().then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("vet3d-")&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("message",e=>{if(e.data==="fill")e.waitUntil(fill().catch(()=>{}))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true})).then(h=>h||fetch(e.request)))});
