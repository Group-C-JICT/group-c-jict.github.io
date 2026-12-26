// Service worker sederhana: menyimpan "kulit" aplikasi (bukan data) supaya bisa dipasang
// dan tetap terbuka cepat. Data selalu diambil langsung dari web app Group C.
const VERSI = "gc-v4";
const KULIT = ["./", "./index.html", "./manifest.webmanifest", "./ikon/ikon-192.png", "./ikon/ikon-512.png", "./ikon/favicon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(KULIT)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSI).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;            // web app Google: tidak disentuh
  // jaringan dulu, cadangan dari cache (supaya pembaruan langsung terpakai)
  e.respondWith(fetch(e.request).then(r => {
    const salin = r.clone();
    caches.open(VERSI).then(c => c.put(e.request, salin));
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match("./index.html"))));
});
