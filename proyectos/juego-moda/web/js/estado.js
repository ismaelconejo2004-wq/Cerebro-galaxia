// Estado del juego y guardado en el navegador (localStorage, clave juegoModa.v1).
// Si el guardado falla (modo privado, sin espacio...), el juego sigue funcionando sin guardar.
import { PRENDAS } from './catalogo.js';
import { esVestido, grupoComplemento } from './muneca.js';
import { personajeInicial } from './personaje.js';

const CLAVE = 'juegoModa.v1';

const INICIAL = () => ({
  presupuesto: 120,
  propias: [], // prendas añadidas por el jugador
  precios: {}, // id de prenda -> precio escrito por el jugador
  looks: [], // { id, nombre, top, bottom, shoes, coat, comp } (ids de prenda)
  compradas: {}, // `${idLook}|${idPrenda}` -> true
  actual: { top: null, bottom: null, shoes: null, coat: null, comp: {} },
  ultimoBottom: null, // último pantalón o falda, para volver a ponérselo tras un vestido
  personaje: personajeInicial(),
  personajeVisto: false // la primera vez se abre «Mi personaje»
});

export const estado = cargar();

function cargar() {
  const base = INICIAL();
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (crudo) {
      const d = JSON.parse(crudo);
      // Datos de versiones anteriores: se completan con lo nuevo (abrigo, complementos, personaje)
      return {
        ...base, ...d,
        actual: { ...base.actual, ...(d.actual || {}), comp: { ...((d.actual && d.actual.comp) || {}) } },
        looks: (d.looks || []).map((l) => ({ coat: null, ...l, comp: { ...(l.comp || {}) } })),
        personaje: { ...base.personaje, ...(d.personaje || {}) },
        personajeVisto: !!d.personajeVisto
      };
    }
  } catch (e) { /* seguimos sin guardado */ }
  // Primer look de ejemplo: camiseta de rayas + vaquero + zapatillas
  base.actual = { top: 'bershka-camiseta-de-rayas-marinera', bottom: 'zara-vaquero-wide-leg', shoes: 'zara-zapatillas-blancas', coat: null, comp: {} };
  base.ultimoBottom = base.actual.bottom;
  return base;
}

export function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* ignorar */ }
}

// ---------- personaje ----------
export function guardarPersonaje(cambios) {
  Object.assign(estado.personaje, cambios);
  guardar();
}
export function marcarPersonajeVisto() {
  if (!estado.personajeVisto) { estado.personajeVisto = true; guardar(); }
}

// ---------- prendas ----------
export const todasLasPrendas = () => PRENDAS.concat(estado.propias);
export const prendaPorId = (id) => (id ? todasLasPrendas().find((p) => p.id === id) || null : null);
export const prendasDeTienda = (tiendaId) => todasLasPrendas().filter((p) => p.tienda === tiendaId);

export function precioDe(p) {
  const v = estado.precios[p.id];
  return typeof v === 'number' ? v : (typeof p.precio === 'number' ? p.precio : null);
}
export function ponerPrecio(id, valor) {
  if (valor === null) delete estado.precios[id];
  else estado.precios[id] = valor;
  guardar();
}
export const formatoPrecio = (n) => `${n.toLocaleString('es-ES', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })} €`;

export function anadirPrenda(p) {
  estado.propias.push(p);
  guardar();
}

// Interpreta lo escrito por el jugador ("29,95", "29.95 €"...). Devuelve número o null.
export function leerPrecio(texto) {
  const t = String(texto).replace(/[€\s]/g, '').replace(',', '.');
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 && n < 100000 ? Math.round(n * 100) / 100 : null;
}

// ---------- look ----------
export const SLOTS = ['top', 'bottom', 'shoes', 'coat'];

const idsPuestos = (a) => [a.top, a.bottom, a.shoes, a.coat, ...Object.values(a.comp || {})];

// El look que resultaría de ponerse la prenda p (sin cambiar nada todavía).
// Un vestido sustituye arriba + abajo; al elegir una parte de arriba con vestido puesto,
// vuelve el último pantalón o falda. El abrigo va encima de todo; hay un complemento por tipo.
export function lookCon(p) {
  const a = { ...estado.actual, comp: { ...(estado.actual.comp || {}) } };
  if (p.categoria === 'Arriba') {
    a.top = p.id;
    const actualBottom = prendaPorId(a.bottom);
    if (actualBottom && esVestido(actualBottom.estilo)) a.bottom = prendaPorId(estado.ultimoBottom) ? estado.ultimoBottom : null;
  } else if (p.categoria === 'Zapatos') {
    a.shoes = p.id;
  } else if (p.categoria === 'Abrigos') {
    a.coat = p.id;
  } else if (p.categoria === 'Complementos') {
    a.comp[grupoComplemento(p.estilo)] = p.id;
  } else {
    a.bottom = p.id;
  }
  return a;
}

export function estaPuesta(p) {
  const a = estado.actual;
  if (!idsPuestos(a).includes(p.id)) return false;
  const b = prendaPorId(a.bottom);
  return !(p.categoria === 'Arriba' && b && esVestido(b.estilo)); // con vestido, la parte de arriba no se ve
}

