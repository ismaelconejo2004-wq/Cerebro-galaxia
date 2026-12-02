// La muñeca y sus prendas, dibujadas en SVG (lienzo 220 x 520).
// dibujarMuneca(opciones) devuelve el texto de un <svg>. Con "only" dibuja SOLO la prenda,
// como en la foto de una tienda (colgada de una percha, estirada o en par de zapatos).

export const ESTILOS_ARRIBA = ['camiseta', 'camisa', 'punto', 'blazer', 'sudadera', 'top'];
export const ESTILOS_ABAJO = ['vaquero', 'sastre', 'cargo', 'midi', 'plisada', 'minivaquera'];
export const ESTILOS_VESTIDO = ['tirantes', 'cruzado'];
export const ESTILOS_ZAPATOS = ['zapatillas', 'botas', 'bailarinas', 'sandalias'];
export const esVestido = (e) => e === 'tirantes' || e === 'cruzado';

const TELA = {
  camiseta: 'algodon', camisa: 'algodon', punto: 'canale', blazer: 'traje', sudadera: 'algodon', top: 'algodon',
  vaquero: 'sarga', minivaquera: 'sarga', sastre: 'traje', cargo: 'sarga', midi: 'saten', plisada: 'algodon',
  tirantes: 'saten', cruzado: 'algodon'
};

let contador = 0;

