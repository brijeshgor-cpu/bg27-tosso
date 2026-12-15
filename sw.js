/* Offline support for BG27 Tosso.
   The game page is fetched fresh when online (so updates arrive) and served from the cache when offline.
   Icons, guide images and fonts are served from the cache first. */
const CACHE = "tosso-v1";
const CORE = ["./", "./index.html", "./manifest.webmanifest",
  "./icons/icon.svg", "./icons/apple-touch-icon.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/favicon-32.png",
  "./help/table.jpg", "./help/follow.jpg", "./help/break.jpg", "./help/clean.jpg", "./help/win.jpg"];
const FONTS = "https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700&family=Inter:wght@400;500;600&display=swap";

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE);
    try { // fonts are a bonus: the page falls back to system fonts without them
      const css = await fetch(FONTS); await c.put(FONTS, css.clone());
      const urls = [...(await css.text()).matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]);
      await Promise.all(urls.map(u => fetch(u).then(r => r.ok && c.put(u, r)).catch(() => {})));
    } catch (_) {}
    self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const isPage = req.mode === "navigate" || (url.origin === location.origin && url.pathname.endsWith("/index.html"));
  if (isPage) { // network first, cache as fallback
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        const r = await fetch(req);
        if (r.ok) c.put("./index.html", r.clone());
        return r;
      } catch (_) {
        return (await c.match("./index.html")) || (await c.match("./")) || Response.error();
      }
    })());
    return;
  }
  const ours = url.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!ours && !font) return;
  e.respondWith((async () => { // cache first, then network (and keep a copy)
    const c = await caches.open(CACHE);
    const hit = await c.match(req, { ignoreSearch: ours });
    if (hit) return hit;
    try { const r = await fetch(req); if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; }
    catch (_) { return Response.error(); }
  })());
});
