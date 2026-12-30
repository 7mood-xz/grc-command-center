// Offline support. The build fills in ASSETS (every file in dist) and VERSION (a hash of them),
// so each deploy installs a fresh cache and removes the old one.
const VERSION = "__VERSION__";
const ASSETS = __ASSETS__;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    // Only our own caches: every Pages site of this account shares one origin and one cache storage.
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("grc-") && k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // Pages: try the network first so a new version shows up, fall back to the saved copy offline.
  if (req.mode === "navigate") {
    // A stalled connection never fails, so give it 3 seconds before using the saved copy.
    const saved = () => caches.match("./", { ignoreSearch: true, ignoreVary: true });
    e.respondWith(new Promise((done) => {
      const timer = setTimeout(() => saved().then((r) => r && done(r)), 3000);
      fetch(req).then((r) => { clearTimeout(timer); done(r); })
        .catch(() => { clearTimeout(timer); saved().then((r) => done(r || Response.error())); });
    }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit || fetch(req)));
});