export function ponerPrenda(p) {
  estado.actual = lookCon(p);
  if (p.categoria === 'Abajo') estado.ultimoBottom = p.id;
  guardar();
}

// Si ya la llevas, te la quitas; si no, te la pones. Devuelve true si queda puesta.
export function alternarPrenda(p) {
  if (!estaPuesta(p)) { ponerPrenda(p); return true; }
  const a = estado.actual;
  if (p.categoria === 'Arriba') a.top = null;
  else if (p.categoria === 'Zapatos') a.shoes = null;
  else if (p.categoria === 'Abrigos') a.coat = null;
  else if (p.categoria === 'Complementos') delete a.comp[grupoComplemento(p.estilo)];
  else a.bottom = null;
  guardar();
  return false;
}

export function prendasDelLook(look) {
  const res = [];
  const bottom = prendaPorId(look.bottom);
  const vestido = bottom && esVestido(bottom.estilo);
  const top = prendaPorId(look.top);
  if (top && !vestido) res.push(top);
  if (bottom) res.push(bottom);
  const shoes = prendaPorId(look.shoes);
  if (shoes) res.push(shoes);
  const coat = prendaPorId(look.coat);
  if (coat) res.push(coat);
  for (const id of Object.values(look.comp || {})) {
    const c = prendaPorId(id);
    if (c) res.push(c);
  }
  return res;
}

export function totalDeLook(look) {
  let total = 0;
  let faltan = 0;
  for (const p of prendasDelLook(look)) {
    const v = precioDe(p);
    if (v === null) faltan++;
    else total += v;
  }
  return { total: Math.round(total * 100) / 100, faltan };
}

export function textoTotal(look) {
  const { total, faltan } = totalDeLook(look);
  return faltan ? `${formatoPrecio(total)} · faltan ${faltan} ${faltan === 1 ? 'precio' : 'precios'}` : formatoPrecio(total);
}

export function guardarLook(nombre) {
  const a = estado.actual;
  const look = { id: 'look-' + Date.now().toString(36), nombre: nombre.trim() || 'Mi look', top: a.top, bottom: a.bottom, shoes: a.shoes, coat: a.coat, comp: { ...(a.comp || {}) } };
  estado.looks.push(look);
  guardar();
  return look;
}
export function borrarLook(id) {
  estado.looks = estado.looks.filter((l) => l.id !== id);
  for (const k of Object.keys(estado.compradas)) if (k.startsWith(id + '|')) delete estado.compradas[k];
  guardar();
}
export function ponerseLook(look) {
  estado.actual = { top: look.top, bottom: look.bottom, shoes: look.shoes, coat: look.coat || null, comp: { ...(look.comp || {}) } };
  const b = prendaPorId(look.bottom);
  if (b && !esVestido(b.estilo)) estado.ultimoBottom = b.id;
  guardar();
}
export function marcarComprada(idLook, idPrenda, valor) {
  const k = `${idLook}|${idPrenda}`;
  if (valor) estado.compradas[k] = true;
  else delete estado.compradas[k];
  guardar();
}

export function ponerPresupuesto(n) {
  estado.presupuesto = n;
  guardar();
}

// ---------- paso de prenda/look a opciones del dibujo ----------
export function opcionesPrenda(p, extra = {}) {
  const o = { ...extra };
  if (p.categoria === 'Arriba') {
    Object.assign(o, { top: p.color, topStyle: p.estilo, topPattern: p.patron, topAccent: p.acento, topTela: p.tela, topHood: !!p.capucha, topHol: p.hol });
  } else if (p.categoria === 'Zapatos') {
    Object.assign(o, { shoes: p.color, shoeStyle: p.estilo });
  } else if (p.categoria === 'Abrigos') {
    Object.assign(o, { coat: p.color, coatStyle: p.estilo, coatPattern: p.patron, coatAccent: p.acento, coatTela: p.tela, coatHol: p.hol });
  } else if (p.categoria === 'Complementos') {
    o.complementos = (o.complementos || []).concat([{ estilo: p.estilo, color: p.color, acento: p.acento, patron: p.patron }]);
  } else {
    Object.assign(o, { bottom: p.color, bottomStyle: p.estilo, bottomPattern: p.patron, bottomAccent: p.acento, bottomTela: p.tela, bottomHol: p.hol, bottomCorte: p.corte });
  }
  return o;
}
export const soloDe = (p) => (p.categoria === 'Arriba' ? 'arriba' : p.categoria === 'Zapatos' ? 'zapatos' : p.categoria === 'Abrigos' ? 'abrigo' : p.categoria === 'Complementos' ? 'complemento' : 'abajo');

export function opcionesLook(look, extra = {}) {
  let o = { personaje: estado.personaje, ...extra };
  const bottom = prendaPorId(look.bottom);
  const vestido = bottom && esVestido(bottom.estilo);
  const ids = [vestido ? null : look.top, look.bottom, look.shoes, look.coat, ...Object.values(look.comp || {})];
  for (const id of ids) {
    const p = prendaPorId(id);
    if (p) o = opcionesPrenda(p, o);
  }
  return o;
}

// Opciones de dibujo del look actual con la prenda p puesta (sin guardar nada).
export const opcionesConPrenda = (p, extra = {}) => opcionesPrenda(p, opcionesLook(lookCon(p), extra));
