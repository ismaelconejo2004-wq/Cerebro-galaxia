// Pantalla "Mi personaje": nombre, piel, ojos, pelo, peinado, constitución, altura y detalles.
// A la derecha la muñeca grande se actualiza en vivo con el look que llevas puesto.
import { dibujarMuneca } from '../muneca.js';
import {
  PIELES, OJOS_COLORES, OJOS_FORMAS, PELOS, PEINADOS, CONSTITUCIONES, ALTURAS, LABIOS, GAFAS, MECHAS, SOMBRAS, CEJAS
} from '../personaje.js';
import { estado, opcionesLook, guardarPersonaje, marcarPersonajeVisto } from '../estado.js';
import { esc, ICONO_ATRAS } from '../ui.js';

const PESTANAS = [
  ['nombre', 'Nombre'], ['piel', 'Piel'], ['ojos', 'Ojos'], ['pelo', 'Pelo'], ['peinado', 'Peinado'],
  ['constitucion', 'Cuerpo'], ['maquillaje', 'Maquillaje'], ['detalles', 'Detalles']
];
// muestra de "ninguno" (sin mechas, sin sombra): blanca con una raya diagonal
const SIN = 'linear-gradient(135deg, #fff 45%, #C2185B 45%, #C2185B 55%, #fff 55%)';
const nombreDe = (lista, i) => esc(lista[i] ? lista[i].n : '');
let pestana = 'nombre';

const muestra = (campo, i, nombre, color, activo) =>
  `<button type="button" class="muestra-pers" data-campo="${campo}" data-valor="${i}" style="background:${color}" aria-label="${esc(nombre)}" aria-pressed="${activo}"></button>`;
const opcion = (campo, valor, texto, activo, extra = '') =>
  `<button type="button" class="opcion ${extra}" data-campo="${campo}" data-valor="${esc(valor)}" aria-pressed="${activo}">${esc(texto)}</button>`;
const alterna = (campo, etiqueta, activo) => opcion(campo, String(!activo), `${etiqueta}: ${activo ? 'sí' : 'no'}`, activo);

function contenido(p) {
  switch (pestana) {
    case 'nombre':
      return `<label class="et-opcion" for="p-nombre">¿Cómo te llamas?</label>
        <input id="p-nombre" class="campo-nombre" type="text" maxlength="20" value="${esc(p.nombre)}" autocomplete="off" placeholder="Lía">
        <p class="ayuda-pers">Este nombre sale en la calle junto a tu cara.</p>`;
    case 'piel':
      return `<div class="et-opcion">Tono de piel: <strong>${esc(PIELES[p.piel] ? PIELES[p.piel].n : '')}</strong></div>
        <div class="muestras-pers">${PIELES.map((x, i) => muestra('piel', i, x.n, x.c, p.piel === i)).join('')}</div>`;
    case 'ojos':
      return `<div class="et-opcion">Color de ojos: <strong>${esc(OJOS_COLORES[p.ojos] ? OJOS_COLORES[p.ojos].n : '')}</strong></div>
        <div class="muestras-pers">${OJOS_COLORES.map((x, i) => muestra('ojos', i, x.n, x.c, p.ojos === i)).join('')}</div>
        <div class="et-opcion">Forma de los ojos</div>
        <div class="opciones">${OJOS_FORMAS.map(([v, n]) => opcion('forma', v, n, p.forma === v)).join('')}</div>`;
    case 'pelo':
      return `<div class="et-opcion">Color de pelo: <strong>${nombreDe(PELOS, p.pelo)}</strong></div>
        <div class="muestras-pers">${PELOS.map((x, i) => muestra('pelo', i, x.n, x.c, p.pelo === i)).join('')}</div>
        <div class="et-opcion">Mechas: <strong>${nombreDe(MECHAS, p.mechas || 0)}</strong></div>
        <div class="muestras-pers">${MECHAS.map((x, i) => muestra('mechas', i, x.n, x.c || SIN, (p.mechas || 0) === i)).join('')}</div>`;
    case 'peinado':
      return `<div class="et-opcion">Peinado</div>
        <div class="opciones opciones-4">${PEINADOS.map(([v, n]) => opcion('peinado', v, n, p.peinado === v)).join('')}${alterna('flequillo', 'Flequillo', !!p.flequillo)}</div>`;
    case 'constitucion':
      return `<div class="et-opcion">Constitución (cambia hombros, pecho, cintura, cadera y piernas)</div>
        <div class="opciones opciones-4">${CONSTITUCIONES.map(([v, n]) => opcion('constitucion', v, n, p.constitucion === v)).join('')}</div>
        <div class="et-opcion">Altura</div>
        <div class="opciones opciones-3">${ALTURAS.map(([v, n]) => opcion('altura', v, n, p.altura === v)).join('')}</div>`;
    case 'maquillaje':
      return `<div class="et-opcion">Sombra de ojos: <strong>${nombreDe(SOMBRAS, p.sombra || 0)}</strong></div>
        <div class="muestras-pers">${SOMBRAS.map((x, i) => muestra('sombra', i, x.n, x.c || SIN, (p.sombra || 0) === i)).join('')}</div>
        <div class="et-opcion">Labios: <strong>${nombreDe(LABIOS, p.labios)}</strong></div>
        <div class="muestras-pers">${LABIOS.map((x, i) => muestra('labios', i, x.n, x.c, p.labios === i)).join('')}</div>
        <div class="opciones">${alterna('colorete', 'Colorete', !!p.colorete)}</div>`;
    default:
      return `<div class="detalles">
        <div class="opciones">${alterna('pecas', 'Pecas', !!p.pecas)}${alterna('lunar', 'Lunar', !!p.lunar)}</div>
        <div class="fila-opcion"><span class="et-opcion">Cejas</span>${CEJAS.map(([v, n]) => opcion('cejas', v, n, (p.cejas || 'normales') === v)).join('')}</div>
        <div class="fila-opcion"><span class="et-opcion">Gafas</span>${GAFAS.map(([v, n]) => opcion('gafas', v, n, p.gafas === v)).join('')}</div>
      </div>`;
  }
}

