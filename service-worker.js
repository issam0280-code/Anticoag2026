// AntiCoag AR — Service Worker
// Version cache: 2026-06-27-v2
// Remplacer ce fichier sur GitHub force les navigateurs à chercher une mise à jour.

const CACHE_NAME = "anticoag-ar-rfe2026-2026-06-27-v2";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((key) => {
        if (key !== CACHE_NAME && key.startsWith("anticoag-ar-rfe2026-")) {
          return caches.delete(key);
        }
      }))
    ).then(() => self.clients.claim())
  );
});

// Network-first pour HTML/navigation : évite que les collègues restent bloqués sur l'ancienne version.
// Cache-first pour les icônes et fichiers statiques.
self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.mode === "navigate" || request.destination === "document") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          return response;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      return cached || fetch(request).then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      });
    })
  );
});
