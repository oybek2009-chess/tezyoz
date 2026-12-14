/* Tezyoz — oflayn rejim (service worker)
   - Sahifa (HTML): avval internetdan, bo'lmasa saqlangan nusxadan.
   - Versiyali fayllar (?v=...): saqlangan nusxadan, yo'q bo'lsa internetdan olinib saqlanadi.
     Har bir yangi versiyaning manzili boshqacha bo'lgani uchun eski fayl yangi sahifaga aralashmaydi.
   - Shriftlar va ikonkalar: saqlangan nusxa darhol, orqa fonda yangilanadi.
   - Onlayn reyting (Supabase) hech qachon saqlanmaydi. */
const CACHE = "tezyoz";
const FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

/* sahifa o'zi yuklagan fayllar ro'yxatini yuboradi: birinchi ochilishdayoq hammasi saqlanadi */
self.addEventListener("message", (e) => {
  const urls = e.data && Array.isArray(e.data.cache) ? e.data.cache : [];
  e.waitUntil(
    caches.open(CACHE).then((c) =>
      Promise.all(urls.map(async (u) => {
        try {
          if (await c.match(u)) return;
          const url = new URL(u, self.registration.scope);
          const r = await fetch(url, { mode: url.origin === location.origin ? "same-origin" : "no-cors", credentials: "omit" });
          if (r.ok || r.type === "opaque") await put(c, url.href, r);
        } catch (er) { /* keyingi safar */ }
      }))
    )
  );
});

/* bir xil fayl yangi versiyada saqlansa, eskisini o'chiramiz */
async function put(c, href, res) {
  const url = new URL(href);
  if (url.origin === location.origin && url.searchParams.has("v")) {
    for (const k of await c.keys()) {
      const ku = new URL(k.url);
      if (ku.pathname === url.pathname && ku.search !== url.search) await c.delete(k);
    }
  }
  await c.put(href, res);
}

/* kesh ishlamasa (ba'zi brauzerlar yoki maxfiy rejim) — oddiy internet orqali */
const open = () => caches.open(CACHE).catch(() => null);
const match = (c, req, o) => (c ? c.match(req, o).catch(() => undefined) : Promise.resolve(undefined));

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  if (!same && !FONT_HOSTS.includes(url.hostname)) return; // reyting va boshqalar — faqat internet

  if (req.mode === "navigate") {
    e.respondWith((async () => {
      const c = await open();
      const key = new URL("./", self.registration.scope).href;
      try {
        const r = await fetch(req);
        if (r.ok && c) c.put(key, r.clone()).catch(() => {});
        return r;
      } catch (er) {
        return (await match(c, key)) || (await match(c, req, { ignoreSearch: true })) || Response.error();
      }
    })());
    return;
  }

  if (same && url.searchParams.has("v")) {
    e.respondWith((async () => {
      const c = await open();
      const hit = await match(c, req);
      if (hit) return hit;
      const r = await fetch(req);
      if (r.ok && c) e.waitUntil(put(c, req.url, r.clone()).catch(() => {}));
      return r;
    })());
    return;
  }

  e.respondWith((async () => {
    const c = await open();
    const hit = await match(c, req);
    const net = fetch(req).then((r) => {
      if ((r.ok || r.type === "opaque") && c) return c.put(req, r.clone()).catch(() => {}).then(() => r);
      return r;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || Response.error();
  })());
});
