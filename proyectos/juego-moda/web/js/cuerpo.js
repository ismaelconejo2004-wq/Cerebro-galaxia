// El cuerpo: un modelo de medidas (según constitución y altura) y su dibujo.
// De los mismos puntos del modelo salen la piel Y la ropa, para que la prenda siga el cuerpo.
import { suave, interp, der, espejar } from './geom.js';
import { ln, fl, ropa, forma } from './dibujo.js';

// Medias anchuras en píxeles del dibujo (el eje del cuerpo está en x = 110).
const CONS = {
  delgada: { hom: 31, pec: 24, cin: 18, cad: 26.5, rod: 8.3, tob: 5.4, bra: 6.0, cue: 8.6, tens: 0.15 },
  media: { hom: 33, pec: 27, cin: 20.5, cad: 31, rod: 9.4, tob: 6, bra: 6.9, cue: 9.4, tens: 0.3 },
  curvy: { hom: 34, pec: 31, cin: 21, cad: 39, rod: 10.6, tob: 6.6, bra: 7.8, cue: 10, tens: 0.75 },
  grande: { hom: 38, pec: 35.5, cin: 31, cad: 43, rod: 12.2, tob: 7.6, bra: 9.4, cue: 11, tens: 1 }
};
// sl = escala de las piernas, st = escala del torso (baja, media, alta)
const ALT = { baja: { sl: 0.9, st: 0.96 }, media: { sl: 0.96, st: 0.98 }, alta: { sl: 1.02, st: 0.99 } };

const CACHE = {};

// Puntos clave del cuerpo ya calculados (y mapeados a la altura). Se reutilizan: es barato dibujar muchas tarjetas.
export function modeloCuerpo(cons = 'media', alt = 'media') {
  const k = cons + '|' + alt;
  if (CACHE[k]) return CACHE[k];
  const P = CONS[cons] || CONS.media;
  const H = ALT[alt] || ALT.media;
  const yc = 486 - 190 * H.sl;
  const Y = (y) => (y >= 296 ? 486 - (486 - y) * H.sl : yc - (296 - y) * H.st);
  const { hom, pec, cin, cad, rod, tob, bra, cue } = P;
  const mus = (cad - 2.8) / 2, cx0 = mus + 1.8, cxK = cx0 - 1.2;
  const wx = Math.max(hom + 10, cad + 5 + bra * 0.55);
  const map = (t) => t.map(([y, ...r]) => [Y(y), ...r]);
  const m = {
    ...P, Y, cons, alt, mus, cx0, cxK, wx,
    yh: Y(152), yn: Y(139), ya: Y(184), yb: Y(194), yci: Y(226), yca: Y(258), ye: Y(296), yr: Y(390), yt: Y(468), yp: Y(486),
    yCab: Y(138) - 58 // centro de la cabeza
  };
  m.tor = map([[138, cue], [144, cue + (hom - cue) * 0.42], [152, hom - 1.5], [160, hom - 2.2], [184, pec - 0.5], [194, pec],
    [210, (pec + cin) / 2 + 0.6], [226, cin], [242, (cin + cad) / 2 + 0.8], [258, cad], [278, cad - 1.5], [290, cad * 0.8], [296, 3.5]]);
  m.ancho = (y) => interp(m.tor, y)[0];
  m.anchoF = (y) => (y <= Y(278) ? m.ancho(y) : cad - 1.5); // ancho de cadera que baja recto (para faldas y abrigos largos)
  m.brazoN = map([[154, hom - bra * 0.9, bra * 1.05], [192, hom + 1, bra], [236, hom + 5, bra * 0.8], [268, hom + 8, bra * 0.78], [296, wx, bra * 0.55]]);
  m.brazo = (y) => interp(m.brazoN, y);
  m.piernaN = map([[262, cx0, mus], [300, cx0, mus * 0.99], [340, cx0 - 0.8, (mus + rod) / 2 + 1.2], [390, cxK, rod],
    [424, cxK - 0.2, (rod + tob) / 2 + 1.8], [452, cxK, tob * 1.15], [470, cxK, tob], [479, cxK, tob * 1.05]]);
  m.pierna = (y) => interp(m.piernaN, y);
  m.mano = [wx + 1.5, Y(305)];
  return (CACHE[k] = m);
}

// Contorno del brazo derecho. e = holgura extra (para mangas), p = apertura del puño, yf = donde acaba.
export function brazoPts(m, { e = 0, yf = m.Y(296), p = 0 } = {}) {
  const Y = m.Y, [cx0, hw0] = m.brazo(Y(154));
  const ys = m.brazoN.map((n) => n[0]).filter((y) => y > Y(160) && y < yf - 2);
  const [cxf, hwf] = m.brazo(yf);
  const fuera = ys.map((y) => { const [cx, hw] = m.brazo(y); return [110 + cx + hw + e + (y > Y(236) ? p * 0.3 : 0), y]; });
  const dentro = ys.map((y) => { const [cx, hw] = m.brazo(y); return [110 + cx - hw - e, y]; });
  return [
    [110 + cx0 - hw0 - e, Y(160)], [110 + cx0 - hw0 * 0.35, Y(151.2) - e * 0.3], [110 + cx0 + hw0 * 0.55 + e * 0.6, Y(150.6) - e * 0.4],
    [110 + cx0 + hw0 + e, Y(156)], ...fuera,
    [110 + cxf + hwf + e + p, yf, 1], [110 + cxf - hwf - e - p, yf, 1], ...dentro.reverse()
  ];
}