export function personaje(raiz, tab) {
  marcarPersonajeVisto();
  if (PESTANAS.some(([v]) => v === tab)) pestana = tab; // #personaje/detalles abre esa pestaña
  const p = estado.personaje;

  const dibujo = () => dibujarMuneca({ ...opcionesLook(estado.actual), size: 340, etiqueta: `Muñeca de ${p.nombre || 'tu personaje'}` });
  const pintarMuneca = () => { raiz.querySelector('.muneca-personaje').innerHTML = dibujo(); };
  const pintarPanel = () => {
    raiz.querySelector('.pers-contenido').innerHTML = contenido(p);
    raiz.querySelectorAll('[data-pestana]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pestana === pestana)));
    raiz.querySelectorAll('[data-pestana]').forEach((b) => b.classList.toggle('activa', b.dataset.pestana === pestana));
  };

  raiz.innerHTML = `
    <div class="pantalla personaje">
      <div class="suelo"></div>
      <div class="peana peana-pers"></div>
      <div class="muneca-personaje"></div>
      <a class="redondo redondo-sombra" href="#calle" aria-label="Volver a la calle" style="left:12px;top:12px">${ICONO_ATRAS}</a>
      <section class="panel panel-personaje" aria-label="Personalizar mi personaje">
        <h1 class="titulo-panel" tabindex="-1">Mi personaje</h1>
        <div class="pestanas pestanas-pers" role="group" aria-label="Qué quieres cambiar">
          ${PESTANAS.map(([v, n]) => `<button type="button" class="pestana toque" data-pestana="${v}" aria-pressed="false">${n}</button>`).join('')}
        </div>
        <div class="pers-contenido"></div>
        <div class="fila fila-botones"><a class="btn btn-principal" href="#calle">Listo, a la calle</a></div>
      </section>
    </div>`;
  pintarMuneca();
  pintarPanel();

  raiz.onclick = (e) => {
    const pes = e.target.closest('[data-pestana]');
    if (pes) { pestana = pes.dataset.pestana; pintarPanel(); pes.focus(); return; }
    const b = e.target.closest('[data-campo]');
    if (!b) return;
    const campo = b.dataset.campo, v = b.dataset.valor;
    const num = ['piel', 'ojos', 'pelo', 'labios', 'mechas', 'sombra'].includes(campo);
    const bool = ['flequillo', 'pecas', 'lunar', 'colorete'].includes(campo);
    guardarPersonaje({ [campo]: num ? Number(v) : bool ? v === 'true' : v });
    pintarMuneca();
    pintarPanel();
    const nuevo = raiz.querySelector(`[data-campo="${campo}"][data-valor="${CSS.escape(v)}"]`);
    if (nuevo) nuevo.focus({ preventScroll: true });
  };
  raiz.oninput = (e) => {
    if (e.target.id === 'p-nombre') {
      guardarPersonaje({ nombre: e.target.value.trim() ? e.target.value : 'Lía' });
      p.nombre = e.target.value.trim() ? e.target.value : 'Lía';
    }
  };
}
