// Klim de Ben Nevis! - zorgt dat het spel ook zonder internet werkt.
// Eigen bestanden: eerst online kijken naar de nieuwste versie, zonder internet de laatst bewaarde versie.
// Lettertype van Google: één keer ophalen en daarna bewaren.
const CACHE = "ben-nevis";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => { e.waitUntil(self.clients.claim()); });

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.origin === location.origin) {
    const key = req.mode === "navigate" ? "./" : url.pathname;
    e.respondWith(
      fetch(url.href, { cache: "no-cache" }).then(r => {
        if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
        return r;
      }).catch(() =>
        caches.match(key).then(r => r || caches.match(req, { ignoreSearch: true })).then(r => r || caches.match("./"))
      )
    );
    return;
  }

  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(r => {
        if (r.ok || r.type === "opaque") { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return r;
      }))
    );
  }
});
