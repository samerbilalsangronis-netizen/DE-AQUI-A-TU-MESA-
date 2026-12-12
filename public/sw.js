/* De Aquí a Tu Mesa — service worker
 * - Web Push: muestra el aviso y al tocarlo abre (o enfoca) la pantalla indicada.
 * - Sin conexión: los archivos de la app quedan en caché y las páginas caen en /offline.
 * Cambia VERSION para forzar la actualización de la caché.
 */
const VERSION = "dam-v1";
const STATIC = `${VERSION}-static`;
const IMAGES = `${VERSION}-img`;
const SHELL = ["/offline.html", "/icons/icon-192.png", "/icons/badge-96.png", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC)
      .then((c) => c.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function trimCache(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase y demás: directo a la red

  // Páginas: siempre de la red (datos frescos); sin conexión, la pantalla /offline
  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(() => caches.match("/offline.html")));
    return;
  }

  // JS/CSS con hash y fuentes: nunca cambian → caché primero
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(STATIC).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
    return;
  }

  // Fotos de productos y negocios: la de caché al instante y se actualiza por detrás
  if (/^\/(products|businesses|placeholders)\//.test(url.pathname) || url.pathname.startsWith("/_next/image")) {
    event.respondWith(
      caches.open(IMAGES).then(async (cache) => {
        const hit = await cache.match(req);
        const net = fetch(req)
          .then((res) => {
            if (res.ok) {
              cache.put(req, res.clone());
              trimCache(IMAGES, 300);
            }
            return res;
          })
          .catch(() => hit);
        return hit || net;
      }),
    );
  }
});

// ---------------------------------------------------------------------------
// Web Push
// ---------------------------------------------------------------------------
function show(data) {
  const title = data.title || "De Aquí a Tu Mesa";
  return self.registration.showNotification(title, {
    body: data.body || "",
    tag: data.tag,
    renotify: !!data.tag,
    requireInteraction: !!data.requireInteraction,
    icon: "/icons/icon-192.png",
    badge: "/icons/badge-96.png",
    vibrate: data.requireInteraction ? [400, 150, 400, 150, 400] : [200, 100, 200],
    timestamp: Date.now(),
    data: { url: data.url || "/" },
  });
}

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  event.waitUntil(
    Promise.all([
      show(data),
      // si la app está abierta, que se actualice al instante
      self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => list.forEach((c) => c.postMessage({ type: "push", data }))),
    ]),
  );
});

// Avisos locales pedidos por la página (modo demo / pestaña en segundo plano)
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "notify") event.waitUntil(show(event.data.data || {}));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/", self.location.origin);
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      // misma pantalla ya abierta → enfocarla; si no, cualquier ventana de la app → navegarla
      const same = list.find((c) => new URL(c.url).pathname === target.pathname);
      if (same) return same.focus();
      const any = list.find((c) => "navigate" in c);
      if (any) return any.navigate(target.href).then((c) => c && c.focus());
      return self.clients.openWindow(target.href);
    }),
  );
});
