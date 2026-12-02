// Estado del juego y guardado en el navegador (localStorage, clave juegoModa.v1).
// Si el guardado falla (modo privado, sin espacio...), el juego sigue funcionando sin guardar.
import { PRENDAS } from './catalogo.js';
import { esVestido } from './muneca.js';

const CLAVE = 'juegoModa.v1';

const INICIAL = () => ({
  presupuesto: 120,
  propias: [], // prendas añadidas por el jugador
  precios: {}, // id de prenda -> precio escrito por el jugador
  looks: [], // { id, nombre, top, bottom, shoes } (ids de prenda)
  compradas: {}, // `${idLook}|${idPrenda}` -> true
  actual: { top: null, bottom: null, shoes: null },
  ultimoBottom: null // último pantalón o falda, para volver a ponérselo tras un vestido
});

export const estado = cargar();

function cargar() {
  const base = INICIAL();
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (crudo) {
      const d = JSON.parse(crudo);
      return {
        ...base, ...d,
        actual: { ...base.actual, ...(d.actual || {}) }
      };
    }
  } catch (e) { /* seguimos sin guardado */ }
  // Primer look de ejemplo: camiseta de rayas + vaquero + zapatillas
  base.actual = { top: 'bershka-camiseta-de-rayas-marinera', bottom: 'zara-vaquero-wide-leg', shoes: 'zara-zapatillas-blancas' };
  base.ultimoBottom = base.actual.bottom;
  return base;
}

export function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* ignorar */ }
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
export const SLOTS = ['top', 'bottom', 'shoes'];

// El look que resultaría de ponerse la prenda p (sin cambiar nada todavía).
// Un vestido sustituye arriba + abajo; al elegir una parte de arriba con vestido puesto,
// vuelve el último pantalón o falda.
export function lookCon(p) {
  const a = { ...estado.actual };
  if (p.categoria === 'Arriba') {
    a.top = p.id;
    const actualBottom = prendaPorId(a.bottom);
    if (actualBottom && esVestido(actualBottom.estilo)) a.bottom = prendaPorId(estado.ultimoBottom) ? estado.ultimoBottom : null;
  } else if (p.categoria === 'Zapatos') {
    a.shoes = p.id;
  } else {
    a.bottom = p.id;
  }
  return a;
}

export function ponerPrenda(p) {
  estado.actual = lookCon(p);
  if (p.categoria === 'Abajo') estado.ultimoBottom = p.id;
  guardar();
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
  const look = { id: 'look-' + Date.now().toString(36), nombre: nombre.trim() || 'Mi look', top: a.top, bottom: a.bottom, shoes: a.shoes };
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
  estado.actual = { top: look.top, bottom: look.bottom, shoes: look.shoes };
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
    Object.assign(o, { top: p.color, topStyle: p.estilo, topPattern: p.patron, topAccent: p.acento, topTela: p.tela, topHood: !!p.capucha });
  } else if (p.categoria === 'Zapatos') {
    Object.assign(o, { shoes: p.color, shoeStyle: p.estilo });
  } else {
    Object.assign(o, { bottom: p.color, bottomStyle: p.estilo, bottomPattern: p.patron, bottomAccent: p.acento, bottomTela: p.tela });
  }
  return o;
}
export const soloDe = (p) => (p.categoria === 'Arriba' ? 'arriba' : p.categoria === 'Zapatos' ? 'zapatos' : 'abajo');

export function opcionesLook(look, extra = {}) {
  let o = { ...extra };
  for (const slot of [look.top, look.bottom, look.shoes]) {
    const p = prendaPorId(slot);
    if (p) o = opcionesPrenda(p, o);
  }
  return o;
}

// Opciones de dibujo del look actual con la prenda p puesta (sin guardar nada).
export const opcionesConPrenda = (p, extra = {}) => opcionesPrenda(p, opcionesLook(lookCon(p), extra));
