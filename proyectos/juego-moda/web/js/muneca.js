// La muñeca y sus prendas, dibujadas en SVG (lienzo 220 x 520).
// dibujarMuneca(opciones) devuelve el texto de un <svg>. Todo es paramétrico: el cuerpo se calcula con las
// medidas del personaje (constitución y altura) y cada prenda se construye sobre esos mismos puntos.
// Con "only" dibuja SOLO la prenda, como en la foto de una tienda (colgada de una percha, estirada o en par de zapatos).
import { resolver } from './personaje.js';
import { modeloCuerpo, dibujarCuerpo } from './cuerpo.js';
import { cabeza } from './cara.js';
import { nuevoCtx, defsComunes, patron, caja } from './dibujo.js';
import { ARRIBA, ABRIGO, TELA_ARRIBA, TELA_ABRIGO } from './prendas.js';
import { ABAJO, VESTIDO, TELA_ABAJO, TELA_VESTIDO } from './bajos.js';
import { zapatosMuneca, zapatoPerfil } from './calzado.js';
import { COMP, COMP_CABEZA } from './complementos.js';

export const ESTILOS_ARRIBA = ['camiseta', 'camisa', 'punto', 'blazer', 'sudadera', 'top', 'cardigan', 'polo', 'mangalarga', 'body'];
export const ESTILOS_ABRIGO = ['abrigo', 'cazadora', 'biker', 'trench', 'plumifero'];
export const ESTILOS_ABAJO = ['vaquero', 'sastre', 'cargo', 'midi', 'plisada', 'minivaquera', 'shorts', 'leggings', 'faldalarga', 'palazzo', 'skinny', 'mom'];
export const ESTILOS_VESTIDO = ['tirantes', 'cruzado', 'vmini', 'camisero', 'maxi', 'vpunto'];
export const ESTILOS_ZAPATOS = ['zapatillas', 'botas', 'bailarinas', 'sandalias', 'tacones', 'mocasines', 'botines', 'altas'];
export const ESTILOS_COMPLEMENTO = ['bolso', 'bandolera', 'gorra', 'gorro', 'panuelo', 'cinturon', 'collar'];
export const esVestido = (e) => ESTILOS_VESTIDO.includes(e);
// Un complemento por grupo: las dos bolsas comparten sitio, y gorra y gorro también.
export const grupoComplemento = (e) => (e === 'bolso' || e === 'bandolera' ? 'bolso' : e === 'gorra' || e === 'gorro' ? 'cabeza' : e);

const METIDAS = new Set(['camisa', 'polo', 'body']); // van metidas por dentro del pantalón o la falda
const LARGAS = new Set(['palazzo', 'faldalarga']); // el bajo tapa los zapatos

let contador = 0;

function percha(m) {
  const yn = m.yn, ys = m.Y(156), hx = m.hom + 8;
  return `<path d="M110 ${yn - 8} L110 ${yn - 20} Q110 ${yn - 28} 118 ${yn - 28} Q125 ${yn - 28} 125 ${yn - 35} Q125 ${yn - 41} 118 ${yn - 41}" fill="none" stroke="#9AA0A6" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M110 ${yn - 9} L${110 - hx} ${ys} Q${110 - hx - 4} ${ys + 3} ${110 - hx + 1} ${ys + 4} L${110 + hx - 1} ${ys + 4} Q${110 + hx + 4} ${ys + 3} ${110 + hx} ${ys} Z" fill="none" stroke="#C79B6B" stroke-width="4" stroke-linejoin="round"/>`;
}

