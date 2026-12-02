// Guarda la app en el dispositivo para que abra rápido y funcione sin conexión
// (por ejemplo, repasar tarjetas en el metro). Los datos del estudiante están en localStorage.
var CACHE = "estudio-__VERSION__";
var V = "?v=__VERSION__";
var APP = ["./", "index.html", "estilos.css" + V, "manifest.webmanifest", "iconos/icono.svg", "iconos/icono-192.png"]
  .concat(["config", "i18n", "datos", "fsrs", "plan", "texto", "ia", "sintaxis", "importar", "google", "app"].map(function (n) { return "js/" + n + ".js" + V; }));

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(APP); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("estudio-") === 0 && k !== CACHE && k !== "estudio-avisos"; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  // Tipografías y librerías externas (pdf.js, Tesseract): caché primero, para que funcionen sin conexión
  if (url.origin !== location.origin) {
    if (/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.test(url.host)) {
      e.respondWith(caches.match(e.request).then(function (r) {
        return r || fetch(e.request).then(function (resp) {
          var copia = resp.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
          return resp;
        });
      }));
    }
    return;
  }
  // La app: red primero (para recibir mejoras), caché si no hay conexión
  var pedido = e.request.mode === "navigate" ? e.request : new Request(e.request.url, { cache: "no-cache" });
  e.respondWith(fetch(pedido).then(function (r) {
    var copia = r.clone();
    caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
    return r;
  }).catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match("index.html"); }); }));
});

// ---- Recordatorio diario: con la app instalada (Chrome/Android) el navegador despierta este código de vez en cuando.
// Si por la tarde quedan bloques o tarjetas de hoy, avisa una vez.
function recordar() {
  return caches.open("estudio-avisos").then(function (c) {
    return c.match("resumen").then(function (r) { return r ? r.json() : null; }).then(function (res) {
      var ahora = new Date(), hoy = ahora.getFullYear() + "-" + String(ahora.getMonth() + 1).padStart(2, "0") + "-" + String(ahora.getDate()).padStart(2, "0");
      if (!res || !res.activo || ahora.getHours() < 17) return;
      if (res.fecha !== hoy || (!res.bloques && !res.tarjetas)) return;
      return c.match("avisado").then(function (a) { return a ? a.text() : ""; }).then(function (dia) {
        if (dia === hoy) return;
        return c.put("avisado", new Response(hoy)).then(function () {
          return self.registration.showNotification(res.titulo, { body: res.texto, tag: "recordatorio", icon: "iconos/icono-192.png", badge: "iconos/icono-192.png", data: { url: "./#/hoy" } });
        });
      });
    });
  }).catch(function () {});
}
self.addEventListener("periodicsync", function (e) { if (e.tag === "recordatorio") e.waitUntil(recordar()); });
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || "./#/hoy";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (ws) {
    for (var i = 0; i < ws.length; i++) { if ("focus" in ws[i]) { ws[i].navigate(url).catch(function () {}); return ws[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
