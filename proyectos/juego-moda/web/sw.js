// Funciona sin conexión: guarda en el móvil los archivos del juego.
// __VERSION__ lo sustituye el publicador en cada versión, para que no se mezclen versiones viejas y nuevas.
const VERSION = '__VERSION__';
const CACHE = 'calle-de-la-moda-' + VERSION;
const ARCHIVOS = [
  './', 'index.html', 'manifest.webmanifest', 'icono.svg', 'css/estilos.css',
  'js/app.js', 'js/catalogo.js', 'js/estado.js', 'js/leer-enlace.js', 'js/muneca.js', 'js/ui.js',
  'js/geom.js', 'js/dibujo.js', 'js/personaje.js', 'js/cuerpo.js', 'js/cara.js', 'js/molde.js', 'js/prendas.js', 'js/bajos.js', 'js/calzado.js', 'js/complementos.js',
  'js/vistas/calle.js', 'js/vistas/probador.js', 'js/vistas/anadir.js', 'js/vistas/armario.js', 'js/vistas/ficha.js', 'js/vistas/personaje.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k.startsWith('calle-de-la-moda-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // Fuentes de Google: primero la red y, si falla, lo guardado
  if (url.origin !== location.origin) {
    if (!/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return;
    e.respondWith(
      fetch(e.request).then((r) => { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); return r; })
        .catch(() => caches.match(e.request))
    );
    return;
  }
  // Archivos del juego: primero lo guardado (ignorando el ?v=...), si no, la red
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((g) => g || fetch(e.request))
  );
});