export function dibujarMuneca(o = {}) {
  const id = 'm' + (++contador);
  const only = o.only && o.only !== 'todo' ? o.only : 'todo';
  const plano = only !== 'todo';
  const c = nuevoCtx(id, plano);
  const P = resolver(o.personaje);
  const m = plano ? modeloCuerpo('media', 'media') : modeloCuerpo(P.cons, P.alt); // dibujo plano: cuerpo "de talla estándar" invisible
  let ts = ARRIBA[o.topStyle] ? o.topStyle : null;
  const bs = ABAJO[o.bottomStyle] || VESTIDO[o.bottomStyle] ? o.bottomStyle : null;
  const cs = ABRIGO[o.coatStyle] ? o.coatStyle : null;
  const ss = ESTILOS_ZAPATOS.includes(o.shoeStyle) ? o.shoeStyle : null;
  const vestido = bs && esVestido(bs);
  if (vestido && !plano) ts = null; // un vestido sustituye a la parte de arriba
  const pr = {
    top: o.top ?? '#FFFFFF', topAccent: o.topAccent ?? '#2B3A67', bottom: o.bottom ?? '#4F7DB3', bottomAccent: o.bottomAccent ?? '#FFFFFF',
    coat: o.coat ?? '#8A5A3C', coatAccent: o.coatAccent ?? '#FFFFFF', shoes: o.shoes ?? '#FFFFFF'
  };
  const T = `url(#${id}t)`, B = `url(#${id}b)`, C = `url(#${id}k)`;
  let patrones = patron(`${id}t`, pr.top, o.topPattern, pr.topAccent) + patron(`${id}b`, pr.bottom, o.bottomPattern, pr.bottomAccent) + patron(`${id}k`, pr.coat, o.coatPattern, pr.coatAccent);
  const opT = { hol: o.topHol, capucha: !!o.topHood };
  const opB = { hol: o.bottomHol, corte: o.bottomCorte };
  const opC = { hol: o.coatHol };
  const telaT = o.topTela || (ts && TELA_ARRIBA[ts]);
  const telaB = o.bottomTela || (bs && (TELA_ABAJO[bs] || TELA_VESTIDO[bs]));
  const telaC = o.coatTela || (cs && TELA_ABRIGO[cs]);
  const pintaTop = () => (ts ? ARRIBA[ts](c, m, T, telaT, opT) : '');
  const pintaBottom = () => (bs ? (ABAJO[bs] || VESTIDO[bs])(c, m, B, telaB, opB) : '');
  const comps = (o.complementos || []).filter((k) => COMP[k.estilo]);
  const pintaComp = (k, i) => {
    patrones += patron(`${id}p${i}`, k.color || '#C9A24A', k.patron || 'liso', k.acento || '#FFFFFF');
    return COMP[k.estilo](c, m, `url(#${id}p${i})`, k.color || '#C9A24A', k.acento);
  };

  let caja_;
  let cuerpo = '';
  if (only === 'zapatos') {
    caja_ = [0, 0, 150, 100];
    const col = pr.shoes;
    cuerpo = `<ellipse cx="62" cy="93" rx="54" ry="4.5" fill="#2B1838" opacity=".12"/><ellipse cx="96" cy="66" rx="46" ry="3.5" fill="#2B1838" opacity=".08"/>` +
      `<g transform="translate(50 8) scale(.9)">${zapatoPerfil(c, ss || 'zapatillas', col)}</g><g transform="translate(6 34)">${zapatoPerfil(c, ss || 'zapatillas', col)}</g>`;
  } else if (only === 'cara') {
    const cab = cabeza(id, P);
    caja_ = [40, 8, 140, 134];
    cuerpo = cab.atras + cab.cara + cab.delante;
  } else if (plano) {
    let prenda = '', colgada = true;
    if (only === 'arriba') prenda = ts ? pintaTop() : '';
    else if (only === 'abrigo') prenda = cs ? ABRIGO[cs](c, m, C, telaC, opC) : '';
    else if (only === 'complemento') { prenda = comps.length ? pintaComp(comps[0], 0) : ''; colgada = false; }
    else { prenda = pintaBottom(); colgada = !!vestido; }
    // el interior de la espalda se ve por el escote (como en la foto de una tienda)
    let trasero = '';
    if (c.cuello) {
      const { nw, yN, nd } = c.cuello;
      const hueco = `M${110 - nw} ${yN} Q110 ${yN - 9} ${110 + nw} ${yN} Q110 ${yN + nd + 3} ${110 - nw} ${yN} Z`;
      const rel = only === 'abrigo' ? C : T;
      trasero = `<path d="${hueco}" fill="${rel}"/><path d="${hueco}" fill="rgba(20,8,20,.38)"/>`;
    }
    cuerpo = (colgada ? percha(m) : '') + trasero + prenda;
    if (colgada) caja(c, c.bb[0], m.yn - 44, c.bb[2], c.bb[3]);
    const mg = 8, b = c.bb;
    const x0 = b[0] - mg, y0 = b[1] - mg, w = b[2] - b[0] + 2 * mg, h = b[3] - b[1] + 2 * mg + 6;
    caja_ = [x0, y0, w, h];
    cuerpo += `<ellipse cx="${(b[0] + b[2]) / 2}" cy="${b[3] + 2}" rx="${(b[2] - b[0]) * 0.34}" ry="4" fill="#2B1838" opacity=".1"/>`;
  } else {
    caja_ = [0, 0, 220, 520];
    const dy = m.yCab - 80;
    const cab = cabeza(id, P);
    let s = `<g transform="translate(0 ${dy})">${cab.atras}</g>` + dibujarCuerpo(c, m, P);
    const metida = ts && bs && !vestido && METIDAS.has(ts);
    const calzado = () => (ss ? zapatosMuneca(c, m, ss, pr.shoes) : '');
    const largo = LARGAS.has(bs) || bs === 'maxi';
    if (metida) s += pintaTop();
    if (largo) s += calzado();
    s += pintaBottom();
    if (!metida) s += pintaTop();
    if (!largo) s += calzado();
    if (cs) s += ABRIGO[cs](c, m, C, telaC, opC);
    const orden = ['panuelo', 'collar', 'cinturon', 'bolso', 'bandolera'];
    comps.map((k, i) => ({ k, i })).filter(({ k }) => !COMP_CABEZA.has(k.estilo)).sort((a, b) => orden.indexOf(a.k.estilo) - orden.indexOf(b.k.estilo))
      .forEach(({ k, i }) => { s += pintaComp(k, i); });
    s += `<g transform="translate(0 ${dy})">${cab.cara}${cab.delante}</g>`;
    comps.map((k, i) => ({ k, i })).filter(({ k }) => COMP_CABEZA.has(k.estilo)).forEach(({ k, i }) => { s += `<g transform="translate(0 ${dy})">${pintaComp(k, i)}</g>`; });
    cuerpo = s;
  }

  const defs = defsComunes(id) + patrones + c.defs.join('');
  const etiqueta = o.etiqueta || (only === 'todo' ? 'Muñeca vestida' : 'Dibujo de la prenda');
  const cj = caja_.map((v) => Math.round(v * 10) / 10);
  const medidas = o.size ? `width="${Math.round((o.size * cj[2]) / cj[3])}" height="${o.size}"` : 'width="100%" height="100%"';
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${etiqueta}" ${medidas} viewBox="${cj.join(' ')}"><defs>${defs}</defs>${cuerpo}</svg>`;
}
