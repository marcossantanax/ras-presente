/* RAS Presente — service worker.
   Rede primeiro (para pegar atualização quando estiver online),
   cache como reserva (para abrir sem internet).
   Observação: service worker só controla a pasta de onde é servido
   (ou acima, se o servidor enviar Service-Worker-Allowed). Onde isso
   não for possível, a cópia baixada em arquivo único (.html) é a que
   garante o uso 100% offline. */
var CACHE = "ras-presente-v2026.12.28.1";
var CORE = ["./index.html", "./", "manifest.webmanifest", "icon.svg", "manifest.webmanifest"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(CORE.map(function (u) {
        return c.add(u).catch(function () { /* item opcional */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
        return hit || caches.match("./index.html");
      });
    })
  );
});