// Contorno de una pierna (derecha) entre y0 e yf con holguras [exterior, interior] por altura.
export function piernaPts(m, ext, y0, yf) {
  const ys = m.piernaN.map((n) => n[0]).filter((y) => y > y0 + 1 && y < yf - 1);
  const f = (y) => { const [cx, hw] = m.pierna(y); const [eo, ei] = ext(y); return [110 + cx + hw + eo, Math.max(110 + 0.6, 110 + cx - hw - ei)]; };
  const arriba = f(y0), abajo = f(yf);
  return {
    fuera: [[arriba[0], y0], ...ys.map((y) => [f(y)[0], y]), [abajo[0], yf, 1]],
    dentro: [[abajo[1], yf, 1], ...ys.slice().reverse().map((y) => [f(y)[1], y]), [arriba[1], y0]]
  };
}

// ---------- dibujo de la piel ----------
const ovalo = (cx, cy, rx, ry) => [[cx, cy - ry], [cx + rx, cy - ry * 0.3], [cx + rx * 0.8, cy + ry * 0.7], [cx, cy + ry], [cx - rx * 0.8, cy + ry * 0.7], [cx - rx, cy - ry * 0.3]];

export function dibujarCuerpo(c, m, P) {
  const Y = m.Y, piel = P.piel;
  // ---- piezas de piel ----
  const torsoR = [[m.cue * 0.97, Y(124)], ...m.tor.map(([y, w]) => [w, y])].map(([w, y]) => [110 + w, y]);
  const torso = forma(c, [...torsoR.slice(0, -1), [110, Y(298), 1], ...espejar(torsoR.slice(0, -1))], true);
  const pierna = (lado) => {
    const { fuera, dentro } = piernaPts(m, () => [0, 0], Y(262), Y(479));
    const pts = [...fuera, ...dentro];
    return forma(c, lado > 0 ? pts : espejar(pts), true);
  };
  const brazoD = brazoPts(m);
  const brazo = (lado) => forma(c, lado > 0 ? brazoD : espejar(brazoD), true);
  const [hx, hy] = m.mano;
  const manoD = ovalo(110 + hx, hy, 6.4 + m.bra * 0.12, 12);
  const mano = (lado) => forma(c, lado > 0 ? manoD : espejar(manoD), true);
  const pie = (lado) => { const p = ovalo(110 + m.cxK + 1, Y(480), 9, 5.5); return forma(c, lado > 0 ? p : espejar(p), true); };

  const partes = [pierna(1), pierna(-1), pie(1), pie(-1), torso, brazo(1), brazo(-1), mano(1), mano(-1)];
  let s = ropa(c, partes, piel.b, null, { sombra: false, rim: 0 });

  // ---- sombreado de la piel (la luz viene de la izquierda) ----
  const sh = piel.s;
  const par = (f) => f(1) + f(-1);
  const X = (lado, dx) => 110 + lado * dx;
  s += fl(`M${110 - 11} ${Y(132)} Q110 ${Y(160)} ${110 + 11} ${Y(132)} Z`, sh, ' opacity=".4"'); // sombra de la barbilla en el cuello
  s += par((l) => ln(`M${X(l, 5)} ${Y(150)} Q${X(l, 14)} ${Y(147)} ${X(l, 22)} ${Y(151)}`, sh, 1.6).replace('/>', ' opacity=".5"/>')); // clavículas
  const busto = Math.min(1, (m.pec - 22) / 12);
  s += par((l) => ln(`M${X(l, 4)} ${Y(203)} Q${X(l, m.pec * 0.55)} ${Y(212)} ${X(l, m.pec - 1)} ${Y(197)}`, sh, 2.2).replace('/>', ` opacity="${(0.25 + busto * 0.3).toFixed(2)}"/>`));
  s += `<ellipse cx="110" cy="${Y(246)}" rx="1.6" ry="2.4" fill="${sh}" opacity=".6"/>`;
  s += par((l) => ln(`M${X(l, m.cxK - 5)} ${Y(396)} Q${X(l, m.cxK)} ${Y(401)} ${X(l, m.cxK + 5)} ${Y(396)}`, sh, 1.4).replace('/>', ' opacity=".4"/>'));
  s += ln(`M110 ${Y(284)} L110 ${Y(300)}`, sh, 1.3).replace('/>', ' opacity=".5"/>');

  // ---- ropa interior (color neutro; solo se ve cuando falta prenda) ----
  const bw = m.pec * 0.96;
  const bra = forma(c, [[110 - bw, Y(194), 1], [110 - bw * 0.5, Y(189)], [110, Y(191)], [110 + bw * 0.5, Y(189)], [110 + bw, Y(194), 1], [110 + bw, Y(207), 1], [110 + bw * 0.5, Y(210)], [110, Y(207)], [110 - bw * 0.5, Y(210)], [110 - bw, Y(207), 1]]);
  const bh = m.cad * 0.97;
  const calz = forma(c, [[110 - bh, Y(262), 1], [110, Y(266)], [110 + bh, Y(262), 1], [110 + bh * 0.96, Y(276)], [110 + bh * 0.62, Y(290)], [110, Y(297)], [110 - bh * 0.62, Y(290)], [110 - bh * 0.96, Y(276)]]);
  s += ropa(c, [bra, calz], '#EFE4EA', null, { sombra: false, rim: 0.1 });
  return s;
}
