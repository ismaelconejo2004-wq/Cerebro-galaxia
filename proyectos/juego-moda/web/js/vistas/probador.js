// Pantalla "Probador": ropa de una tienda sobre la muñeca, con total del look y presupuesto.
import { tiendaPorId, CATEGORIAS } from '../catalogo.js';
import { dibujarMuneca } from '../muneca.js';
import {
  estado, prendaPorId, prendasDeTienda, precioDe, formatoPrecio, leerPrecio, ponerPrecio, ponerPrenda,
  guardarLook, totalDeLook, opcionesLook, opcionesPrenda, soloDe
} from '../estado.js';
import { esc, dialogo, aviso, pedirPrecio, ICONO_ATRAS } from '../ui.js';

let pestana = 'Arriba';
let seleccion = null;
let tiendaActual = null;

const textoPrecio = (p) => { const v = precioDe(p); return v === null ? 'Añadir precio' : formatoPrecio(v); };

export function probador(raiz, tiendaId) {
  const tienda = tiendaPorId(tiendaId);
  if (!tienda) { location.hash = '#calle'; return; }
  if (tiendaActual !== tienda.id) { tiendaActual = tienda.id; seleccion = null; }

  const puestas = () => [estado.actual.top, estado.actual.bottom, estado.actual.shoes];

  const pintar = () => {
    const prev = raiz.querySelector('.rejilla');
    const scroll = prev ? prev.scrollLeft : 0;
    const todas = prendasDeTienda(tienda.id);
    const lista = todas.filter((p) => p.categoria === pestana);
    const sel = prendaPorId(seleccion);
    const { total, faltan } = totalDeLook(estado.actual);
    const pasado = total > estado.presupuesto;
    const textoTotal = faltan
      ? `Look: ${formatoPrecio(total)} · faltan ${faltan} ${faltan === 1 ? 'precio' : 'precios'} · de ${formatoPrecio(estado.presupuesto)}`
      : `Look: ${formatoPrecio(total)} de ${formatoPrecio(estado.presupuesto)}`;

    raiz.innerHTML = `
      <div class="pantalla probador">
        <div class="suelo"></div>
        <div class="arco"><span class="arco-cortina"></span><span class="arco-cortina arco-der"></span></div>
        <div class="peana"></div>
        <div class="muneca-probador">${dibujarMuneca({ ...opcionesLook(estado.actual), size: 320 })}</div>
        <a class="redondo redondo-sombra" href="#calle" aria-label="Salir a la calle" style="left:12px;top:12px">${ICONO_ATRAS}</a>
        <section class="panel panel-probador" aria-label="Ropa de la tienda">
          <div class="fila">
            <h1 class="titulo-panel" tabindex="-1">Probador · ${esc(tienda.nombre)}</h1>
            <div class="pildora pildora-oro total ${pasado ? 'total-pasado' : ''}" role="status">${esc(textoTotal)}</div>
          </div>
          <div class="pestanas" role="group" aria-label="Tipo de prenda">
            ${CATEGORIAS.map((c) => `<button type="button" class="pestana toque ${c === pestana ? 'activa' : ''}" data-pestana="${c}" aria-pressed="${c === pestana}">${c}</button>`).join('')}
          </div>
          <div class="rejilla" tabindex="0" role="group" aria-label="Prendas de la tienda">
            ${lista.length ? lista.map((p) => {
              const puesta = puestas().includes(p.id) && !(p.categoria === 'Arriba' && prendaPorId(estado.actual.bottom) && prendaPorId(estado.actual.bottom).categoria === 'Vestidos');
              return `
              <div class="tarjeta ${puesta ? 'puesta' : ''}">
                <button type="button" class="tarjeta-pon" data-pon="${esc(p.id)}" aria-pressed="${puesta}" aria-label="Probar ${esc(p.nombre)}">
                  <span class="tarjeta-dibujo">${dibujarMuneca({ ...opcionesPrenda(p, { only: soloDe(p) }), etiqueta: p.nombre })}</span>
                  <span class="tarjeta-nombre">${esc(p.nombre)}</span>
                </button>
                <button type="button" class="tarjeta-precio toque ${precioDe(p) === null ? 'sin-precio' : ''}" data-precio="${esc(p.id)}" aria-label="Precio de ${esc(p.nombre)}: ${esc(textoPrecio(p))}">${esc(textoPrecio(p))}</button>
              </div>`;
            }).join('') : `<p class="vacio">No hay prendas de esta categoría en la tienda.</p>`}
          </div>
          <div class="seleccion">
            ${sel
              ? `<strong>${esc(sel.nombre)}</strong><span class="seleccion-detalle">· ${esc(sel.detalles.map((d) => `${d.k}: ${d.v}`).join(' · '))}</span><a href="#ficha/${esc(sel.id)}">Ver ficha</a>`
              : `<span>Toca una prenda para ponértela.</span>`}
          </div>
          <div class="fila fila-botones">
            <button type="button" class="btn btn-principal" data-guardar>Guardar este look</button>
            ${sel
              ? `<a class="btn btn-borde" href="${esc(sel.enlace)}" target="_blank" rel="noopener noreferrer">Buscarla en la tienda</a>`
              : `<button type="button" class="btn btn-borde" disabled>Buscarla en la tienda</button>`}
          </div>
        </section>
      </div>`;
    const rej = raiz.querySelector('.rejilla');
    if (rej) rej.scrollLeft = scroll;
  };
  pintar();

  raiz.onclick = async (e) => {
    const pestanaBtn = e.target.closest('[data-pestana]');
    if (pestanaBtn) {
      pestana = pestanaBtn.dataset.pestana;
      pintar();
      raiz.querySelector(`[data-pestana="${pestana}"]`).focus();
      return;
    }
    const pon = e.target.closest('[data-pon]');
    if (pon) {
      const p = prendaPorId(pon.dataset.pon);
      if (!p) return;
      ponerPrenda(p);
      seleccion = p.id;
      pintar();
      const nuevo = raiz.querySelector(`[data-pon="${CSS.escape(p.id)}"]`);
      if (nuevo) nuevo.focus({ preventScroll: true });
      return;
    }
    const precioBtn = e.target.closest('[data-precio]');
    if (precioBtn) {
      const p = prendaPorId(precioBtn.dataset.precio);
      const v = await pedirPrecio(p.nombre, precioDe(p), leerPrecio);
      if (v !== undefined) {
        ponerPrecio(p.id, v);
        pintar();
        const nuevo = raiz.querySelector(`[data-precio="${CSS.escape(p.id)}"]`);
        if (nuevo) nuevo.focus({ preventScroll: true });
      }
      return;
    }
    if (e.target.closest('[data-guardar]')) {
      const nombre = await dialogo({
        titulo: 'Guardar este look',
        texto: 'Ponle un nombre para encontrarlo en Mi armario.',
        campo: { etiqueta: 'Nombre del look', valor: '', placeholder: 'Por ejemplo: Cena del viernes', max: 40 },
        ok: 'Guardar look'
      });
      if (nombre !== null) { guardarLook(nombre); aviso('Look guardado en Mi armario'); }
    }
  };
}
