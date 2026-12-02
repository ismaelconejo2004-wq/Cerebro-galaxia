// Pantalla "Añadir prenda": se pega el enlace de la tienda, el juego lee lo que puede
// y el jugador corrige lo demás (nombre, precio, tipo, color...). Vista previa en vivo.
import { TIENDAS, CATEGORIAS, tiendaPorId, enlaceBusqueda, slug } from '../catalogo.js';
import { dibujarMuneca } from '../muneca.js';
import { leerEnlace, TIPOS, COLORES, acentoPorDefecto } from '../leer-enlace.js';
import { anadirPrenda, ponerPrenda, leerPrecio, opcionesPrenda, opcionesConPrenda, soloDe } from '../estado.js';
import { esc, aviso, ICONO_ATRAS } from '../ui.js';

const PATRONES = [['liso', 'Liso'], ['rayas', 'Rayas'], ['cuadros', 'Cuadros'], ['flores', 'Flores']];

export function anadir(raiz) {
  const f = {
    enlace: '', tienda: '', nombre: '', precio: '', estilo: 'camiseta', color: '#8E8A90', colorNombre: 'gris',
    patron: 'liso', acento: '#FFFFFF', foto: ''
  };
  let acentoTocado = false;

  raiz.innerHTML = `
    <div class="pantalla anadir">
      <svg aria-hidden="true" class="brillos" width="844" height="390" viewBox="0 0 844 390"><circle cx="740" cy="170" r="150" fill="#FFF" opacity=".08"/><circle cx="740" cy="170" r="100" fill="#FFF" opacity=".08"/><path d="M640 20 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z M810 70 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#F7C96B"/></svg>
      <section class="panel panel-anadir" aria-label="Datos de la prenda">
        <div class="fila">
          <a class="redondo" href="#calle" aria-label="Volver a la calle">${ICONO_ATRAS}</a>
          <h1 class="titulo-panel" tabindex="-1">Añadir una prenda real</h1>
        </div>
        <form class="formulario" novalidate>
          <div class="campo campo-ancho">
            <label for="f-enlace">Enlace</label>
            <input id="f-enlace" type="url" inputmode="url" placeholder="Pega aquí el enlace de la prenda" autocomplete="off">
            <button type="button" class="btn btn-oscuro btn-mini" data-leer>Leer</button>
          </div>
          <p class="estado-lectura" id="f-estado" role="status">Pega el enlace de la web de la tienda y toca «Leer».</p>
          <div class="campo"><label for="f-nombre">Nombre</label><input id="f-nombre" type="text" maxlength="70" autocomplete="off"></div>
          <div class="campo campo-precio"><label for="f-precio">Precio €</label><input id="f-precio" type="text" inputmode="decimal" maxlength="10" placeholder="29,95" autocomplete="off"></div>
          <div class="campo"><label for="f-tipo">Tipo</label>
            <select id="f-tipo">${CATEGORIAS.map((c) => `<optgroup label="${c}">${TIPOS.filter((t) => t.categoria === c).map((t) => `<option value="${t.estilo}">${t.nombre}</option>`).join('')}</optgroup>`).join('')}</select></div>
          <div class="campo"><label for="f-tienda">Tienda</label>
            <select id="f-tienda"><option value="">Elige una tienda…</option>${TIENDAS.map((t) => `<option value="${t.id}">${t.nombre}</option>`).join('')}<option value="otra">Otra</option></select></div>
          <div class="campo campo-ancho"><span class="etiqueta" id="f-color-et">Color</span>
            <div class="muestras" role="group" aria-labelledby="f-color-et">
              ${COLORES.map((c) => `<button type="button" class="muestra" data-color="${c.hex}" data-nombre="${c.nombre}" style="background:${c.hex}" aria-label="${c.nombre}" aria-pressed="false"></button>`).join('')}
              <input id="f-color" class="selector-color" type="color" aria-label="Elegir otro color" value="#8e8a90">
            </div></div>
          <div class="campo"><label for="f-patron">Estampado</label>
            <select id="f-patron">${PATRONES.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></div>
          <div class="campo"><label for="f-acento">Color dibujo</label><input id="f-acento" class="selector-color" type="color" value="#ffffff" disabled></div>
          <div class="campo campo-ancho"><label for="f-foto">Foto (opcional)</label>
            <input id="f-foto" type="url" inputmode="url" placeholder="Enlace de una foto de la prenda" autocomplete="off"></div>
        </form>
        <p class="nota">El juego no puede descargar la foto ni el precio él solo (las tiendas no lo permiten), por eso se rellenan a mano.</p>
      </section>
      <div class="vista-previa" aria-label="Vista previa">
        <div class="vp-plano" id="vp-plano"></div>
        <div class="vp-foto" id="vp-foto" hidden></div>
        <div class="vp-muneca" id="vp-muneca"></div>
        <div class="vp-botones">
          <button type="button" class="btn btn-principal" data-guardar id="b-guardar">Guardar</button>
          <button type="button" class="btn btn-blanco" data-guardar-probar>Guardar y probármela</button>
        </div>
      </div>
    </div>`;

  const $ = (id) => raiz.querySelector('#' + id);
  const campos = { enlace: $('f-enlace'), nombre: $('f-nombre'), precio: $('f-precio'), tipo: $('f-tipo'), tienda: $('f-tienda'), color: $('f-color'), patron: $('f-patron'), acento: $('f-acento'), foto: $('f-foto') };

  const prendaActual = () => {
    const tipo = TIPOS.find((t) => t.estilo === f.estilo);
    const nombre = f.nombre.trim() || tipo.nombre;
    return {
      id: 'propia-' + slug(nombre) + '-' + Date.now().toString(36),
      tienda: f.tienda || 'otra', nombre, categoria: tipo.categoria, estilo: f.estilo,
      color: f.color, colorNombre: f.colorNombre, patron: f.patron, acento: f.acento,
      detalles: [{ k: 'Tipo', v: tipo.nombre }, { k: 'Color', v: f.colorNombre }].concat(f.patron !== 'liso' ? [{ k: 'Estampado', v: f.patron }] : []),
      precio: leerPrecio(f.precio),
      enlace: /^https?:\/\//i.test(f.enlace.trim()) ? f.enlace.trim() : enlaceBusqueda(f.tienda || 'otra', nombre),
      foto: f.foto.trim() || undefined,
      capucha: /capucha|hoodie/i.test(nombre) || undefined
    };
  };

  const previsualizar = () => {
    const p = prendaActual();
    $('vp-plano').innerHTML = dibujarMuneca({ ...opcionesPrenda(p, { only: soloDe(p) }), etiqueta: 'Dibujo de la prenda' });
    $('vp-muneca').innerHTML = dibujarMuneca({ ...opcionesConPrenda(p), size: 250, etiqueta: 'Muñeca con la prenda puesta' });
    const caja = $('vp-foto');
    const url = f.foto.trim();
    if (/^https?:\/\//i.test(url)) {
      caja.hidden = false;
      caja.innerHTML = '';
      const img = new Image();
      img.alt = 'Foto de la prenda';
      img.referrerPolicy = 'no-referrer';
      img.onerror = () => { caja.hidden = true; caja.innerHTML = ''; }; // si no carga, se oculta
      img.src = url;
      caja.appendChild(img);
    } else { caja.hidden = true; caja.innerHTML = ''; }
  };

  const sincronizarCampos = () => {
    campos.nombre.value = f.nombre;
    campos.precio.value = f.precio;
    campos.tipo.value = f.estilo;
    campos.tienda.value = f.tienda;
    campos.color.value = f.color.toLowerCase();
    campos.patron.value = f.patron;
    campos.acento.value = f.acento.toLowerCase();
    campos.acento.disabled = f.patron === 'liso';
    raiz.querySelectorAll('.muestra').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.color.toLowerCase() === f.color.toLowerCase())));
  };

  const leer = () => {
    const estado = $('f-estado');
    const r = leerEnlace(campos.enlace.value);
    if (!r) { estado.textContent = 'Ese enlace no parece válido. Cópialo entero desde la web de la tienda.'; estado.className = 'estado-lectura error'; return; }
    f.enlace = r.enlace; campos.enlace.value = r.enlace;
    f.nombre = r.nombre; f.estilo = r.estilo; f.color = r.color; f.colorNombre = r.colorNombre; f.patron = r.patron; f.acento = r.acento;
    acentoTocado = false;
    if (r.tienda) f.tienda = r.tienda;
    const t = tiendaPorId(f.tienda);
    const partes = [];
    if (!r.tienda) partes.push('no conozco la tienda: elígela');
    if (!r.estiloReconocido) partes.push('no sé qué tipo de prenda es: elígelo');
    if (!r.colorReconocido) partes.push('elige el color');
    estado.className = 'estado-lectura ' + (partes.length ? 'aviso-lectura' : 'ok');
    estado.textContent = (t ? `✓ Encontrada en ${t.nombre}. ` : '') + (partes.length ? 'Revisa: ' + partes.join(', ') + '.' : 'Revisa los datos y añade el precio.');
    sincronizarCampos();
    previsualizar();
  };

  const guardar = (probar) => {
    const estado = $('f-estado');
    if (!f.nombre.trim()) { estado.textContent = 'Escribe un nombre para la prenda.'; estado.className = 'estado-lectura error'; campos.nombre.focus(); return; }
    if (!f.tienda) { estado.textContent = 'Elige la tienda (o «Otra») antes de guardar.'; estado.className = 'estado-lectura error'; campos.tienda.focus(); return; }
    if (f.precio.trim() !== '' && leerPrecio(f.precio) === null) { estado.textContent = 'El precio solo puede llevar números, por ejemplo 29,95.'; estado.className = 'estado-lectura error'; campos.precio.focus(); return; }
    const p = prendaActual();
    anadirPrenda(p);
    if (probar) ponerPrenda(p);
    aviso(`Guardada en ${tiendaPorId(p.tienda).nombre}`);
    location.hash = '#probador/' + p.tienda;
  };

  // Eventos
  raiz.querySelector('[data-leer]').addEventListener('click', leer);
  campos.enlace.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); leer(); } });
  raiz.querySelector('form').addEventListener('submit', (e) => e.preventDefault());
  campos.nombre.addEventListener('input', () => { f.nombre = campos.nombre.value; previsualizar(); });
  campos.precio.addEventListener('input', () => { f.precio = campos.precio.value; });
  campos.tipo.addEventListener('change', () => { f.estilo = campos.tipo.value; previsualizar(); });
  campos.tienda.addEventListener('change', () => { f.tienda = campos.tienda.value; });
  campos.foto.addEventListener('change', () => { f.foto = campos.foto.value; previsualizar(); });
  campos.foto.addEventListener('input', () => { f.foto = campos.foto.value; });
  const cambiarColor = (hex, nombre) => {
    f.color = hex; f.colorNombre = nombre;
    if (!acentoTocado && f.patron !== 'liso') f.acento = acentoPorDefecto(hex, f.patron);
    sincronizarCampos(); previsualizar();
  };
  raiz.querySelectorAll('.muestra').forEach((b) => b.addEventListener('click', () => cambiarColor(b.dataset.color, b.dataset.nombre)));
  campos.color.addEventListener('input', () => cambiarColor(campos.color.value, 'elegido por ti'));
  campos.patron.addEventListener('change', () => {
    f.patron = campos.patron.value;
    if (!acentoTocado) f.acento = acentoPorDefecto(f.color, f.patron);
    sincronizarCampos(); previsualizar();
  });
  campos.acento.addEventListener('input', () => { f.acento = campos.acento.value; acentoTocado = true; previsualizar(); });
  raiz.querySelector('[data-guardar]').addEventListener('click', () => guardar(false));
  raiz.querySelector('[data-guardar-probar]').addEventListener('click', () => guardar(true));

  sincronizarCampos();
  previsualizar();
}
