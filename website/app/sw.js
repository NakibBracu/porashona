// Porashona offline support: keeps the app's own files so it opens without internet.
const CACHE='porashona-979f0cc158';
const FILES=["./", "index.html", "gre.json", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "fonts/anek-bangla-bengali-500-normal.woff2", "fonts/anek-bangla-bengali-600-normal.woff2", "fonts/anek-bangla-bengali-700-normal.woff2", "fonts/anek-bangla-latin-500-normal.woff2", "fonts/anek-bangla-latin-600-normal.woff2", "fonts/anek-bangla-latin-700-normal.woff2", "fonts/anek-bangla-latin-ext-500-normal.woff2", "fonts/anek-bangla-latin-ext-600-normal.woff2", "fonts/anek-bangla-latin-ext-700-normal.woff2", "fonts/fonts.css", "fonts/hind-siliguri-bengali-400-normal.woff2", "fonts/hind-siliguri-bengali-500-normal.woff2", "fonts/hind-siliguri-bengali-600-normal.woff2", "fonts/hind-siliguri-latin-400-normal.woff2", "fonts/hind-siliguri-latin-500-normal.woff2", "fonts/hind-siliguri-latin-600-normal.woff2", "fonts/hind-siliguri-latin-ext-400-normal.woff2", "fonts/hind-siliguri-latin-ext-500-normal.woff2", "fonts/hind-siliguri-latin-ext-600-normal.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return; // cloud backup and time checks go straight to the network
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return r}).catch(()=>hit);
    return hit||net;
  }));
});