// ---------- utilidades de dibujo ----------
// Refleja un trazo (solo órdenes M L Q C Z con coordenadas absolutas) respecto al centro 110.
const esp = (d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${+(220 - x).toFixed(1)} ${y}`);
const ln = (d, col = 'rgba(0,0,0,.12)', w = 2, dash) =>
  `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const fl = (d, col) => `<path d="${d}" fill="${col}"/>`;
const dos = (f, d) => f(d) + f(esp(d));
const bt = (x, y, r = 2.2, col = '#F4F0EC') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff" opacity=".85"/>`;
const espejo = (s) => `<g transform="translate(220 0) scale(-1 1)">${s}</g>`;
const ambos = (s) => s + espejo(s);
const PESP = '#E0A04A'; // pespunte color mostaza

// Pinta una prenda: color/estampado + tela + volumen (laterales más oscuros, centro más claro).
function capa(c, d, base, tela, o = {}) {
  let s = '';
  if (c.plano && o.sombra) s += `<path d="${d}" transform="translate(4 6)" fill="#2B1838" opacity=".1"/>`;
  s += `<path d="${d}" fill="${base}" stroke="rgba(0,0,0,.22)" stroke-width="1.5" stroke-linejoin="round"/>`;
  if (tela) s += `<path d="${d}" fill="url(#${c.id}x${tela})"/>`;
  s += `<path d="${d}" fill="url(#${c.id}${o.piernas ? 'vgp' : 'vg'})"/>`;
  return s;
}
// Recorta lo de dentro a la silueta de la prenda para que nada se salga.
function recorte(c, d, dentro) {
  const k = `${c.id}c${++c.n}`;
  c.defs.push(`<clipPath id="${k}"><path d="${d}"/></clipPath>`);
  return `<g clip-path="url(#${k})">${dentro}</g>`;
}

function patron(id, color, pat, acc) {
  let extra = '';
  if (pat === 'rayas') extra = `<rect y="0" width="14" height="5" fill="${acc}"/>`;
  else if (pat === 'cuadros') extra = `<rect width="7" height="14" fill="${acc}" opacity=".5"/><rect width="14" height="7" fill="${acc}" opacity=".5"/>`;
  else if (pat === 'flores') extra = `<circle cx="4" cy="4" r="2.3" fill="${acc}"/><circle cx="11" cy="10" r="2.3" fill="${acc}"/><circle cx="4" cy="4" r=".9" fill="#F7C96B"/><circle cx="11" cy="10" r=".9" fill="#F7C96B"/>`;
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="14" height="14"><rect width="14" height="14" fill="${color}"/>${extra}</pattern>`;
}

function defsComunes(id) {
  const g = (n, paradas, extra = 'x1="0" x2="1" y1="0" y2="0"') =>
    `<linearGradient id="${id}${n}" ${extra}>${paradas.map(([o, col, op]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${op}"/>`).join('')}</linearGradient>`;
  return (
    g('vg', [[0, '#000', 0.24], [0.28, '#000', 0.02], [0.5, '#fff', 0.14], [0.72, '#000', 0.02], [1, '#000', 0.24]]) +
    g('vgp', [[0, '#000', 0.22], [0.25, '#fff', 0.13], [0.46, '#000', 0.2], [0.54, '#000', 0.2], [0.75, '#fff', 0.13], [1, '#000', 0.22]]) +
    g('sb', [[0, '#000', 0.24], [1, '#000', 0]], 'x1="0" x2="0" y1="0" y2="1"') +
    g('xsaten', [[0, '#fff', 0], [0.22, '#fff', 0.4], [0.32, '#000', 0.07], [0.5, '#fff', 0], [0.72, '#fff', 0.3], [0.85, '#000', 0.08], [1, '#000', 0.12]], 'x1="0" x2="1" y1="0" y2="1"') +
    `<pattern id="${id}xsarga" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><rect width="1.1" height="3" fill="#000" opacity=".15"/><rect x="1.6" width=".6" height="3" fill="#fff" opacity=".1"/></pattern>` +
    `<pattern id="${id}xcanale" patternUnits="userSpaceOnUse" width="4" height="4"><rect width="1.4" height="4" fill="#000" opacity=".16"/><rect x="2" width="1" height="4" fill="#fff" opacity=".12"/></pattern>` +
    `<pattern id="${id}xtraje" patternUnits="userSpaceOnUse" width="8" height="8"><rect width=".9" height="8" fill="#fff" opacity=".3"/><rect x=".9" width=".7" height="8" fill="#000" opacity=".08"/></pattern>` +
    `<pattern id="${id}xalgodon" patternUnits="userSpaceOnUse" width="5" height="5"><circle cx="1" cy="1" r=".5" fill="#000" opacity=".07"/><circle cx="3.5" cy="3.5" r=".5" fill="#fff" opacity=".1"/></pattern>`
  );
}

// ---------- prendas de arriba ----------
function camiseta(c, T, tela) {
  const D = 'M78 150 Q110 140 142 150 L158 190 L144 196 L142 242 Q110 250 78 242 L76 196 L62 190 Z';
  return capa(c, D, T, tela, { sombra: true }) + recorte(c, D,
    fl('M94 148 Q110 172 126 148 L126 140 L94 140 Z', 'rgba(0,0,0,.14)') +
    dos((d) => fl(d, 'rgba(0,0,0,.16)'), 'M76 196 Q87 200 85 220 L76 220 Z')
  ) +
    ln('M96 147 Q110 165 124 147', 'rgba(0,0,0,.28)', 3) + ln('M98 150 Q110 167 122 150', 'rgba(255,255,255,.28)', 1.2) +
    dos((d) => ln(d, 'rgba(0,0,0,.3)', 1.2, '2 2'), 'M63 187 L77 194') +
    ln('M78 238 Q110 246 142 238', 'rgba(0,0,0,.28)', 1.2, '2 2') +
    dos((d) => ln(d), 'M88 206 Q95 222 89 238') + ln('M101 214 Q105 226 100 236', 'rgba(0,0,0,.08)', 2) +
    dos((d) => ln(d, 'rgba(0,0,0,.1)', 1.5), 'M62 192 Q68 197 74 194');
}

function camisa(c, T, tela) {
  const D = 'M78 150 Q110 140 142 150 L160 200 L166 290 L152 292 L144 206 L142 244 Q110 252 78 244 L76 206 L68 292 L54 290 L60 200 Z';
  return capa(c, D, T, tela, { sombra: true }) + recorte(c, D,
    fl('M92 146 Q110 176 128 146 L128 138 L92 138 Z', 'rgba(0,0,0,.16)') +
    dos((d) => fl(d, 'rgba(0,0,0,.16)'), 'M76 206 Q87 208 84 230 L76 230 Z') +
    ln('M86 168 Q93 204 88 238', 'rgba(255,255,255,.28)', 6) + ln('M150 210 Q156 250 158 282', 'rgba(255,255,255,.22)', 4) +
    dos((d) => fl(d, 'rgba(0,0,0,.14)'), 'M54 280 L68 282 L68 292 L54 290 Z')
  ) +
    ln('M110 162 L110 248', 'rgba(0,0,0,.25)', 1.5) + ln('M113 162 L113 248', 'rgba(0,0,0,.18)', 1, '2 2') +
    [178, 196, 214, 232].map((y) => bt(111.5, y)).join('') +
    // arrugas de los codos y puños con botón
    dos((d) => ln(d, 'rgba(0,0,0,.14)', 1.6), 'M57 246 Q63 249 67 243 M58 254 Q64 256 68 251') +
    dos((d) => ln(d, 'rgba(0,0,0,.2)', 1, '2 2'), 'M55 276 L68 278') + ambos(bt(60, 285, 1.8)) +
    ln('M78 240 Q110 248 142 240', 'rgba(0,0,0,.25)', 1.2, '2 2') +
    ambos(capa(c, 'M97 145 L110 162 L99 170 L90 152 Z', T, null) + ln('M97 145 L110 162 L99 170 L90 152 Z', 'rgba(0,0,0,.3)', 1.5));
}

function punto(c, T, tela) {
  const D = 'M76 150 Q110 140 144 150 L162 200 L168 290 L152 292 L146 208 L146 246 Q110 254 74 246 L74 208 L68 292 L52 290 L58 200 Z';
  const rib = (d) => fl(d, 'rgba(0,0,0,.12)') + `<path d="${d}" fill="url(#${c.id}xcanale)"/>`;
  return capa(c, D, T, tela, { sombra: true }) + recorte(c, D,
    fl('M92 146 Q110 176 128 146 L128 138 L92 138 Z', 'rgba(0,0,0,.16)') +
    dos((d) => fl(d, 'rgba(0,0,0,.16)'), 'M74 208 Q86 210 84 232 L74 232 Z') +
    rib('M74 236 L146 236 L146 247 Q110 255 74 247 Z') + dos(rib, 'M53 280 L68 282 L68 292 L52 290 Z')
  ) +
    ln('M96 147 Q110 166 124 147', 'rgba(0,0,0,.3)', 5) + ln('M98 146 Q110 162 122 146', 'rgba(255,255,255,.2)', 1.2) +
    dos((d) => ln(d, 'rgba(0,0,0,.14)', 1.6), 'M57 246 Q63 249 67 243 M58 254 Q64 256 68 251') +
    ln('M86 188 Q80 214 86 232', 'rgba(0,0,0,.09)', 2) + ln('M134 188 Q140 214 134 232', 'rgba(0,0,0,.09)', 2);
}

function blazer(c, T, tela) {
  const D = 'M76 152 Q110 142 144 152 L160 200 L166 290 L150 292 L144 210 L148 264 Q110 272 72 264 L76 210 L70 292 L54 290 L60 200 Z';
  const solapa = 'M95 146 L110 210 L98 214 L86 178 L88 158 Z';
  return capa(c, D, T, tela, { sombra: true }) + recorte(c, D,
    fl('M96 148 L110 210 L124 148 Z', 'rgba(20,10,20,.62)') + // forro / interior
    fl('M92 146 Q110 176 128 146 L128 138 L92 138 Z', 'rgba(0,0,0,.14)') +
    dos((d) => fl(d, 'rgba(0,0,0,.16)'), 'M76 210 Q88 212 85 236 L76 236 Z') +
    fl('M72 256 Q110 264 148 256 L148 266 Q110 274 72 266 Z', 'rgba(0,0,0,.1)')
  ) +
    ambos(capa(c, solapa, T, tela) + ln('M92 152 L110 208', 'rgba(255,255,255,.35)', 1, '2 2')) +
    ln('M110 210 L110 266', 'rgba(0,0,0,.3)', 1.5) + ln('M112 214 L112 266', 'rgba(255,255,255,.2)', 1) +
    bt(114, 228, 2.6, '#2A1B22') + bt(114, 248, 2.6, '#2A1B22') +
    // bolsillos con tapeta
    dos((d) => fl(d, 'rgba(0,0,0,.1)') + ln(d + ' Z', 'rgba(0,0,0,.35)', 1.2), 'M80 247 L98 249 L98 257 L80 255') +
    dos((d) => ln(d, 'rgba(0,0,0,.25)', 1, '2 2'), 'M80 259 L98 261') +
    // puños, codos y hombros
    dos((d) => ln(d, 'rgba(0,0,0,.25)', 1, '2 2'), 'M55 278 L68 280') + ambos(bt(59, 285, 1.8, '#2A1B22')) +
    dos((d) => ln(d, 'rgba(0,0,0,.14)', 1.6), 'M57 246 Q63 249 67 243 M58 254 Q64 256 68 251') +
    dos((d) => ln(d, 'rgba(0,0,0,.18)', 2), 'M78 154 Q70 160 64 182') +
    ln('M74 260 Q110 268 146 260', 'rgba(0,0,0,.25)', 1.2, '2 2');
}

function sudadera(c, T, tela, capucha) {
  const D = 'M74 152 Q110 142 146 152 L164 204 L168 290 L150 292 L146 214 L148 252 Q110 262 72 252 L74 214 L70 292 L52 290 L56 204 Z';
  const rib = (d) => fl(d, 'rgba(0,0,0,.13)') + `<path d="${d}" fill="url(#${c.id}xcanale)"/>`;
  let s = '';
  if (capucha) s += `<path d="M82 150 Q80 126 100 124 Q110 122 120 124 Q140 126 138 150 Z" fill="${T}" stroke="rgba(0,0,0,.22)" stroke-width="1.5"/>`;
  s += capa(c, D, T, tela, { sombra: true }) + recorte(c, D,
    dos((d) => fl(d, 'rgba(0,0,0,.16)'), 'M74 214 Q86 216 84 236 L74 236 Z') +
    rib('M72 242 L148 242 L148 252 Q110 262 72 252 Z') + dos(rib, 'M52 280 L70 282 L70 292 L52 290 Z') +
    fl('M84 218 L136 218 L142 248 L78 248 Z', 'rgba(0,0,0,.08)')
  ) +
    // bolsillo canguro
    ln('M84 218 L136 218 L142 248 L78 248 Z', 'rgba(0,0,0,.28)', 1.4) + ln('M86 221 L134 221', 'rgba(255,255,255,.2)', 1) +
    ln('M84 218 L79 246 M136 218 L141 246', 'rgba(0,0,0,.25)', 1.4, '2 2') +
    dos((d) => ln(d, 'rgba(0,0,0,.14)', 1.6), 'M57 246 Q63 249 67 243 M58 254 Q64 256 68 251') +
    ln('M86 208 Q80 226 86 238', 'rgba(0,0,0,.08)', 2) + ln('M134 208 Q140 226 134 238', 'rgba(0,0,0,.08)', 2);
  if (capucha) {
    const H = 'M82 150 Q84 174 110 182 Q136 174 138 150 Q124 142 110 142 Q96 142 82 150 Z';
    s += `<path d="${H}" fill="${T}" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/><path d="${H}" fill="url(#${c.id}xalgodon)"/><path d="${H}" fill="url(#${c.id}vg)"/>` +
      fl('M92 148 Q110 170 128 148 Q110 140 92 148 Z', 'rgba(20,10,20,.45)') +
      ln('M103 170 L102 198 M117 170 L118 198', '#F4EFEA', 2) + `<circle cx="102" cy="199" r="2.2" fill="#F4EFEA" stroke="rgba(0,0,0,.3)" stroke-width=".7"/><circle cx="118" cy="199" r="2.2" fill="#F4EFEA" stroke="rgba(0,0,0,.3)" stroke-width=".7"/>`;
  } else {
    s += ln('M94 148 Q110 168 126 148', 'rgba(0,0,0,.3)', 5) + ln('M97 148 Q110 164 123 148', 'rgba(255,255,255,.22)', 1.2);
  }
  return s;
}

function topTirantes(c, T, tela) {
  const D = 'M86 172 Q110 194 134 172 L142 242 Q110 250 78 242 Z';
  return `<path d="M90 178 L88 148 M130 178 L132 148" stroke="rgba(0,0,0,.22)" stroke-width="6.5" stroke-linecap="round" fill="none"/>` +
    `<path d="M90 178 L88 148 M130 178 L132 148" stroke="${T}" stroke-width="5" stroke-linecap="round" fill="none"/>` +
    capa(c, D, T, tela, { sombra: true }) + recorte(c, D,
      fl('M86 172 Q110 194 134 172 L134 180 Q110 202 86 180 Z', 'rgba(0,0,0,.14)') +
      ln('M90 206 Q110 216 130 206', 'rgba(0,0,0,.1)', 3)
    ) +
    ln('M86 172 Q110 194 134 172', 'rgba(0,0,0,.28)', 1.5) +
    ln('M78 238 Q110 246 142 238', 'rgba(0,0,0,.28)', 1.2, '2 2') +
    ln('M96 214 Q99 228 95 238 M124 214 Q121 228 125 238', 'rgba(0,0,0,.1)', 1.8);
}

// ---------- prendas de abajo ----------
function sombraCintura(c, ancho = 1) {
  return fl(`M${110 - 30 * ancho} 240 Q110 252 ${110 + 30 * ancho} 240 L${110 + 30 * ancho} 262 Q110 272 ${110 - 30 * ancho} 262 Z`, `url(#${c.id}sb)`);
}

function vaquero(c, B, tela) {
  const D = 'M76 234 Q110 244 144 234 L158 470 L118 470 L110 300 L102 470 L62 470 Z';
  return capa(c, D, B, tela, { sombra: true, piernas: true }) + recorte(c, D,
    dos((d) => ln(d, 'rgba(0,0,0,.18)', 5), 'M108 304 L101 420') +
    ambos('<ellipse cx="86" cy="360" rx="9" ry="28" fill="#FFF" opacity=".15"/>') +
    dos((d) => ln(d, 'rgba(255,255,255,.22)', 2.2), 'M80 280 Q90 296 97 288 M76 300 Q86 312 92 306') +
    dos((d) => ln(d, 'rgba(0,0,0,.12)', 1.8), 'M68 352 Q80 357 92 350 M70 366 Q80 370 90 365 M62 452 Q80 457 101 452') +
    fl('M77 234 Q110 244 143 234 L144 246 Q110 256 76 246 Z', 'rgba(0,0,0,.1)')
  ) +
    ln('M77 245 Q110 253 143 245', 'rgba(0,0,0,.28)', 2) +
    ln('M81 250 L67 466 M139 250 L153 466 M110 250 L110 290 Q104 292 102 284 M80 254 Q94 270 98 250 M140 254 Q126 270 122 250', PESP, 1.3, '3 2') +
    ln('M86 240 L86 250 M100 243 L100 252 M120 243 L120 252 M134 240 L134 250', 'rgba(0,0,0,.32)', 2.4) +
    `<path d="M114 244 L128 245.5 L128 251 L114 249.5 Z" fill="#C79A5A" stroke="rgba(0,0,0,.25)" stroke-width=".6"/>` +
    bt(110, 247, 2.8, '#C9A24A') + bt(81, 258, 1.4, '#C9A24A') + bt(139, 258, 1.4, '#C9A24A') +
    ln('M64 460 L101 460 M119 460 L156 460', PESP, 1.3, '3 2');
}

function sastre(c, B, tela) {
  const D = 'M78 234 Q110 244 142 234 L150 470 L116 470 L110 300 L104 470 L70 470 Z';
  return capa(c, D, B, tela, { sombra: true, piernas: true }) + recorte(c, D,
    dos((d) => ln(d, 'rgba(0,0,0,.16)', 5), 'M108 304 L103 420') +
    dos((d) => ln(d, 'rgba(255,255,255,.4)', 1.6), 'M90 258 L87 466') + dos((d) => ln(d, 'rgba(0,0,0,.14)', 1.4), 'M92.5 258 L89.5 466') +
    dos((d) => ln(d, 'rgba(0,0,0,.14)', 1.6), 'M74 462 Q90 467 104 462') +
    fl('M78 234 Q110 244 142 234 L142 246 Q110 256 78 246 Z', 'rgba(0,0,0,.1)')
  ) +
    ln('M78 246 Q110 254 142 246', 'rgba(0,0,0,.28)', 2) +
    dos((d) => ln(d, 'rgba(0,0,0,.3)', 1.5), 'M82 248 L90 274') +
    dos((d) => ln(d, 'rgba(0,0,0,.18)', 1.4), 'M96 252 L94 272 M102 253 L100 268') +
    ln('M110 250 L110 288', 'rgba(0,0,0,.25)', 1.5) + ln('M86 241 L86 250 M134 241 L134 250', 'rgba(0,0,0,.28)', 2.2) +
    bt(110, 247, 2.4, '#3A2A33');
}

function cargo(c, B, tela) {
  const D = 'M76 234 Q110 244 144 234 L156 470 L120 470 L110 306 L100 470 L64 470 Z';
  const bolsillo = () => fl('M73 320 L95 320 L96 358 L72 358 Z', 'rgba(0,0,0,.07)') + ln('M73 320 L95 320 L96 358 L72 358 Z', 'rgba(0,0,0,.3)', 1.2) +
    fl('M73 320 L95 320 L95 331 L73 331 Z', 'rgba(0,0,0,.1)') + ln('M74 334 L95 334', 'rgba(0,0,0,.25)', 1, '2 2') + bt(84, 328, 1.8, '#C9A24A');
  return capa(c, D, B, tela, { sombra: true, piernas: true }) + recorte(c, D,
    dos((d) => ln(d, 'rgba(0,0,0,.18)', 5), 'M108 310 L101 420') +
    dos((d) => ln(d, 'rgba(0,0,0,.12)', 1.8), 'M68 392 Q80 396 92 390 M66 452 Q82 457 100 452') +
    fl('M77 234 Q110 244 143 234 L144 246 Q110 256 76 246 Z', 'rgba(0,0,0,.1)')
  ) +
    ambos(bolsillo()) +
    ln('M77 245 Q110 253 143 245', 'rgba(0,0,0,.28)', 2) +
    ln('M110 250 L110 292', 'rgba(0,0,0,.25)', 1.5) +
    ln('M84 240 L84 251 M100 243 L100 252 M120 243 L120 252 M136 240 L136 251', 'rgba(0,0,0,.3)', 2.4) +
    bt(110, 247, 2.6, '#9A9A8A') + ln('M66 460 L100 460 M120 460 L154 460', 'rgba(0,0,0,.2)', 1.2, '3 2');
}

function midi(c, B, tela) {
  const D = 'M76 234 Q110 244 144 234 L168 400 Q150 412 130 404 Q110 414 90 404 Q70 412 52 400 Z';
  return capa(c, D, B, tela, { sombra: true }) + recorte(c, D,
    fl('M76 234 Q110 244 144 234 L144 246 Q110 256 76 246 Z', 'rgba(0,0,0,.1)') +
    ln('M92 256 Q84 330 76 410 M128 256 Q136 330 144 410 M110 300 Q108 360 110 416', 'rgba(0,0,0,.13)', 2.5) +
    ln('M100 262 Q96 330 92 410 M120 262 Q124 330 128 410', 'rgba(255,255,255,.16)', 4) +
    fl('M138 330 L146 330 L150 410 L142 410 Z', 'rgba(0,0,0,.08)')
  ) +
    ln('M77 245 Q110 253 143 245', 'rgba(0,0,0,.28)', 2) + ln('M82 250 L80 282', 'rgba(0,0,0,.25)', 1.2, '2 2') +
    ln('M140 330 L145 406', 'rgba(0,0,0,.3)', 2) +
    ln('M53 396 Q70 408 90 400 Q110 410 130 400 Q150 408 167 396', 'rgba(0,0,0,.22)', 1.1, '2 2');
}

function plisada(c, B, tela) {
  const D = 'M76 234 Q110 244 144 234 L168 400 Q150 412 130 404 Q110 414 90 404 Q70 412 52 400 Z';
  return capa(c, D, B, tela, { sombra: true }) + recorte(c, D,
    fl('M82 245 L56 402 L69 404 L89 245 Z M103 245 L96 408 L110 410 L110 245 Z M124 245 L137 408 L151 404 L138 245 Z', 'rgba(0,0,0,.07)') +
    ln('M82 245 L56 402 M89 245 L69 404 M96 245 L83 406 M103 245 L96 408 M110 245 L110 410 M117 245 L124 408 M124 245 L137 406 M131 245 L151 404 M138 245 L164 402', 'rgba(0,0,0,.2)', 1.6) +
    ln('M85 245 L62 402 M99 245 L89 406 M113 245 L117 409 M127 245 L144 405', 'rgba(255,255,255,.25)', 1.4) +
    fl('M76 234 Q110 244 144 234 L144 246 Q110 256 76 246 Z', 'rgba(0,0,0,.16)')
  ) +
    ln('M77 245 Q110 253 143 245', 'rgba(0,0,0,.28)', 2) + ln('M80 250 L78 270', 'rgba(0,0,0,.25)', 1.2, '2 2') + bt(138, 240, 1.6, '#C9C2C7');
}

function minivaquera(c, B, tela) {
  const D = 'M76 234 Q110 244 144 234 L153 316 Q135 326 110 320 Q85 326 67 316 Z';
  return capa(c, D, B, tela, { sombra: true }) + recorte(c, D,
    fl('M76 234 Q110 244 144 234 L144 246 Q110 256 76 246 Z', 'rgba(0,0,0,.1)') +
    dos((d) => ln(d, 'rgba(255,255,255,.22)', 2.4), 'M86 268 Q92 290 88 306') +
    dos((d) => ln(d, 'rgba(0,0,0,.12)', 1.6), 'M96 262 Q99 278 95 290') +
    fl('M66 308 L154 308 L154 330 L66 330 Z', 'rgba(255,255,255,.08)')
  ) +
    ln('M77 245 Q110 253 143 245', 'rgba(0,0,0,.28)', 2) +
    ln('M80 254 Q94 274 100 252 M140 254 Q126 274 120 252 M110 250 L110 290', PESP, 1.3, '3 2') +
    ln('M86 240 L86 250 M100 243 L100 252 M120 243 L120 252 M134 240 L134 250', 'rgba(0,0,0,.32)', 2.4) +
    bt(110, 247, 2.6, '#C9A24A') +
    ln('M68 312 Q88 322 110 316 Q132 322 152 312', PESP, 1.3, '3 2') +
    ln('M72 321 L74 327 M84 323 L85 329 M130 323 L131 329 M142 321 L143 327', 'rgba(255,255,255,.5)', 1);
}

// ---------- vestidos ----------
function tirantes(c, B, tela) {
  const D = 'M84 170 Q110 160 136 170 L142 236 L172 404 Q150 416 130 408 Q110 420 90 408 Q70 416 48 404 L78 236 Z';
  return `<path d="M90 172 L88 148 M130 172 L132 148" stroke="rgba(0,0,0,.22)" stroke-width="5.5" stroke-linecap="round" fill="none"/>` +
    `<path d="M90 172 L88 148 M130 172 L132 148" stroke="${B}" stroke-width="4" stroke-linecap="round" fill="none"/>` +
    capa(c, D, B, tela, { sombra: true }) + recorte(c, D,
      fl('M84 170 Q110 160 136 170 L136 178 Q110 168 84 178 Z', 'rgba(0,0,0,.14)') +
      ln('M90 200 Q110 210 130 200', 'rgba(0,0,0,.1)', 3) +
      fl('M78 236 Q110 244 142 236 L146 252 Q110 262 74 252 Z', 'rgba(0,0,0,.12)') +
      ln('M92 250 Q82 330 72 410 M128 250 Q138 330 150 410 M110 252 Q112 330 108 416', 'rgba(0,0,0,.14)', 2.5) +
      ln('M100 256 Q92 330 84 410 M120 256 Q128 330 138 410', 'rgba(255,255,255,.14)', 4)
    ) +
    ln('M94 176 Q98 205 94 232', 'rgba(255,255,255,.25)', 5) + ln('M78 236 Q110 244 142 236', 'rgba(0,0,0,.28)', 2) +
    ln('M50 400 Q70 412 90 404 Q110 416 130 404 Q150 412 170 400', 'rgba(0,0,0,.2)', 1.1, '2 2');
}

function cruzado(c, B, tela) {
  const D = 'M78 150 Q110 140 142 150 L158 190 L144 196 L144 236 L172 404 Q150 416 130 408 Q110 420 90 408 Q70 416 48 404 L76 236 L76 196 L62 190 Z';
  return capa(c, D, B, tela, { sombra: true }) + recorte(c, D,
    fl('M95 146 L126 236 L128 150 Z', 'rgba(0,0,0,.1)') + fl('M92 146 Q110 168 128 146 L128 138 L92 138 Z', 'rgba(0,0,0,.14)') +
    dos((d) => fl(d, 'rgba(0,0,0,.14)'), 'M76 196 Q86 200 84 222 L76 222 Z') +
    fl('M78 236 Q110 244 144 236 L148 252 Q110 262 72 252 Z', 'rgba(0,0,0,.12)') +
    ln('M92 256 Q82 330 70 412 M146 256 Q150 330 154 412 M108 258 Q104 336 102 416', 'rgba(0,0,0,.14)', 2.5) +
    ln('M100 260 Q92 330 84 412 M118 262 Q116 330 114 412', 'rgba(255,255,255,.13)', 4)
  ) +
    ln('M95 147 L126 236 M125 147 L106 196', 'rgba(0,0,0,.3)', 2) +
    ln('M77 236 Q110 244 144 236', 'rgba(0,0,0,.3)', 3) +
    ln('M126 236 Q120 320 132 410', 'rgba(0,0,0,.25)', 2) +
    dos((d) => ln(d, 'rgba(0,0,0,.3)', 1.2, '2 2'), 'M63 187 L77 194') +
    // lazada a un lado
    `<path d="M140 238 Q158 224 160 240 Q152 248 140 238 Z M140 238 Q147 258 140 272 M140 238 Q136 258 130 268" fill="${B}" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>` +
    `<path d="M140 238 Q158 224 160 240 Q152 248 140 238 Z" fill="url(#${c.id}vg)"/><circle cx="141" cy="239" r="2.6" fill="rgba(0,0,0,.28)"/>` +
    ln('M50 400 Q70 412 90 404 Q110 416 130 404 Q150 412 170 400', 'rgba(0,0,0,.2)', 1.1, '2 2');
}

// ---------- zapatos (de frente, puestos en la muñeca) ----------
function zapatosMuneca(c, estilo, col) {
  const vol = (d) => `<path d="${d}" fill="url(#${c.id}vg)"/>`;
  if (estilo === 'botas') {
    const L = 'M80 392 L102 392 L103 470 L104 486 L66 486 Q66 476 80 472 Z';
    const R = 'M118 392 L140 392 L140 472 Q154 476 154 486 L116 486 L117 470 Z';
    return [L, R].map((d) => `<path d="${d}" fill="${col}" stroke="rgba(0,0,0,.3)" stroke-width="1.5"/>${vol(d)}`).join('') +
      ln('M80 398 L102 398 M118 398 L140 398', 'rgba(0,0,0,.25)', 2) +
      ln('M91 404 L91 466 M129 404 L129 466', 'rgba(255,255,255,.3)', 1.2, '2 2') +
      ln('M66 486 L104 486 M116 486 L154 486', 'rgba(0,0,0,.5)', 3) +
      ln('M70 480 Q80 477 92 481 M150 480 Q140 477 128 481', 'rgba(255,255,255,.2)', 2);
  }
  if (estilo === 'bailarinas') {
    return [86, 134].map((x) => `<ellipse cx="${x}" cy="476" rx="17" ry="7" fill="${col}" stroke="rgba(0,0,0,.3)" stroke-width="1.5"/><ellipse cx="${x}" cy="476" rx="17" ry="7" fill="url(#${c.id}vg)"/><ellipse cx="${x}" cy="472" rx="9" ry="2.5" fill="rgba(0,0,0,.28)"/>`).join('') +
      fl('M72 471 l5 -3 l0 6 z M77 471 l5 -3 l0 6 z M148 471 l-5 -3 l0 6 z M143 471 l-5 -3 l0 6 z', '#D8C3A5') +
      `<circle cx="77" cy="471" r="1.4" fill="#C2AA88"/><circle cx="143" cy="471" r="1.4" fill="#C2AA88"/>`;
  }
  if (estilo === 'sandalias') {
    return fl('M70 482 L102 482 L102 487 L70 487 Z M118 482 L150 482 L150 487 L118 487 Z', col) +
      `<path d="M70 482 L102 482 L102 487 L70 487 Z M118 482 L150 482 L150 487 L118 487 Z" fill="rgba(0,0,0,.18)" stroke="rgba(0,0,0,.35)"/>` +
      `<path d="M76 482 L86 468 L98 482 M124 482 L134 468 L146 482 M84 470 L90 470 M132 470 L138 470" stroke="rgba(0,0,0,.3)" stroke-width="4.5" fill="none"/>` +
      `<path d="M76 482 L86 468 L98 482 M124 482 L134 468 L146 482 M84 470 L90 470 M132 470 L138 470" stroke="${col}" stroke-width="3" fill="none"/>` +
      ln('M80 478 L86 471 M128 478 L134 471', 'rgba(255,255,255,.4)', 1);
  }
  // zapatillas
  return [86, 134].map((x) => `<ellipse cx="${x}" cy="474" rx="18" ry="9" fill="${col}" stroke="rgba(0,0,0,.3)" stroke-width="1.5"/><ellipse cx="${x}" cy="474" rx="18" ry="9" fill="url(#${c.id}vg)"/>`).join('') +
    `<path d="M68 479 L104 479 L104 486 L68 486 Z M116 479 L152 479 L152 486 L116 486 Z" fill="#EFEAE6" stroke="rgba(0,0,0,.25)"/>` +
    ln('M68 483 L104 483 M116 483 L152 483', 'rgba(0,0,0,.14)', 1) +
    ln('M80 469 L92 467 M81 473 L93 471 M128 467 L140 469 M127 471 L139 473', 'rgba(0,0,0,.4)', 1.5) +
    ln('M72 472 Q78 469 82 470 M148 472 Q142 469 138 470', 'rgba(255,255,255,.35)', 1.5);
}

// ---------- zapatos de perfil (dibujo plano de tienda) ----------
function zapatoPerfil(c, estilo, col) {
  const v = (d) => `<path d="${d}" fill="url(#${c.id}vg)"/>`;
  const rel = (d, fill, st = 'rgba(0,0,0,.28)') => `<path d="${d}" fill="${fill}" stroke="${st}" stroke-width="1.4" stroke-linejoin="round"/>`;
  if (estilo === 'botas') {
    const U = 'M16 2 L50 2 L52 28 Q70 32 88 40 Q99 43 99 50 L99 54 L14 54 L14 44 Q18 40 18 34 Z';
    return rel(U, col) + v(U) + fl('M16 2 L50 2 L50 9 L16 9 Z', 'rgba(0,0,0,.12)') +
      rel('M12 48 L34 48 L32 60 L12 60 Z', col) + fl('M12 48 L34 48 L32 60 L12 60 Z', 'rgba(0,0,0,.35)') +
      fl('M14 54 L99 54 L99 58 L14 58 Z', 'rgba(0,0,0,.65)') +
      ln('M46 10 L48 44', 'rgba(255,255,255,.4)', 1.5, '2 2') + ln('M24 14 Q22 30 26 40', 'rgba(255,255,255,.22)', 3) +
      ln('M54 32 Q76 38 94 46', 'rgba(255,255,255,.2)', 2);
  }
  if (estilo === 'bailarinas') {
    const U = 'M6 50 Q4 40 14 40 L38 39 Q52 39 66 42 Q94 44 97 50 Q98 55 91 55 L10 55 Q4 55 6 50 Z';
    return rel(U, col) + v(U) + fl('M14 40 Q26 35 38 39 Q26 45 14 40 Z', 'rgba(0,0,0,.5)') +
      fl('M85 47 l8 -5 l0 10 z M85 47 l-8 -5 l0 10 z', '#D8C3A5') + `<circle cx="85" cy="47" r="2" fill="#C2AA88"/>` +
      ln('M8 52 L92 52', 'rgba(0,0,0,.18)', 1.2) + ln('M30 46 Q55 42 80 47', 'rgba(255,255,255,.25)', 2);
  }
  if (estilo === 'sandalias') {
    const S = 'M3 50 L97 50 Q101 50 100 55 L5 56 Q2 56 3 50 Z';
    const tira = (d) => `<path d="${d}" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="7.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="5.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1.4" stroke-linecap="round"/>`;
    return tira('M18 50 Q14 30 32 28 L46 34') + rel(S, col) + fl(S, 'rgba(0,0,0,.12)') + tira('M46 50 Q58 40 70 46') + tira('M70 50 Q78 36 92 50');
  }
  const SU = 'M3 42 Q2 54 12 54 L90 54 Q101 54 99 44 L97 40 L5 40 Z';
  const U = 'M7 41 Q4 26 12 21 L28 19 Q34 6 46 6 L52 14 Q70 18 86 29 Q98 33 97 41 Z';
  return rel(SU, '#F2EEEA') + ln('M5 46 L97 46', 'rgba(0,0,0,.15)', 1.2) + rel(U, col) + v(U) +
    fl('M80 28 Q96 33 97 41 L74 41 Q76 33 80 28 Z', 'rgba(255,255,255,.22)') +
    fl('M28 19 Q34 6 46 6 L52 14 Q40 12 34 24 Z', 'rgba(0,0,0,.14)') + fl('M7 41 Q4 26 12 21 L16 22 Q12 30 14 41 Z', 'rgba(0,0,0,.14)') +
    ln('M44 15 L52 25 M52 13 L60 22 M60 16 L68 25 M37 20 L45 28', '#F4F0EC', 2) + ln('M18 29 Q40 20 70 31', 'rgba(255,255,255,.28)', 3);
}

// ---------- percha ----------
function percha() {
  return `<path d="M110 128 L110 116 Q110 108 118 108 Q125 108 125 101 Q125 95 118 95" fill="none" stroke="#9AA0A6" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M110 126 L62 154 Q58 157 63 158 L157 158 Q162 157 158 154 Z" fill="none" stroke="#C79B6B" stroke-width="4" stroke-linejoin="round"/>`;
}

// ---------- cuerpo ----------
function cuerpoDetras(o) {
  return `<path d="M50 74 Q46 16 110 14 Q174 16 170 74 L180 246 Q150 268 118 254 L102 254 Q70 268 40 246 Z" fill="${o.hair}"/>` +
    `<path d="M93 250 L91 468" stroke="${o.skin}" stroke-width="19" stroke-linecap="round"/><path d="M127 250 L129 468" stroke="${o.skin}" stroke-width="19" stroke-linecap="round"/>` +
    ln('M96 262 L94 456 M124 262 L126 456', 'rgba(255,255,255,.2)', 5) + ln('M86 262 L85 456 M134 262 L135 456', 'rgba(150,80,50,.12)', 4) +
    `<path d="M82 154 Q64 162 63 204 L58 296" stroke="${o.skin}" stroke-width="14" stroke-linecap="round" fill="none"/>` +
    `<path d="M138 154 Q156 162 157 204 L162 296" stroke="${o.skin}" stroke-width="14" stroke-linecap="round" fill="none"/>` +
    ln('M60 206 L56 294', 'rgba(150,80,50,.13)', 4) + ln('M160 206 L164 294', 'rgba(150,80,50,.13)', 4) +
    `<rect x="100" y="118" width="20" height="32" fill="${o.skin}"/>` +
    `<path d="M100 126 Q110 150 120 126 Z" fill="rgba(120,60,40,.28)"/>` +
    `<path d="M80 150 Q110 142 140 150 L144 238 L76 238 Z" fill="${o.skin}"/>`;
}
function cuerpoDelante(o) {
  return `<circle cx="58" cy="300" r="8" fill="${o.skin}"/><circle cx="162" cy="300" r="8" fill="${o.skin}"/>` +
    `<ellipse cx="110" cy="80" rx="46" ry="54" fill="${o.skin}"/>` +
    `<path d="M70 112 Q110 146 150 112 Q148 128 110 134 Q72 128 70 112 Z" fill="rgba(150,80,50,.1)"/>` +
    `<path d="M80 66 Q92 59 104 64" stroke="#4A2B22" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M116 64 Q128 59 140 66" stroke="#4A2B22" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<ellipse cx="92" cy="86" rx="11" ry="13" fill="#FFF"/><ellipse cx="128" cy="86" rx="11" ry="13" fill="#FFF"/>` +
    `<circle cx="93" cy="89" r="8.5" fill="${o.eyes}"/><circle cx="127" cy="89" r="8.5" fill="${o.eyes}"/>` +
    `<circle cx="93" cy="89" r="4" fill="#1E1420"/><circle cx="127" cy="89" r="4" fill="#1E1420"/>` +
    `<circle cx="96" cy="85" r="2.6" fill="#FFF"/><circle cx="130" cy="85" r="2.6" fill="#FFF"/>` +
    `<path d="M79 80 Q92 68 105 78 M79 80 L74 76 M82 76 L78 71" stroke="#1E1420" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<path d="M141 80 Q128 68 115 78 M141 80 L146 76 M138 76 L142 71" stroke="#1E1420" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<path d="M110 96 Q114 104 108 107" stroke="#D99A80" stroke-width="2" fill="none" stroke-linecap="round"/>` +
    `<ellipse cx="84" cy="104" rx="8" ry="4.5" fill="#F29AA6" opacity=".55"/><ellipse cx="136" cy="104" rx="8" ry="4.5" fill="#F29AA6" opacity=".55"/>` +
    `<path d="M99 114 Q105 110 110 113 Q115 110 121 114 Q110 125 99 114 Z" fill="#D2456B"/><path d="M103 114 Q110 118 117 114" stroke="rgba(255,255,255,.35)" stroke-width="1.2" fill="none"/>` +
    `<path d="M62 72 Q68 24 110 22 Q152 24 160 76 Q142 46 114 44 Q122 54 118 62 Q100 48 82 54 Q72 60 62 72 Z" fill="${o.hair}"/>` +
    `<path d="M58 70 Q48 150 60 226 Q72 204 72 150 Q72 104 70 80 Z" fill="${o.hair}"/>` +
    `<path d="M162 70 Q172 150 160 226 Q148 204 148 150 Q148 104 150 80 Z" fill="${o.hair}"/>` +
    ln('M84 30 Q110 20 136 30', 'rgba(255,255,255,.3)', 4) +
    ln('M68 96 Q60 150 64 208 M152 96 Q160 150 156 208', 'rgba(255,255,255,.2)', 3.5) +
    ln('M66 100 Q56 150 60 214 M154 100 Q164 150 160 214', 'rgba(0,0,0,.16)', 2.5) +
    ln('M96 36 Q80 44 70 66 M124 36 Q142 44 150 66', 'rgba(255,255,255,.16)', 2.5);
}

// ---------- API ----------
const CAJAS_ARRIBA = {
  camiseta: [44, 96, 132, 168], top: [44, 96, 132, 168],
  camisa: [30, 96, 160, 212], punto: [30, 96, 160, 212], blazer: [30, 96, 160, 212], sudadera: [30, 96, 160, 212]
};
const CAJAS_ABAJO = {
  vaquero: [36, 222, 148, 264], sastre: [36, 222, 148, 264], cargo: [36, 222, 148, 264],
  midi: [36, 222, 148, 200], plisada: [36, 222, 148, 200], minivaquera: [48, 222, 124, 120],
  tirantes: [30, 96, 160, 340], cruzado: [30, 96, 160, 340]
};

const ARRIBA = { camiseta, camisa, punto, blazer, sudadera, top: topTirantes };
const ABAJO = { vaquero, sastre, cargo, midi, plisada, minivaquera, tirantes, cruzado };

export function dibujarMuneca(o = {}) {
  const id = 'm' + (++contador);
  const only = o.only && o.only !== 'todo' ? o.only : 'todo';
  const c = { id, defs: [], n: 0, plano: only !== 'todo' };
  const ts = ARRIBA[o.topStyle] ? o.topStyle : 'camiseta';
  const bs = ABAJO[o.bottomStyle] ? o.bottomStyle : 'vaquero';
  const ss = ESTILOS_ZAPATOS.includes(o.shoeStyle) ? o.shoeStyle : 'zapatillas';
  const vestido = esVestido(bs);
  const pr = {
    top: o.top ?? '#FFFFFF', topAccent: o.topAccent ?? '#2B3A67',
    bottom: o.bottom ?? '#4F7DB3', bottomAccent: o.bottomAccent ?? '#FFFFFF',
    shoes: o.shoes ?? '#FFFFFF', hair: o.hair ?? '#5A3220', skin: o.skin ?? '#F1C7A8', eyes: o.eyes ?? '#3E7C5A'
  };
  const T = `url(#${id}t)`;
  const B = `url(#${id}b)`;
  const telaT = o.topTela || TELA[ts];
  const telaB = o.bottomTela || TELA[bs];
  const pinta = (nombre) => ARRIBA[nombre](c, T, telaT, !!o.topHood);

  let caja;
  let cuerpo = '';
  if (only === 'zapatos') {
    caja = [0, 0, 150, 100];
    cuerpo = `<ellipse cx="62" cy="93" rx="54" ry="4.5" fill="#2B1838" opacity=".12"/><ellipse cx="96" cy="66" rx="46" ry="3.5" fill="#2B1838" opacity=".08"/>` +
      `<g transform="translate(50 8) scale(.9)">${zapatoPerfil(c, ss, pr.shoes)}</g><g transform="translate(6 34)">${zapatoPerfil(c, ss, pr.shoes)}</g>`;
  } else if (only === 'arriba') {
    caja = CAJAS_ARRIBA[ts];
    cuerpo = percha() + pinta(ts) + `<ellipse cx="110" cy="${caja[1] + caja[3] - 6}" rx="${caja[2] * 0.3}" ry="4" fill="#2B1838" opacity=".1"/>`;
  } else if (only === 'abajo') {
    caja = CAJAS_ABAJO[bs];
    cuerpo = (vestido ? percha() : '') + ABAJO[bs](c, B, telaB) +
      `<ellipse cx="110" cy="${caja[1] + caja[3] - 5}" rx="${caja[2] * 0.3}" ry="4" fill="#2B1838" opacity=".1"/>`;
  } else {
    caja = [0, 0, 220, 520];
    cuerpo = cuerpoDetras(pr) + ABAJO[bs](c, B, telaB) + (vestido ? '' : sombraCintura(c) + pinta(ts)) + zapatosMuneca(c, ss, pr.shoes) + cuerpoDelante(pr);
  }

  const defs = defsComunes(id) + patron(`${id}t`, pr.top, o.topPattern, pr.topAccent) + patron(`${id}b`, pr.bottom, o.bottomPattern, pr.bottomAccent) + c.defs.join('');
  const etiqueta = o.etiqueta || (only === 'todo' ? 'Muñeca vestida' : 'Dibujo de la prenda');
  const medidas = o.size
    ? `width="${Math.round(o.size * caja[2] / caja[3])}" height="${o.size}"`
    : 'width="100%" height="100%"';
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${etiqueta}" ${medidas} viewBox="${caja.join(' ')}"><defs>${defs}</defs>${cuerpo}</svg>`;
}
