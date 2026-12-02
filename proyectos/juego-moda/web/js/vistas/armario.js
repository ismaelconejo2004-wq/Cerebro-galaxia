// Pantalla "Mi armario": looks guardados y lista de la compra del look elegido.
import { tiendaPorId } from '../catalogo.js';
import { dibujarMuneca } from '../muneca.js';
import {
  estado, precioDe, formatoPrecio, leerPrecio, ponerPrecio, prendasDelLook, totalDeLook, textoTotal,
  opcionesLook, borrarLook, ponerseLook, marcarComprada, prendaPorId
} from '../estado.js';
import { esc, dialogo, aviso, pedirPrecio, ICONO_ATRAS } from '../ui.js';

let elegido = null;

export function armario(raiz) {
  const pintar = () => {
    const looks = estado.looks;
    if (!looks.find((l) => l.id === elegido)) elegido = looks.length ? looks[0].id : null;
    const look = looks.find((l) => l.id === elegido);
    const prev = raiz.querySelector('.estante');
    const scroll = prev ? prev.scrollLeft : 0;

    let lista = '';
    if (look) {
      const prendas = prendasDelLook(look);
      const { total } = totalDeLook(look);
      const compradas = prendas.filter((p) => estado.compradas[`${look.id}|${p.id}`]).length;
      lista = `
        <h2 class="subtitulo">Lista de la compra</h2>
        <div class="nombre-look">Look «${esc(look.nombre)}» · comprado ${compradas} de ${prendas.length}</div>
        <ul class="compra">
          ${prendas.map((p, i) => {
            const t = tiendaPorId(p.tienda);
            const hecha = !!estado.compradas[`${look.id}|${p.id}`];
            const v = precioDe(p);
            return `
            <li class="fila-compra ${hecha ? 'hecha' : ''}">
              <input type="checkbox" id="c${i}" data-comprada="${esc(p.id)}" ${hecha ? 'checked' : ''}>
              <label for="c${i}"><span class="compra-nombre">${esc(p.nombre)}</span><span class="compra-tienda">${esc(t ? t.nombre : '')}</span></label>
              <button type="button" class="precio-mini toque ${v === null ? 'sin-precio' : ''}" data-precio="${esc(p.id)}" aria-label="Precio de ${esc(p.nombre)}">${v === null ? 'Añadir precio' : esc(formatoPrecio(v))}</button>
              <a class="enlace-mini toque" href="${esc(p.enlace)}" target="_blank" rel="noopener noreferrer" aria-label="Buscar ${esc(p.nombre)} en la tienda">Tienda</a>
            </li>`;
          }).join('')}
        </ul>
        <div class="total-caja ${total > estado.presupuesto ? 'total-pasado' : ''}">
          <div><div class="total-et">Total del look</div><div class="total-valor">${esc(textoTotal(look))}</div></div>
          <div class="total-der"><div class="total-et">Presupuesto</div><div class="total-presu">${esc(formatoPrecio(estado.presupuesto))}</div></div>
        </div>
        <div class="fila fila-botones">
          <button type="button" class="btn btn-principal" data-poner>Ponérmelo</button>
          <button type="button" class="btn btn-borde btn-borrar" data-borrar>Borrar look</button>
        </div>`;
    } else {
      lista = `<h2 class="subtitulo">Lista de la compra</h2>
        <p class="vacio">Todavía no tienes looks guardados. Vístete en un probador y toca «Guardar este look».</p>`;
    }

    raiz.innerHTML = `
      <div class="pantalla armario">
        <div class="mueble"><span class="mueble-barra"></span><span class="mueble-suelo"></span></div>
        <div class="armario-cab">
          <a class="redondo redondo-sombra" href="#calle" aria-label="Volver a la calle">${ICONO_ATRAS}</a>
          <h1 class="titulo-grande" tabindex="-1">Mi armario</h1>
        </div>
        <div class="estante" role="group" aria-label="Looks guardados">
          ${looks.map((l) => `
            <button type="button" class="look ${l.id === elegido ? 'elegido' : ''}" data-look="${esc(l.id)}" aria-pressed="${l.id === elegido}" aria-label="Look ${esc(l.nombre)}, ${esc(textoTotal(l))}">
              <span class="look-muneca">${dibujarMuneca({ ...opcionesLook(l), size: 220, etiqueta: 'Muñeca con el look ' + l.nombre })}</span>
              <span class="look-etiqueta"><span class="look-nombre">${esc(l.nombre)}</span><span class="look-total">${esc(textoTotal(l))}</span></span>
            </button>`).join('')}
        </div>
        <section class="panel panel-compra" aria-label="Lista de la compra">${lista}</section>
      </div>`;
    const est = raiz.querySelector('.estante');
    if (est) est.scrollLeft = scroll;
  };
  pintar();

  raiz.onclick = async (e) => {
    const l = e.target.closest('[data-look]');
    if (l) { elegido = l.dataset.look; pintar(); raiz.querySelector(`[data-look="${CSS.escape(elegido)}"]`).focus({ preventScroll: true }); return; }
    const pr = e.target.closest('[data-precio]');
    if (pr) {
      const p = prendaPorId(pr.dataset.precio);
      const v = await pedirPrecio(p.nombre, precioDe(p), leerPrecio);
      if (v !== undefined) { ponerPrecio(p.id, v); pintar(); }
      return;
    }
    const look = estado.looks.find((x) => x.id === elegido);
    if (!look) return;
    if (e.target.closest('[data-poner]')) {
      ponerseLook(look);
      aviso('¡Listo! Ya llevas puesto «' + look.nombre + '»');
      location.hash = '#calle';
    } else if (e.target.closest('[data-borrar]')) {
      const ok = await dialogo({
        titulo: 'Borrar este look',
        texto: `¿Seguro que quieres borrar «${look.nombre}»? Las prendas no se borran, solo el look.`,
        ok: 'Sí, borrar', cancelar: 'No, dejarlo', peligro: true
      });
      if (ok) { borrarLook(look.id); pintar(); }
    }
  };
  raiz.onchange = (e) => {
    const c = e.target.closest('[data-comprada]');
    if (c && elegido) { marcarComprada(elegido, c.dataset.comprada, c.checked); pintar(); }
  };
}
