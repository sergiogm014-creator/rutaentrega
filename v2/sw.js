
const CACHE_NAME = "rutaentrega-v2.1-cache";

const ARCHIVOS = [
  "./",
  "./index.html",
  "./manifest.webmanifest"
];

self.addEventListener("install", event => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(ARCHIVOS);
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter(key =>
            key.startsWith("rutaentrega-") &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      );

      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  if (url.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      try {
        const respuesta = await fetch(event.request);

        if (respuesta && respuesta.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(event.request, respuesta.clone());
        }

        return respuesta;

      } catch (error) {
        const guardado = await caches.match(event.request);

        if (guardado) return guardado;

        if (event.request.mode === "navigate") {
          return caches.match("./index.html");
        }

        return Response.error();
      }
    })()
  );
});
