// SIPENA Baleharjo - service worker: utamakan versi terbaru dari internet, simpanan dipakai hanya bila offline
const CACHE = "sipena-v2";
const AWAL = ["/", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => Promise.all(AWAL.map(x => c.add(x).catch(() => { }))))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;   // data Apps Script tidak pernah disimpan
  const kunci = r.mode === "navigate" ? "/" : r;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const s = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(kunci, s))); }
    return res;
  }).catch(() => caches.match(kunci).then(x => x || Response.error())));
});
