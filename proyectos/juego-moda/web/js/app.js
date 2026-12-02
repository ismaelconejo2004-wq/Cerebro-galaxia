// Arranque: escala del escenario, navegación por hash y registro de la app instalable.
import { calle } from './vistas/calle.js';
import { probador } from './vistas/probador.js';
import { anadir } from './vistas/anadir.js';
import { armario } from './vistas/armario.js';
import { ficha } from './vistas/ficha.js';
import { personaje } from './vistas/personaje.js';

const ANCHO = 844;
const ALTO = 390;
const escenario = document.getElementById('escenario');
let vista = document.getElementById('vista');

// El escenario mide siempre 844x390 y se escala para llenar la pantalla sin deformarse.
function escalar() {
  const a = document.activeElement;
  if (a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)) return; // el teclado del móvil no debe encoger el juego
  const w = window.innerWidth;
  const h = window.innerHeight;
  document.documentElement.style.setProperty('--escala', String(Math.min(w / ANCHO, h / ALTO)));
}
window.addEventListener('resize', escalar);
window.addEventListener('orientationchange', () => setTimeout(escalar, 150));
escalar();

const RUTAS = { calle, probador, anadir, armario, ficha, personaje };

function ir() {
  const trozos = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/');
  const nombre = RUTAS[trozos[0]] ? trozos[0] : 'calle';
  // Cada pantalla pone sus propios eventos en "vista"; la sustituimos para no acumularlos.
  const nueva = vista.cloneNode(false);
  vista.replaceWith(nueva);
  vista = nueva;
  escenario.querySelectorAll('.velo').forEach((v) => v.cancelar && v.cancelar());
  try {
    RUTAS[nombre](nueva, trozos[1]);
  } catch (e) {
    console.error(e);
    nueva.innerHTML = '<div class="pantalla"><p class="vacio">Algo ha ido mal. <a href="#calle">Volver a la calle</a></p></div>';
  }
  const t = nueva.querySelector('h1');
  if (t) t.focus({ preventScroll: true });
}
window.addEventListener('hashchange', ir);
ir();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
