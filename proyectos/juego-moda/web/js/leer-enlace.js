// Saca todo lo que se pueda del enlace de una prenda: tienda, nombre, tipo, color y estampado.
// No descarga nada de la web (las tiendas no lo permiten): solo lee el texto del enlace.
import { TIENDAS } from './catalogo.js';

const sinAcentos = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const COLORES = [
  { nombre: 'negro', hex: '#2A1B22' }, { nombre: 'blanco', hex: '#FFFFFF' }, { nombre: 'crudo', hex: '#EFE6D6' },
  { nombre: 'beige', hex: '#D8C3A5' }, { nombre: 'gris', hex: '#8E8A90' }, { nombre: 'azul', hex: '#4F7DB3' },
  { nombre: 'azul marino', hex: '#2B3A67' }, { nombre: 'rojo', hex: '#C8323C' }, { nombre: 'rosa', hex: '#E58FA8' },
  { nombre: 'verde', hex: '#6F9E7E' }, { nombre: 'lila', hex: '#B79AC8' }, { nombre: 'marrón', hex: '#6B3E26' },
  { nombre: 'amarillo', hex: '#F2CF5B' }
];

// Tipos de prenda que se pueden dibujar, con su categoría.
export const TIPOS = [
  { estilo: 'camiseta', nombre: 'Camiseta', categoria: 'Arriba' },
  { estilo: 'camisa', nombre: 'Camisa', categoria: 'Arriba' },
  { estilo: 'punto', nombre: 'Jersey de punto', categoria: 'Arriba' },
  { estilo: 'blazer', nombre: 'Blazer', categoria: 'Arriba' },
  { estilo: 'sudadera', nombre: 'Sudadera', categoria: 'Arriba' },
  { estilo: 'top', nombre: 'Top de tirantes', categoria: 'Arriba' },
  { estilo: 'vaquero', nombre: 'Pantalón vaquero', categoria: 'Abajo' },
  { estilo: 'sastre', nombre: 'Pantalón de traje', categoria: 'Abajo' },
  { estilo: 'cargo', nombre: 'Pantalón cargo', categoria: 'Abajo' },
  { estilo: 'midi', nombre: 'Falda midi', categoria: 'Abajo' },
  { estilo: 'plisada', nombre: 'Falda plisada', categoria: 'Abajo' },
  { estilo: 'minivaquera', nombre: 'Minifalda vaquera', categoria: 'Abajo' },
  { estilo: 'tirantes', nombre: 'Vestido de tirantes', categoria: 'Vestidos' },
  { estilo: 'cruzado', nombre: 'Vestido cruzado', categoria: 'Vestidos' },
  { estilo: 'zapatillas', nombre: 'Zapatillas', categoria: 'Zapatos' },
  { estilo: 'botas', nombre: 'Botas', categoria: 'Zapatos' },
  { estilo: 'bailarinas', nombre: 'Bailarinas', categoria: 'Zapatos' },
  { estilo: 'sandalias', nombre: 'Sandalias', categoria: 'Zapatos' }
];
export const categoriaDeEstilo = (e) => (TIPOS.find((t) => t.estilo === e) || TIPOS[0]).categoria;

// Palabras de la ruta que no son el nombre de la prenda.
const GENERICAS = new Set(['es', 'en', 'eu', 'products', 'product', 'productpage', 'producto', 'p', 'mujer', 'hombre', 'woman', 'man', 'ropa', 'shop', 'www']);

export function detectarTienda(url) {
  let host = '';
  try { host = new URL(url).hostname.toLowerCase(); } catch (e) { return null; }
  const t = TIENDAS.find((x) => host === x.dominio || host.endsWith('.' + x.dominio));
  return t ? t.id : null;
}

function normalizarUrl(texto) {
  const t = texto.trim();
  if (!t) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(t) ? t : 'https://' + t);
    return u.hostname.includes('.') ? u : null;
  } catch (e) { return null; }
}

