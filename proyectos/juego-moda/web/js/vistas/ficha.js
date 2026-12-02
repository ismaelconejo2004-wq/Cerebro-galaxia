// Pantalla "Ficha de la prenda": la tienda -> el dibujo y lo que copiamos -> puesta en la muñeca.
import { tiendaPorId } from '../catalogo.js';
import { dibujarMuneca } from '../muneca.js';
import { prendaPorId, precioDe, formatoPrecio, leerPrecio, ponerPrecio, opcionesPrenda, opcionesConPrenda, soloDe } from '../estado.js';
import { esc, pedirPrecio, ICONO_ATRAS } from '../ui.js';

const FLECHA = '<div class="ficha-flecha" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></div>';

export function ficha(raiz, id) {
  const p = prendaPorId(id);
  if (!p) { location.hash = '#calle'; return; }
  const tienda = tiendaPorId(p.tienda);

  const pintar = () => {
    const v = precioDe(p);
    const resto = p.detalles.filter((d) => d.k !== 'Color');
    const rasgos = [{ k: 'Color', v: p.colorNombre }].concat(resto, p.patron !== 'liso' && !resto.some((d) => d.k === 'Estampado') ? [{ k: 'Estampado', v: p.patron }] : []);
    raiz.innerHTML = `
      <div class="pantalla ficha">
        <div class="fila">
          <a class="redondo redondo-sombra" href="#probador/${esc(p.tienda)}" aria-label="Volver al probador">${ICONO_ATRAS}</a>
          <h1 class="titulo-panel" tabindex="-1">Ficha de la prenda</h1>
        </div>
        <div class="ficha-cuerpo">
          <section class="ficha-caja ficha-tienda" aria-label="En la web de la tienda">
            <div class="ficha-et">1 · EN LA WEB DE LA TIENDA</div>
            <div class="ficha-foto">${p.foto ? '' : '<span>Sin foto: ábrela en la tienda</span>'}</div>
            <div class="ficha-tienda-nombre">${esc(tienda ? tienda.nombre : '')}</div>
            <div class="ficha-nombre">${esc(p.nombre)}</div>
            <button type="button" class="precio-ficha toque ${v === null ? 'sin-precio' : ''}" data-precio>${v === null ? 'Añadir precio' : esc(formatoPrecio(v))}</button>
            <a class="enlace-ficha toque" href="${esc(p.enlace)}" target="_blank" rel="noopener noreferrer">Buscarla en la tienda</a>
          </section>
          ${FLECHA}
          <section class="ficha-caja ficha-dibujo" aria-label="Dibujada para el juego">
            <div class="ficha-col">
              <div class="ficha-et">2 · DIBUJADA PARA EL JUEGO</div>
              <div class="ficha-plano">${dibujarMuneca({ ...opcionesPrenda(p, { only: soloDe(p) }), etiqueta: p.nombre })}</div>
            </div>
            <div class="ficha-col ficha-rasgos">
              <div class="ficha-sub">Lo que copiamos de la prenda real</div>
              ${rasgos.map((r) => `<div class="rasgo"><span class="rasgo-ok">✓</span><span><strong>${esc(r.k)}:</strong> ${esc(r.v)}</span></div>`).join('')}
              <div class="ficha-pie">Dibujo hecho a mano a partir de la descripción de la prenda: puede variar un poco de la foto real.</div>
            </div>
          </section>
          ${FLECHA}
          <section class="ficha-caja ficha-puesta" aria-label="Puesta en tu muñeca">
            <div class="ficha-et">3 · PUESTA</div>
            ${dibujarMuneca({ ...opcionesConPrenda(p), size: 270, etiqueta: 'Tu muñeca con la prenda puesta' })}
          </section>
        </div>
      </div>`;
    if (p.foto) {
      const caja = raiz.querySelector('.ficha-foto');
      const img = new Image();
      img.alt = p.nombre;
      img.referrerPolicy = 'no-referrer';
      img.onerror = () => { caja.innerHTML = '<span>Sin foto: ábrela en la tienda</span>'; };
      img.src = p.foto;
      caja.appendChild(img);
    }
  };
  pintar();

  raiz.onclick = async (e) => {
    if (!e.target.closest('[data-precio]')) return;
    const v = await pedirPrecio(p.nombre, precioDe(p), leerPrecio);
    if (v !== undefined) { ponerPrecio(p.id, v); pintar(); raiz.querySelector('[data-precio]').focus(); }
  };
}
