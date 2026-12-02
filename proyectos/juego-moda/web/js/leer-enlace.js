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
  { estilo: 'mangalarga', nombre: 'Camiseta de manga larga', categoria: 'Arriba' },
  { estilo: 'camisa', nombre: 'Camisa', categoria: 'Arriba' },
  { estilo: 'polo', nombre: 'Polo', categoria: 'Arriba' },
  { estilo: 'punto', nombre: 'Jersey de punto', categoria: 'Arriba' },
  { estilo: 'cardigan', nombre: 'Cárdigan', categoria: 'Arriba' },
  { estilo: 'blazer', nombre: 'Blazer', categoria: 'Arriba' },
  { estilo: 'sudadera', nombre: 'Sudadera', categoria: 'Arriba' },
  { estilo: 'top', nombre: 'Top de tirantes', categoria: 'Arriba' },
  { estilo: 'body', nombre: 'Body', categoria: 'Arriba' },
  { estilo: 'vaquero', nombre: 'Pantalón vaquero', categoria: 'Abajo' },
  { estilo: 'skinny', nombre: 'Vaquero skinny', categoria: 'Abajo' },
  { estilo: 'mom', nombre: 'Vaquero mom', categoria: 'Abajo' },
  { estilo: 'sastre', nombre: 'Pantalón de traje', categoria: 'Abajo' },
  { estilo: 'cargo', nombre: 'Pantalón cargo', categoria: 'Abajo' },
  { estilo: 'palazzo', nombre: 'Pantalón palazzo', categoria: 'Abajo' },
  { estilo: 'leggings', nombre: 'Leggings', categoria: 'Abajo' },
  { estilo: 'shorts', nombre: 'Shorts', categoria: 'Abajo' },
  { estilo: 'midi', nombre: 'Falda midi', categoria: 'Abajo' },
  { estilo: 'plisada', nombre: 'Falda plisada', categoria: 'Abajo' },
  { estilo: 'minivaquera', nombre: 'Minifalda vaquera', categoria: 'Abajo' },
  { estilo: 'faldalarga', nombre: 'Falda larga', categoria: 'Abajo' },
  { estilo: 'tirantes', nombre: 'Vestido de tirantes', categoria: 'Vestidos' },
  { estilo: 'cruzado', nombre: 'Vestido cruzado', categoria: 'Vestidos' },
  { estilo: 'vmini', nombre: 'Vestido mini', categoria: 'Vestidos' },
  { estilo: 'camisero', nombre: 'Vestido camisero', categoria: 'Vestidos' },
  { estilo: 'maxi', nombre: 'Vestido maxi', categoria: 'Vestidos' },
  { estilo: 'vpunto', nombre: 'Vestido de punto', categoria: 'Vestidos' },
  { estilo: 'abrigo', nombre: 'Abrigo largo', categoria: 'Abrigos' },
  { estilo: 'cazadora', nombre: 'Cazadora vaquera', categoria: 'Abrigos' },
  { estilo: 'biker', nombre: 'Chaqueta biker de cuero', categoria: 'Abrigos' },
  { estilo: 'trench', nombre: 'Trench', categoria: 'Abrigos' },
  { estilo: 'plumifero', nombre: 'Plumífero', categoria: 'Abrigos' },
  { estilo: 'zapatillas', nombre: 'Zapatillas', categoria: 'Zapatos' },
  { estilo: 'altas', nombre: 'Deportivas altas', categoria: 'Zapatos' },
  { estilo: 'botas', nombre: 'Botas', categoria: 'Zapatos' },
  { estilo: 'botines', nombre: 'Botines', categoria: 'Zapatos' },
  { estilo: 'bailarinas', nombre: 'Bailarinas', categoria: 'Zapatos' },
  { estilo: 'sandalias', nombre: 'Sandalias', categoria: 'Zapatos' },
  { estilo: 'tacones', nombre: 'Zapatos de tacón', categoria: 'Zapatos' },
  { estilo: 'mocasines', nombre: 'Mocasines', categoria: 'Zapatos' },
  { estilo: 'bolso', nombre: 'Bolso de hombro', categoria: 'Complementos' },
  { estilo: 'bandolera', nombre: 'Bolso bandolera', categoria: 'Complementos' },
  { estilo: 'gorra', nombre: 'Gorra', categoria: 'Complementos' },
  { estilo: 'gorro', nombre: 'Gorro de lana', categoria: 'Complementos' },
  { estilo: 'panuelo', nombre: 'Pañuelo', categoria: 'Complementos' },
  { estilo: 'cinturon', nombre: 'Cinturón', categoria: 'Complementos' },
  { estilo: 'collar', nombre: 'Collar', categoria: 'Complementos' }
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
  // complementos
  if (has(/bandolera|crossbody/)) return 'bandolera';
  if (has(/bolso|handbag|shoulder bag/)) return 'bolso';
  if (has(/gorra|visera|baseball|\bcap\b/)) return 'gorra';
  if (has(/gorro|beanie/)) return 'gorro';
  if (has(/panuelo|bandana|foulard/)) return 'panuelo';
  if (has(/cinturon|\bbelt\b/)) return 'cinturon';
  if (has(/collar|colgante|necklace/)) return 'collar';
  // zapatos
  if (has(/tacon|salon|stiletto|\bheel/)) return 'tacones';
  if (has(/mocasin|loafer/)) return 'mocasines';
  if (has(/botin|ankle ?boot/)) return 'botines';
  if (has(/zapatill|sneaker|deportiva/)) return has(/\balta|high|hi.?top/) ? 'altas' : 'zapatillas';
  if (has(/bota/)) return 'botas';
  if (has(/bailarina|manoletina/)) return 'bailarinas';
  if (has(/sandalia/)) return 'sandalias';
  // vestidos
  if (has(/vestido/)) {
    if (has(/cruz|wrap/)) return 'cruzado';
    if (has(/camisero|shirt/)) return 'camisero';
    if (has(/maxi|largo/)) return 'maxi';
    if (has(/punto|knit|jersey/)) return 'vpunto';
    if (has(/mini|corto/)) return 'vmini';
    return 'tirantes';
  }
  // abrigos
  if (has(/plumifero|anorak|parka|acolchad|puffer/)) return 'plumifero';
  if (has(/trench|gabardina/)) return 'trench';
  if (has(/biker|cuero|\bpiel\b/)) return 'biker';
  if (has(/cazadora|chaqueta.*(vaquer|denim)|(vaquer|denim).*chaqueta/)) return 'cazadora';
  if (has(/abrigo|\bcoat\b|\bpano\b/)) return 'abrigo';
  if (has(/blazer|americana|chaqueta/)) return 'blazer';
  if (has(/sudadera|hoodie/)) return 'sudadera';
  // abajo
  if (has(/falda/)) {
    if (has(/mini/) && has(/vaquer|denim|jean/)) return 'minivaquera';
    if (has(/larga|maxi/)) return 'faldalarga';
    return has(/plis/) ? 'plisada' : 'midi';
  }
  if (has(/short|bermuda/)) return 'shorts';
  if (has(/legging|mallas?\b/)) return 'leggings';
  if (has(/palazzo/)) return 'palazzo';
  if (has(/cargo/)) return 'cargo';
  if (has(/skinny|pitillo/)) return 'skinny';
  if (has(/\bmom\b/)) return 'mom';
  if (has(/vaquero|jean|denim/)) return has(/mini/) && has(/vaquer/) ? 'minivaquera' : 'vaquero';
  if (has(/pantalon|traje/)) return 'sastre';
  // arriba
  if (has(/top/) && has(/tirant/)) return 'top';
  if (has(/\bbody\b/)) return 'body';
  if (has(/polo/)) return 'polo';
  if (has(/camisa|blusa/)) return 'camisa';
  if (has(/cardigan|chaleco/)) return 'cardigan';
  if (has(/jersey|punto/)) return 'punto';
  if (has(/manga larga|mangalarga|long ?sleeve/)) return 'mangalarga';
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
