 /* نسخة الكاش — زوّد الرقم ده مع كل نشر عشان الأجهزة المثبتة تجيب النسخة الجديدة */
const CACHE = 'q7m-dash-v12';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    (async () => {
      const c = await caches.open(CACHE);
      await Promise.all(
        ASSETS.map(async (u) => {
          try {
            const r = await fetch(new Request(u, { cache: 'reload' }));
            if (r && r.ok) await c.put(u, r);
          } catch (err) {
            /* لو عنصر مش متاح منفعّلش التثبيت يفشل */
          }
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  /* الصفحة نفسها: من الشبكة الأول (بدون كاش المتصفح)، والكاش للطوارئ بس */
  if (req.mode === 'navigate') {
    e.respondWith(
      (async () => {
        try {
          const fresh = await fetch(new Request(req.url, { cache: 'no-store', credentials: 'same-origin' }));
          if (fresh && fresh.ok) {
            const c = await caches.open(CACHE);
            c.put('./index.html', fresh.clone());
          }
          return fresh;
        } catch (err) {
          const hit = (await caches.match('./index.html')) || (await caches.match('./'));
          return hit || new Response('offline', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } });
        }
      })()
    );
    return;
  }

  /* باقي الملفات: الكاش الأول */
  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && new URL(req.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
