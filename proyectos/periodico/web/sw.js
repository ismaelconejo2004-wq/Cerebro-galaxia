// Guarda la app para que abra rápido y funcione sin conexión.
// Las noticias se piden siempre a internet primero; si no hay red, se muestra la última edición guardada.
var CACHE = "periodico-__VERSION__";
var APP = ["./", "index.html", "estilos.css?v=__VERSION__", "app.js?v=__VERSION__", "manifest.webmanifest", "iconos/icono.svg", "iconos/icono-192.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(APP); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE && k !== "periodico-avisos"; }).map(function (k) { return caches.delete(k); }));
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

// ---------------------------------------------------------------- avisos de noticias importantes
// Con la app instalada en Chrome/Android, el navegador despierta al service worker de vez en cuando
// ("periodicsync") para comprobar si hay una noticia muy contrastada y avisar aunque la app esté cerrada.
function esImportante(n) { return n.nivel === "contrastada" && (n.n_fuentes >= 7 || (n.n_paises || 1) >= 4); }
function comprobarYAvisar() {
  return fetch("datos/noticias.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) {
    var candidatas = d.noticias.filter(esImportante).filter(function (n) { return Date.now() - new Date(n.ultima).getTime() < 6 * 3600000; });
    if (!candidatas.length) return;
    return caches.open("periodico-avisos").then(function (c) {
      return c.match("avisados").then(function (r) { return r ? r.json() : []; }).then(function (vistos) {
        var nueva = candidatas.filter(function (n) { return vistos.indexOf(n.id) < 0; })[0];
        if (!nueva) return;
        vistos.push(nueva.id);
        return c.put("avisados", new Response(JSON.stringify(vistos.slice(-200)))).then(function () {
          return self.registration.showNotification(nueva.titulo, {
            body: nueva.n_fuentes + " medios" + (nueva.n_paises > 1 ? " de " + nueva.n_paises + " países" : ""),
            tag: nueva.id, icon: "iconos/icono-192.png", badge: "iconos/icono-192.png", data: { url: "./#n-" + nueva.id }
          });
        });
      });
    });
  }).catch(function () {});
}
self.addEventListener("periodicsync", function (e) {
  if (e.tag === "noticias") e.waitUntil(comprobarYAvisar());
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (ws) {
    for (var i = 0; i < ws.length; i++) { if ("focus" in ws[i]) { ws[i].navigate(url).catch(function () {}); return ws[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