// Nombre a partir del último trozo con sentido de la ruta (quitando códigos, ids y extensiones).
export function nombreDeUrl(u) {
  const trozos = u.pathname.split('/').filter(Boolean).reverse();
  for (let seg of trozos) {
    try { seg = decodeURIComponent(seg); } catch (e) { /* tal cual */ }
    seg = seg.replace(/\.(html?|php|aspx?)$/i, '');
    const palabras = seg.split(/[-_+\s.]+/).filter((w) => w &&
      !/\d/.test(w) && // quita ids y códigos como p01234567, c0p123456
      !GENERICAS.has(w.toLowerCase()));
    if (palabras.length && palabras.join('').length >= 3) {
      const n = palabras.join(' ').toLowerCase();
      return n.charAt(0).toUpperCase() + n.slice(1);
    }
  }
  return '';
}

export function colorDeTexto(t) {
  const s = sinAcentos(t);
  const reglas = [['marino', 'azul marino'], ['negro', 'negro'], ['blanco', 'blanco'], ['crudo', 'crudo'], ['beige', 'beige'], ['gris', 'gris'], ['azul', 'azul'], ['rojo', 'rojo'], ['rosa', 'rosa'], ['verde', 'verde'], ['lila', 'lila'], ['marron', 'marrón'], ['amarillo', 'amarillo']];
  for (const [palabra, nombre] of reglas) {
    if (s.includes(palabra)) return COLORES.find((c) => c.nombre === nombre);
  }
  return null;
}

export function patronDeTexto(t) {
  const s = sinAcentos(t);
  if (/rayas?/.test(s)) return 'rayas';
  if (/cuadros?|vichy/.test(s)) return 'cuadros';
  if (/flores|floral|flor\b/.test(s)) return 'flores';
  return 'liso';
}

export function estiloDeTexto(t) {
  const s = sinAcentos(t);
  const has = (re) => re.test(s);
  if (has(/zapatill|sneaker|deportiva/)) return 'zapatillas';
  if (has(/bota|botin/)) return 'botas';
  if (has(/bailarina|manoletina/)) return 'bailarinas';
  if (has(/sandalia/)) return 'sandalias';
  if (has(/vestido/)) return has(/cruz|wrap/) ? 'cruzado' : 'tirantes';
  if (has(/blazer|americana|chaqueta/)) return 'blazer';
  if (has(/sudadera|hoodie/)) return 'sudadera';
  if (has(/falda/) || has(/minifalda/)) {
    if (has(/mini/) && has(/vaquer|denim|jean/)) return 'minivaquera';
    return has(/plis/) ? 'plisada' : 'midi';
  }
  if (has(/cargo/)) return 'cargo';
  if (has(/vaquero|jean|denim/)) return has(/mini/) && has(/vaquer/) ? 'minivaquera' : 'vaquero';
  if (has(/pantalon|traje/)) return 'sastre';
  if (has(/top/) && has(/tirant/)) return 'top';
  if (has(/camisa|blusa/)) return 'camisa';
  if (has(/jersey|punto|cardigan/)) return 'punto';
  if (has(/camiseta|t.?shirt/)) return 'camiseta';
  return null;
}

// Color del dibujo que se ve bien sobre el color de la prenda (para rayas, cuadros y flores).
export function acentoPorDefecto(color, patron) {
  const n = parseInt(String(color).replace('#', '').padEnd(6, '0').slice(0, 6), 16);
  const luz = (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255;
  if (patron === 'flores') return luz > 0.6 ? '#C8323C' : '#F4B6C2';
  if (patron === 'cuadros') return luz > 0.6 ? '#C8323C' : '#FFFFFF';
  return luz > 0.6 ? '#2B3A67' : '#FFFFFF';
}

// Resultado completo para el formulario de "Añadir prenda".
export function leerEnlace(texto) {
  const u = normalizarUrl(texto);
  if (!u) return null;
  const nombre = nombreDeUrl(u);
  const base = sinAcentos(nombre);
  const estilo = estiloDeTexto(base);
  const color = colorDeTexto(base);
  const patron = patronDeTexto(base);
  const col = color || COLORES.find((c) => c.nombre === 'gris');
  return {
    enlace: u.href,
    tienda: detectarTienda(u.href),
    nombre,
    estilo: estilo || 'camiseta',
    estiloReconocido: !!estilo,
    color: col.hex,
    colorNombre: col.nombre,
    colorReconocido: !!color,
    patron,
    acento: acentoPorDefecto(col.hex, patron)
  };
}
