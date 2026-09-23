// ObraSync Service Worker — Suporte Offline no Canteiro de Obras
const CACHE_NAME = "obrasync-pwa-v1";
const STATIC_ASSETS = [
  "/",
  "/dashboard",
  "/icon.jpg",
  "/apple-icon.jpg",
  "/manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Estratégia Network-First para APIs e navegação dinâmica com fallback para cache
self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Ignora requisições de mutação (POST/PATCH/DELETE) ou externas não estáticas
  if (request.method !== "GET" || request.url.includes("/api/")) {
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        // Clona resposta para atualizar cache de arquivos estáticos
        if (response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseClone);
          });
        }
        return response;
      })
      .catch(() => {
        // Em caso de falta de sinal, busca do cache
        return caches.match(request);
      })
  );
});
