// Guarda la app para que abra rápido y funcione sin conexión.
// Las noticias se piden siempre a internet primero; si no hay red, se muestra la última edición guardada.
var CACHE = "periodico-__VERSION__";
var APP = ["./", "index.html", "estilos.css?v=__VERSION__", "app.js?v=__VERSION__", "manifest.webmanifest", "iconos/icono.svg", "iconos/icono-192.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(APP); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.endsWith("noticias.json")) {
    e.respondWith(fetch(new Request(e.request.url, { cache: "no-store" })).then(function (r) {
      var copia = r.clone();
      caches.open(CACHE).then(function (c) { c.put("datos/noticias.json", copia); });
      return r;
    }).catch(function () { return caches.match("datos/noticias.json"); }));
    return;
  }
  // resto: red primero (para recibir mejoras de la app), caché si no hay conexión
  // cache: "no-cache" obliga a preguntar al servidor, para no mezclar versiones viejas y nuevas
  var pedido = e.request.mode === "navigate" ? e.request : new Request(e.request.url, { cache: "no-cache" });
  e.respondWith(fetch(pedido).then(function (r) {
    var copia = r.clone();
    caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
