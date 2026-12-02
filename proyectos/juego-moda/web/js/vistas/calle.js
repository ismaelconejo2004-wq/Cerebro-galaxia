// Pantalla "Calle de la Moda": 6 tiendas (se ven 3), la muñeca en la acera y la cabecera.
import { TIENDAS } from '../catalogo.js';
import { dibujarMuneca } from '../muneca.js';
import { estado, opcionesLook, formatoPrecio, leerPrecio, ponerPresupuesto, todasLasPrendas } from '../estado.js';
import { esc, dialogo, ICONO_ATRAS, ICONO_ADELANTE } from '../ui.js';

let desde = 0; // primera tienda visible
const VISIBLES = 3;

function fachada(t) {
  return `
    <a class="tienda" href="#probador/${t.id}" aria-label="Entrar en ${esc(t.nombre)}" style="background:${t.fachada}">
      <span class="tienda-rotulo">${esc(t.nombre)}</span>
      <span class="tienda-toldo" style="background:${t.toldo}"></span>
      <span class="tienda-bajo">
        <span class="tienda-escaparate">
          <svg aria-hidden="true" width="34" height="96" viewBox="0 0 34 96"><circle cx="17" cy="9" r="8" fill="#E8D6CC"/><path d="M6 20 L28 20 L30 50 L4 50 Z" fill="${t.m1}"/><path d="M4 50 L30 50 L34 90 L0 90 Z" fill="${t.m2}"/><rect x="15" y="90" width="4" height="6" fill="#8A7A86"/></svg>
          <svg aria-hidden="true" width="34" height="96" viewBox="0 0 34 96"><circle cx="17" cy="9" r="8" fill="#E8D6CC"/><path d="M6 20 L28 20 L34 86 L0 86 Z" fill="${t.m3}"/><rect x="15" y="86" width="4" height="10" fill="#8A7A86"/></svg>
        </span>
        <span class="tienda-puerta"><span class="tienda-pomo"></span></span>
      </span>
    </a>`;
}

const CIUDAD = '<svg aria-hidden="true" class="ciudad" width="844" height="300" viewBox="0 0 844 300"><circle cx="90" cy="40" r="1.6" fill="#FFF"/><circle cx="300" cy="26" r="1.4" fill="#FFF"/><circle cx="520" cy="48" r="1.6" fill="#FFF"/><circle cx="760" cy="30" r="1.4" fill="#FFF"/><circle cx="640" cy="18" r="1.2" fill="#FFF"/><path d="M0 160 L0 110 L40 110 L40 80 L80 80 L80 120 L120 120 L120 60 L150 60 L150 40 L170 40 L170 60 L200 60 L200 130 L250 130 L250 90 L300 90 L300 140 L360 140 L360 70 L400 70 L400 100 L450 100 L450 50 L480 50 L480 30 L500 30 L500 50 L530 50 L530 120 L590 120 L590 84 L640 84 L640 130 L690 130 L690 64 L730 64 L730 110 L790 110 L790 90 L844 90 L844 160 Z" fill="#3A2163" opacity=".85"/><path d="M130 70 h8 v8 h-8z M130 90 h8 v8 h-8z M460 60 h8 v8 h-8z M460 80 h8 v8 h-8z M700 76 h8 v8 h-8z M370 84 h8 v8 h-8z" fill="#F7C96B"/></svg>';

export function calle(raiz) {
  // La primera vez se abre «Mi personaje» para crear a tu muñeca
  if (!estado.personajeVisto) { location.hash = '#personaje'; return; }
  const pintar = () => {
    const vis = TIENDAS.slice(desde, desde + VISIBLES);
    const otras = todasLasPrendas().filter((p) => p.tienda === 'otra').length;
    raiz.innerHTML = `
      <div class="pantalla calle">
        ${CIUDAD}
        <div class="acera"></div><div class="calzada"></div><div class="calzada-rayas"></div>
        <div class="tiendas">${vis.map(fachada).join('')}</div>
        <div class="muneca-calle">${dibujarMuneca({ ...opcionesLook(estado.actual), size: 300 })}</div>
        <header class="cabecera">
          <a class="avatar" href="#personaje" aria-label="Mi personaje: ${esc(estado.personaje.nombre)}. Toca para cambiarlo"><span class="avatar-cara">${dibujarMuneca({ personaje: estado.personaje, only: 'cara', etiqueta: 'Tu cara' })}</span><span class="avatar-nombre">${esc(estado.personaje.nombre)}</span></a>
          <h1 class="titulo-pildora" tabindex="-1">Calle de la Moda</h1>
          <button type="button" class="pildora pildora-oro" data-presupuesto aria-label="Cambiar el presupuesto, ahora ${esc(formatoPrecio(estado.presupuesto))}">Presupuesto ${esc(formatoPrecio(estado.presupuesto))}</button>
          <a class="pildora pildora-blanca" href="#armario">Mi armario</a>
          <a class="pildora pildora-rosa" href="#anadir">+ Añadir prenda</a>
        </header>
        <button type="button" class="flecha flecha-izq" data-paso="-1" aria-label="Tiendas anteriores" ${desde === 0 ? 'disabled' : ''}>${ICONO_ATRAS}</button>
        <button type="button" class="flecha flecha-der" data-paso="1" aria-label="Más tiendas" ${desde + VISIBLES >= TIENDAS.length ? 'disabled' : ''}>${ICONO_ADELANTE}</button>
        <div class="pista">Toca una tienda para entrar · Tiendas ${desde + 1}–${desde + vis.length} de ${TIENDAS.length}
          ${otras ? `<a href="#probador/otra">Otras tiendas (${otras})</a>` : ''}</div>
      </div>`;
  };
  pintar();

  raiz.onclick = async (e) => {
    const paso = e.target.closest('[data-paso]');
    if (paso && !paso.disabled) {
      desde = Math.max(0, Math.min(TIENDAS.length - VISIBLES, desde + Number(paso.dataset.paso)));
      pintar();
      const f = raiz.querySelector(paso.dataset.paso < 0 ? '.flecha-izq:not(:disabled)' : '.flecha-der:not(:disabled)');
      if (f) f.focus();
      return;
    }
    if (e.target.closest('[data-presupuesto]')) {
      const r = await dialogo({
        titulo: 'Tu presupuesto',
        texto: '¿Cuánto quieres gastar como máximo en un look?',
        campo: { etiqueta: 'Euros', valor: String(estado.presupuesto).replace('.', ','), inputmode: 'decimal', max: 10 },
        ok: 'Guardar',
        validar: (t) => { const n = leerPrecio(t); return n === null || n <= 0 ? 'Escribe una cantidad mayor que 0, por ejemplo 120' : ''; }
      });
      if (r !== null) { ponerPresupuesto(leerPrecio(r)); pintar(); raiz.querySelector('[data-presupuesto]').focus(); }
    }
  };
}
