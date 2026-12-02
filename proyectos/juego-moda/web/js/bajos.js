// Prendas de abajo (pantalones, shorts, faldas) y vestidos.
import { suave } from './geom.js';
import { ln, fl, bt, PESP, ropa, tension } from './dibujo.js';
import { holDe, torso, manga, codos, tirantezPecho, bajoPecho, pantalon, par, X, P } from './molde.js';

const pol = (pts) => 'M' + pts.map(([x, y]) => `${x} ${y}`).join('L') + 'Z';
const poli = (pts) => 'M' + pts.map(([x, y]) => `${x} ${y}`).join('L');
const desp = (d, dy) => `<g transform="translate(0 ${dy})">${d}</g>`;
const rib = (c, d) => fl(d, 'rgba(0,0,0,.12)') + `<path d="${d}" fill="url(#${c.id}xcanale)"/>`;

// Líneas de tirantez en la cadera (se notan más en cuerpos con curvas y prendas ajustadas).
function tirantezCadera(m, tn, ancho) {
  if (tn < 0.3) return '';
  const a = (0.06 + tn * 0.11).toFixed(2);
  return par((l) => ln(`M${X(l, ancho - 1)} ${m.Y(248)} Q${X(l, ancho * 0.62)} ${m.Y(258)} ${X(l, 7)} ${m.Y(272)} M${X(l, ancho - 1)} ${m.Y(258)} Q${X(l, ancho * 0.68)} ${m.Y(266)} ${X(l, ancho * 0.35)} ${m.Y(280)}`, `rgba(0,0,0,${a})`, 1.4));
}

function bandaCint(c, g, y1, y2) {
  const a = g.pw(y1), b = g.pw(y2);
  return `M${110 + a} ${y1} L${110 + b} ${y2} Q110 ${y2 + 2.5} ${110 - b} ${y2} L${110 - a} ${y1} Q110 ${y1 + 2.5} ${110 + a} ${y1} Z`;
}

// ---------- pantalones ----------
function pantalonBase(c, m, T, tela, o, cfg) {
  const hl0 = holDe(o, cfg.def);
  const hl = { c: cfg.c ?? hl0.c, h: cfg.h ?? hl0.h, clave: hl0.clave };
  const g = pantalon(c, m, { ...cfg, hl });
  const Y = m.Y, tn = tension(m, { hol: hl.clave });
  const sb = [{ d: g.bordeCintura, w: 7, op: 0.14 }, { d: g.bajoD, w: 7, op: 0.2 }, { d: g.bajoI, w: 7, op: 0.2 }];
  const svg = ropa(c, [g.d], T, tela, { sombras: sb });
  // volumen de cada pierna (reflejo a la izquierda del eje de cada pierna) y sombra del tiro
  let det = par((l) => ln(`M${X(l, g.cx(Y(310)) - 4)} ${Y(306)} Q${X(l, g.cx(Y(390)) - 3)} ${Y(390)} ${X(l, g.cx(Y(450)) - 3)} ${Y(456)}`, 'rgba(255,255,255,.13)', 5));
  det += ln(`M110 ${g.crotchY} L110 ${Y(318)}`, 'rgba(0,0,0,.16)', 5);
  // pliegues en las rodillas
  det += par((l) => ln(`M${X(l, g.cx(Y(388)) - 7)} ${Y(386)} Q${X(l, g.cx(Y(388)))} ${Y(391)} ${X(l, g.cx(Y(388)) + 7)} ${Y(385)} M${X(l, g.cx(Y(388)) - 6)} ${Y(396)} Q${X(l, g.cx(Y(388)))} ${Y(400)} ${X(l, g.cx(Y(388)) + 6)} ${Y(395)}`, 'rgba(0,0,0,.11)', 1.5));
  det += tirantezCadera(m, tn, g.pw(Y(252)));
  return { svg, det, g, hl, tn };
}

function vaqueros(c, m, T, tela, o, cfg) {
  const a = pantalonBase(c, m, T, tela, o, cfg);
  const { g } = a, Y = m.Y, y0 = g.y0, w0 = g.pw(y0);
  return a.svg + a.det +
    fl(bandaCint(c, g, y0, y0 + 6.5), 'rgba(0,0,0,.1)') + ln(suave(P([[-w0, y0 + 6.5], [0, y0 + 9], [w0, y0 + 6.5]])), 'rgba(0,0,0,.28)', 1.6) + ln(suave(P([[-w0 + 1, y0 + 1.5], [0, y0 + 4], [w0 - 1, y0 + 1.5]])), 'rgba(255,255,255,.15)', 1) +
    par((l) => ln(`M${X(l, w0 - 2.5)} ${y0 + 7} Q${X(l, w0 - 10)} ${y0 + 19} ${X(l, w0 * 0.55)} ${y0 + 26} Q${X(l, w0 * 0.42)} ${y0 + 17} ${X(l, w0 * 0.42)} ${y0 + 8}`, PESP, 1.2, '3 2') + ln(`M${X(l, w0 - 2.5)} ${y0 + 7} Q${X(l, w0 - 10)} ${y0 + 19} ${X(l, w0 * 0.55)} ${y0 + 26}`, 'rgba(0,0,0,.2)', 1)) +
    ln(`M110 ${y0 + 8} L110 ${y0 + 30} Q104 ${y0 + 33} 102 ${y0 + 27}`, PESP, 1.2, '3 2') + ln(`M110 ${y0 + 8} L110 ${y0 + 30}`, 'rgba(0,0,0,.2)', 1) +
    par((l) => ln(poli([[X(l, w0 - 6), y0 - 1], [X(l, w0 - 6), y0 + 8]]), 'rgba(0,0,0,.32)', 2.2) + ln(poli([[X(l, w0 * 0.45), y0 - 0.5], [X(l, w0 * 0.45), y0 + 8]]), 'rgba(0,0,0,.32)', 2.2)) +
    bt(110, y0 + 3.2, 2.7, '#C9A24A') +
    par((l) => bt(X(l, w0 - 3), y0 + 8, 1.3, '#C9A24A')) +
    par((l) => ln(`M${X(l, g.cx(Y(300)) + m.pierna(Y(300))[1] + (g.leg(Y(300))[0]) - 3)} ${Y(300)} L${X(l, g.cx(Y(465)) + m.pierna(Y(465))[1] + g.leg(Y(465))[0] - 3)} ${Y(465)}`, PESP, 1.2, '3 2')) +
    (cfg.lavado ? par((l) => `<ellipse cx="${X(l, g.cx(Y(372)))}" cy="${Y(372)}" rx="6" ry="13" fill="#FFF" opacity=".09"/>`) : '') +
    par((l) => ln(`M${X(l, g.cx(Y(380)) + 6)} ${Y(356)} Q${X(l, g.cx(Y(380)) + 2)} ${Y(362)} ${X(l, g.cx(Y(380)) + 8)} ${Y(368)}`, 'rgba(255,255,255,.2)', 1.6)) +
    ln(g.bajoD, PESP, 1.2, '3 2').replace('<path ', `<path transform="translate(0 -3)" `) + ln(g.bajoI, PESP, 1.2, '3 2').replace('<path ', `<path transform="translate(0 -3)" `);
}

const vaquero = (c, m, T, tela, o) => vaqueros(c, m, T, tela, o, { def: 'normal', y0: 230, yf: 470, c: 2, h: 2.8, t: o.corte === 'ancho' ? 6 : 3, k: o.corte === 'ancho' ? 9 : 3.6, b: o.corte === 'ancho' ? 14 : 5, dentro: 0.55, lavado: true });
const skinny = (c, m, T, tela, o) => vaqueros(c, m, T, tela, o, { def: 'cenida', y0: 230, yf: 470, c: 1.2, h: 1.5, t: 1.1, k: 0.6, b: 0.4, dentro: 1, lavado: false });
const mom = (c, m, T, tela, o) => vaqueros(c, m, T, tela, o, { def: 'normal', y0: 222, yf: 462, c: 2.2, h: 5.2, t: 5.6, k: 4.2, b: 1.6, dentro: 0.6, lavado: false });

function sastre(c, m, T, tela, o) {
  const a = pantalonBase(c, m, T, tela, o, { def: 'normal', y0: 224, yf: 470, c: 2.4, h: 3.4, t: 4.2, k: 4.4, b: 4.8, dentro: 0.7 });
  const { g } = a, Y = m.Y, y0 = g.y0, w0 = g.pw(y0);
  return a.svg + a.det +
    fl(bandaCint(c, g, y0, y0 + 6), 'rgba(0,0,0,.1)') + ln(suave(P([[-w0, y0 + 6], [0, y0 + 8.5], [w0, y0 + 6]])), 'rgba(0,0,0,.28)', 1.6) +
    par((l) => ln(poli([[X(l, g.cx(Y(300)) - 3), Y(272)], [X(l, g.cx(Y(465)) - 3), Y(466)]]), 'rgba(255,255,255,.4)', 1.5) + ln(poli([[X(l, g.cx(Y(300)) - 1), Y(272)], [X(l, g.cx(Y(465)) - 1), Y(466)]]), 'rgba(0,0,0,.14)', 1.3)) +
    par((l) => ln(poli([[X(l, w0 * 0.5), y0 + 7], [X(l, w0 * 0.55), y0 + 28]]), 'rgba(0,0,0,.28)', 1.4) + ln(poli([[X(l, w0 * 0.3), y0 + 7], [X(l, w0 * 0.32), y0 + 24]]), 'rgba(0,0,0,.16)', 1.2)) +
    par((l) => ln(poli([[X(l, w0 - 1), y0 + 9], [X(l, w0 - 8), y0 + 26]]), 'rgba(0,0,0,.25)', 1.2)) +
    ln(`M110 ${y0 + 7} L110 ${y0 + 28}`, 'rgba(0,0,0,.2)', 1.2) + par((l) => ln(poli([[X(l, w0 - 5), y0 - 1], [X(l, w0 - 5), y0 + 7]]), 'rgba(0,0,0,.3)', 2)) +
    bt(110, y0 + 3, 2.4, '#3A2A33') +
    par((l) => ln(`M${X(l, g.cx(Y(458)) - 8)} ${Y(458)} Q${X(l, g.cx(Y(458)))} ${Y(462)} ${X(l, g.cx(Y(458)) + 8)} ${Y(458)}`, 'rgba(0,0,0,.14)', 1.6));
}

function cargo(c, m, T, tela, o) {
  const a = pantalonBase(c, m, T, tela, o, { def: 'normal', y0: 236, yf: 470, c: 3, h: 4.6, t: 5.4, k: 5.6, b: 6, dentro: 0.6 });
  const { g } = a, Y = m.Y, y0 = g.y0, w0 = g.pw(y0);
  const bols = (l) => { const cx = g.cx(Y(346)) + (g.leg(Y(346))[0] - g.leg(Y(346))[1]) * 0; const x0 = cx - 8, x1 = cx + 10; return [[X(l, x0), Y(322)], [X(l, x1), Y(322)], [X(l, x1 + 0.5), Y(362)], [X(l, x0 - 0.5), Y(362)]]; };
  return a.svg + a.det +
    fl(bandaCint(c, g, y0, y0 + 6), 'rgba(0,0,0,.1)') + ln(suave(P([[-w0, y0 + 6], [0, y0 + 8.5], [w0, y0 + 6]])), 'rgba(0,0,0,.28)', 1.6) +
    par((l) => fl(pol(bols(l)), 'rgba(0,0,0,.07)') + ln(pol(bols(l)), 'rgba(0,0,0,.3)', 1.2) + fl(pol([bols(l)[0], bols(l)[1], [bols(l)[1][0], bols(l)[1][1] + 10], [bols(l)[0][0], bols(l)[0][1] + 10]]), 'rgba(0,0,0,.1)') +
      ln(poli([[bols(l)[0][0], Y(338)], [bols(l)[1][0], Y(338)]]), 'rgba(0,0,0,.25)', 1, '2 2') + bt((bols(l)[0][0] + bols(l)[1][0]) / 2, Y(332), 1.8, '#9A9A8A')) +
    par((l) => ln(poli([[X(l, w0 - 5), y0 - 1], [X(l, w0 - 5), y0 + 7]]), 'rgba(0,0,0,.3)', 2.2) + ln(poli([[X(l, w0 * 0.45), y0 - 1], [X(l, w0 * 0.45), y0 + 7]]), 'rgba(0,0,0,.3)', 2.2)) +
    bt(110, y0 + 3, 2.6, '#9A9A8A') + ln(`M110 ${y0 + 7} L110 ${y0 + 26}`, 'rgba(0,0,0,.25)', 1.3) +
    par((l) => ln(`M${X(l, g.cx(Y(450)) - 9)} ${Y(448)} Q${X(l, g.cx(Y(450)))} ${Y(453)} ${X(l, g.cx(Y(450)) + 9)} ${Y(448)}`, 'rgba(0,0,0,.14)', 1.6)) +
    ln(g.bajoD, 'rgba(0,0,0,.22)', 1.2, '3 2').replace('<path ', '<path transform="translate(0 -4)" ') + ln(g.bajoI, 'rgba(0,0,0,.22)', 1.2, '3 2').replace('<path ', '<path transform="translate(0 -4)" ');
}

function palazzo(c, m, T, tela, o) {
  const a = pantalonBase(c, m, T, tela, o, { def: 'normal', y0: 220, yf: 474, c: 2.2, h: 4, t: 6, k: 11, b: 16, dentro: 0.22, curva: 3 });
  const { g } = a, Y = m.Y, y0 = g.y0, w0 = g.pw(y0);
  return a.svg + a.det +
    fl(bandaCint(c, g, y0, y0 + 7), 'rgba(0,0,0,.1)') + ln(suave(P([[-w0, y0 + 7], [0, y0 + 9.5], [w0, y0 + 7]])), 'rgba(0,0,0,.26)', 1.6) +
    par((l) => ln(`M${X(l, g.cx(Y(300)) - 2)} ${Y(272)} Q${X(l, g.cx(Y(380)) - 3)} ${Y(380)} ${X(l, g.cx(Y(470)) - 6)} ${Y(472)}`, 'rgba(255,255,255,.3)', 3) + ln(`M${X(l, g.cx(Y(300)) + 8)} ${Y(280)} Q${X(l, g.cx(Y(380)) + 10)} ${Y(390)} ${X(l, g.cx(Y(470)) + 12)} ${Y(472)}`, 'rgba(0,0,0,.12)', 2.4)) +
    ln(`M110 ${y0 + 7} L110 ${y0 + 20}`, 'rgba(0,0,0,.2)', 1.2) + par((l) => ln(poli([[X(l, w0 - 4), y0 + 8], [X(l, w0 - 10), y0 + 22]]), 'rgba(0,0,0,.2)', 1.2)) +
    ln(g.bajoD, 'rgba(0,0,0,.22)', 1.1, '2 2').replace('<path ', '<path transform="translate(0 -3)" ') + ln(g.bajoI, 'rgba(0,0,0,.22)', 1.1, '2 2').replace('<path ', '<path transform="translate(0 -3)" ');
}

function leggings(c, m, T, tela, o) {
  const a = pantalonBase(c, m, T, tela, o, { def: 'cenida', y0: 228, yf: 470, c: 0.8, h: 1.0, t: 0.7, k: 0.5, b: 0.4, dentro: 1 });
  const { g } = a, y0 = g.y0, w0 = g.pw(y0);
  return a.svg + a.det + rib(c, bandaCint(c, g, y0, y0 + 9)) + ln(suave(P([[-w0, y0 + 9], [0, y0 + 11.5], [w0, y0 + 9]])), 'rgba(0,0,0,.25)', 1.2) +
    par((l) => ln(poli([[X(l, g.cx(m.Y(300)) + 6), m.Y(300)], [X(l, g.cx(m.Y(465)) + 5), m.Y(465)]]), 'rgba(0,0,0,.1)', 1.4, '2 3'));
}

function shorts(c, m, T, tela, o) {
  const a = pantalonBase(c, m, T, tela, o, { def: 'normal', y0: 232, yf: 330, c: 2.2, h: 3, t: 4, k: 5, b: 5, dentro: 0.12, curva: 1 });
  const { g } = a, Y = m.Y, y0 = g.y0, w0 = g.pw(y0);
  return a.svg + a.det +
    fl(bandaCint(c, g, y0, y0 + 6), 'rgba(0,0,0,.1)') + ln(suave(P([[-w0, y0 + 6], [0, y0 + 8.5], [w0, y0 + 6]])), 'rgba(0,0,0,.28)', 1.6) +
    par((l) => ln(`M${X(l, w0 - 2.5)} ${y0 + 7} Q${X(l, w0 - 10)} ${y0 + 19} ${X(l, w0 * 0.55)} ${y0 + 26} Q${X(l, w0 * 0.42)} ${y0 + 17} ${X(l, w0 * 0.42)} ${y0 + 8}`, PESP, 1.2, '3 2')) +
    ln(`M110 ${y0 + 8} L110 ${y0 + 30} Q104 ${y0 + 33} 102 ${y0 + 27}`, PESP, 1.2, '3 2') + bt(110, y0 + 3.2, 2.6, '#C9A24A') +
    par((l) => ln(poli([[X(l, w0 - 6), y0 - 1], [X(l, w0 - 6), y0 + 8]]), 'rgba(0,0,0,.32)', 2.2)) +
    ln(g.bajoD, PESP, 1.2, '3 2').replace('<path ', '<path transform="translate(0 -3.5)" ') + ln(g.bajoI, PESP, 1.2, '3 2').replace('<path ', '<path transform="translate(0 -3.5)" ') +
    par((l) => ln(`M${X(l, g.cx(Y(318)) + 5)} ${Y(300)} L${X(l, g.cx(Y(326)) + 7)} ${Y(326)}`, 'rgba(255,255,255,.2)', 1.6));
}

// ---------- faldas ----------
function falda(c, m, T, tela, o, cfg) {
  const hl0 = holDe(o, cfg.def);
  const hl = { p: 0, c: cfg.c ?? hl0.c, h: cfg.h ?? hl0.h, m: 0, s: 0, clave: hl0.clave };
  const g = torso(c, m, { modo: 'cintura', y0: cfg.y0 ?? 232, hem: cfg.hem, hl, flare: cfg.flare, flareP: cfg.flareP, hemDip: cfg.dip ?? 4, hemMid: cfg.hemMid });
  const Y = m.Y, tn = tension(m, { hol: hl.clave });
  const svg = ropa(c, [g.d], T, tela, { sombras: [{ d: g.bordeCintura, w: 7, op: 0.14 }, { d: g.bordeBajo, w: 9, op: 0.2 }] });
  return { svg: svg + tirantezCadera(m, tn, g.pw(Y(252))), g, hl, Y };
}

function midi(c, m, T, tela, o) {
  const a = falda(c, m, T, tela, o, { def: 'normal', y0: 230, hem: 410, c: 2, h: 2.8, flare: 14, flareP: 0.95, dip: 4 });
  const { g, Y } = a, y0 = g.y0, w0 = g.pw(y0);
  return a.svg + fl(bandaCint(c, g, y0, y0 + 7), 'rgba(0,0,0,.1)') + ln(suave(P([[-w0, y0 + 7], [0, y0 + 9.5], [w0, y0 + 7]])), 'rgba(0,0,0,.27)', 1.6) +
    ln(`M${110 + w0 - 6} ${y0 + 8} L${110 + w0 - 6} ${y0 + 19}`, 'rgba(0,0,0,.2)', 1.2, '2 2') +
    ln(`M${110 - 14} ${Y(262)} Q${110 - 22} ${Y(340)} ${110 - g.w(Y(405)) + 10} ${Y(408)} M${110 + 6} ${Y(262)} Q${110 + 12} ${Y(340)} ${110 + 14} ${Y(410)} M${110 + 28} ${Y(262)} Q${110 + 40} ${Y(340)} ${110 + g.w(Y(405)) - 10} ${Y(408)}`, 'rgba(0,0,0,.13)', 2.6) +
    ln(`M${110 - 4} ${Y(262)} Q${110 - 9} ${Y(340)} ${110 - 16} ${Y(408)} M${110 + 18} ${Y(262)} Q${110 + 24} ${Y(340)} ${110 + 30} ${Y(408)}`, 'rgba(255,255,255,.2)', 4) +
    fl(pol([[110 + g.w(Y(330)) - 6, Y(330)], [110 + g.w(Y(330)) + 0.5, Y(330)], [110 + g.w(Y(408)), Y(408)], [110 + g.w(Y(408)) - 7, Y(408)]]), 'rgba(0,0,0,.08)') +
    ln(poli([[110 + g.w(Y(330)) - 0.5, Y(330)], [110 + g.w(Y(408)) - 0.5, Y(408)]]), 'rgba(0,0,0,.3)', 1.8) +
    desp(ln(g.bordeBajo, 'rgba(0,0,0,.2)', 1.1, '2 2'), -3.5);
}

function plisada(c, m, T, tela, o) {
  const n = 12;
  const a = falda(c, m, T, tela, o, {
    def: 'normal', y0: 230, hem: 402, c: 2, h: 2.8, flare: 16, flareP: 0.95, dip: 0,
    hemMid: (hx, yH) => { const pts = []; for (let i = 1; i < n; i++) { const t = i / n; pts.push([110 + hx - 2 * hx * t, yH + (i % 2 ? 5 : 1) + Math.sin(t * Math.PI) * 3, 1]); } return pts; }
  });
  const { g, Y } = a, y0 = g.y0, w0 = g.pw(y0);
  const yH = g.yH, hx = g.hemX;
  let pl = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x0 = 110 - w0 + 2 * w0 * t, x1 = 110 - hx + 2 * hx * t;
    pl += ln(`M${x0} ${y0 + 8} L${x1} ${yH + 2}`, i % 2 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.2)', 1.5);
  }
  return a.svg + fl(bandaCint(c, g, y0, y0 + 7), 'rgba(0,0,0,.12)') + ln(suave(P([[-w0, y0 + 7], [0, y0 + 9.5], [w0, y0 + 7]])), 'rgba(0,0,0,.27)', 1.6) + pl +
    ln(`M${110 + w0 - 6} ${y0 + 8} L${110 + w0 - 6} ${y0 + 19}`, 'rgba(0,0,0,.2)', 1.2, '2 2') + bt(110 + w0 - 12, y0 + 3.5, 1.6, '#C9C2C7');
}

function minivaquera(c, m, T, tela, o) {
  const a = falda(c, m, T, tela, o, { def: 'normal', y0: 232, hem: 324, c: 2, h: 2.8, flare: 7, flareP: 1, dip: 3 });
  const { g, Y } = a, y0 = g.y0, w0 = g.pw(y0);
  return a.svg + fl(bandaCint(c, g, y0, y0 + 6.5), 'rgba(0,0,0,.1)') + ln(suave(P([[-w0, y0 + 6.5], [0, y0 + 9], [w0, y0 + 6.5]])), 'rgba(0,0,0,.28)', 1.6) +
    par((l) => ln(`M${X(l, w0 - 2.5)} ${y0 + 7} Q${X(l, w0 - 10)} ${y0 + 19} ${X(l, w0 * 0.55)} ${y0 + 26} Q${X(l, w0 * 0.42)} ${y0 + 17} ${X(l, w0 * 0.42)} ${y0 + 8}`, PESP, 1.2, '3 2')) +
    ln(`M110 ${y0 + 8} L110 ${Y(324)}`, PESP, 1.2, '3 2') + bt(110, y0 + 3.2, 2.6, '#C9A24A') +
    par((l) => ln(poli([[X(l, w0 - 6), y0 - 1], [X(l, w0 - 6), y0 + 8]]), 'rgba(0,0,0,.32)', 2.2) + ln(poli([[X(l, w0 * 0.45), y0 - 1], [X(l, w0 * 0.45), y0 + 8]]), 'rgba(0,0,0,.32)', 2.2)) +
    par((l) => ln(`M${X(l, 18)} ${Y(294)} Q${X(l, 22)} ${Y(306)} ${X(l, 20)} ${Y(318)}`, 'rgba(255,255,255,.22)', 3)) +
    desp(ln(g.bordeBajo, PESP, 1.2, '3 2'), -3.5) +
    ln(`M${110 - g.w(Y(322)) + 3} ${Y(326)} l2 4 M${110 - g.w(Y(322)) + 15} ${Y(328)} l1 4 M${110 + g.w(Y(322)) - 3} ${Y(326)} l-2 4 M${110 + g.w(Y(322)) - 15} ${Y(328)} l-1 4`, 'rgba(255,255,255,.5)', 1);
}

function faldaLarga(c, m, T, tela, o) {
  const a = falda(c, m, T, tela, o, { def: 'normal', y0: 228, hem: 462, c: 2, h: 2.6, flare: 22, flareP: 0.9, dip: 4 });
  const { g, Y } = a, y0 = g.y0, w0 = g.pw(y0);
  return a.svg + fl(bandaCint(c, g, y0, y0 + 9), 'rgba(0,0,0,.1)') + ln(suave(P([[-w0, y0 + 9], [0, y0 + 11.5], [w0, y0 + 9]])), 'rgba(0,0,0,.25)', 1.5) +
    ln(`M${110 - 18} ${Y(262)} Q${110 - 30} ${Y(360)} ${110 - g.w(Y(455)) + 10} ${Y(458)} M${110 + 4} ${Y(262)} Q${110 + 8} ${Y(360)} ${110 + 6} ${Y(460)} M${110 + 24} ${Y(262)} Q${110 + 40} ${Y(360)} ${110 + g.w(Y(455)) - 12} ${Y(458)}`, 'rgba(0,0,0,.13)', 2.8) +
    ln(`M${110 - 8} ${Y(262)} Q${110 - 16} ${Y(360)} ${110 - 24} ${Y(458)} M${110 + 14} ${Y(262)} Q${110 + 22} ${Y(360)} ${110 + 30} ${Y(458)}`, 'rgba(255,255,255,.18)', 4) +
    ln(`M${110 - g.w(Y(360))} ${Y(360)} Q110 ${Y(366)} ${110 + g.w(Y(360))} ${Y(360)}`, 'rgba(0,0,0,.2)', 1.4, '3 3') +
    desp(ln(g.bordeBajo, 'rgba(0,0,0,.2)', 1.1, '2 2'), -3.5);
}

// ---------- vestidos ----------
function vestidoBase(c, m, T, tela, o, cfg) {
  const hl0 = holDe(o, cfg.def);
  const hl = { ...hl0, ...(cfg.hl || {}) };
  const g = torso(c, m, { ...cfg, hl });
  const mg = cfg.mg ? manga(c, m, { ...cfg.mg, e: hl.m, sh: hl.s }, g) : null;
  const Y = m.Y, sb = [{ d: g.bordeBajo, w: 9, op: 0.2 }];
  if (cfg.modo === 'tirantes') sb.push({ d: suave([[110 - g.w(Y(176)), Y(176)], [110, Y(180)], [110 + g.w(Y(176)), Y(176)]]), w: 4, op: 0.12 });
  else sb.push({ d: g.bordeCuello, w: 7, op: 0.2 });
  if (mg) sb.push({ d: mg.puno, w: 7, op: 0.17 }, { d: mg.punoI, w: 7, op: 0.17 });
  const partes = [];
  if (cfg.modo === 'tirantes') {
    const sx = cfg.sx ?? (m.cue + m.hom) / 2 - 1.5, ancho = cfg.tw ?? 2.3;
    const tira = (l) => pol([[X(l, sx - ancho), Y(149)], [X(l, sx + ancho * 0.6), Y(149)], [X(l, sx + ancho + 0.2), Y(178)], [X(l, sx - ancho - 0.2), Y(178)]]);
    partes.push(tira(1), tira(-1));
  }
  partes.push(g.d, ...(mg ? [mg.dR, mg.dL] : []));
  const svg = ropa(c, partes, T, tela, { sombras: sb, antes: cfg.antes ? cfg.antes(g) : '' });
  const tn = tension(m, { hol: hl.clave });
  let det = tirantezPecho(m, tn, g) + bajoPecho(m, g) + tirantezCadera(m, tn, g.pw(Y(252)));
  if (mg) det += ln(mg.sobaco, 'rgba(0,0,0,.2)', 1.2) + ln(mg.sobacoI, 'rgba(0,0,0,.2)', 1.2) + ln(mg.sobaco, 'rgba(0,0,0,.07)', 5) + ln(mg.sobacoI, 'rgba(0,0,0,.07)', 5);
  return { svg, det, g, mg, hl, tn, Y };
}
const caida = (g, Y, hemY, k = 1) => {
  const w = (y) => g.w(Y(y));
  return ln(`M${110 - 16} ${Y(264)} Q${110 - 24 * k} ${Y((264 + hemY) / 2)} ${110 - w(hemY - 6) + 10} ${Y(hemY - 4)} M${110 + 6} ${Y(264)} Q${110 + 10 * k} ${Y((264 + hemY) / 2)} ${110 + 6} ${Y(hemY - 3)} M${110 + 26} ${Y(264)} Q${110 + 38 * k} ${Y((264 + hemY) / 2)} ${110 + w(hemY - 6) - 10} ${Y(hemY - 4)}`, 'rgba(0,0,0,.13)', 2.6) +
    ln(`M${110 - 6} ${Y(264)} Q${110 - 12 * k} ${Y((264 + hemY) / 2)} ${110 - 18} ${Y(hemY - 4)} M${110 + 16} ${Y(264)} Q${110 + 24 * k} ${Y((264 + hemY) / 2)} ${110 + 30} ${Y(hemY - 4)}`, 'rgba(255,255,255,.17)', 4);
};

function vestidoTirantes(c, m, T, tela, o) {
  const a = vestidoBase(c, m, T, tela, o, { def: 'normal', hl: { p: 1.8, c: 2.2, h: 3 }, modo: 'tirantes', hem: 408, flare: 14, flareP: 1, hemDip: 4 });
  const { g, Y } = a;
  return a.svg + a.det + caida(g, Y, 408) + ln(suave([[110 - g.w(Y(176)), Y(177)], [110, Y(181)], [110 + g.w(Y(176)), Y(177)]]), 'rgba(0,0,0,.27)', 1.5) +
    ln(`M${110 - g.w(Y(230))} ${Y(230)} Q110 ${Y(236)} ${110 + g.w(Y(230))} ${Y(230)}`, 'rgba(0,0,0,.12)', 3) +
    desp(ln(g.bordeBajo, 'rgba(0,0,0,.2)', 1.1, '2 2'), -3.5);
}

function cruzado(c, m, T, tela, o) {
  const Y = m.Y;
  const a = vestidoBase(c, m, T, tela, o, {
    def: 'normal', hl: { p: 2.5, c: 2.6, h: 3.5 }, hem: 406, nw: 3.5, nd: Y(236) - m.yn, pico: true, cdx: 5, flare: 14, flareP: 1, hemDip: 4, mg: { yf: 208, p: 2 },
    antes: (g) => fl(pol([[110 - g.nw, g.yN], [115, Y(236)], [110 + g.nw, g.yN]]), 'rgba(0,0,0,.25)').slice(0, 0)
  });
  const { g, mg } = a;
  return a.svg + a.det + caida(g, Y, 406) +
    ln(`M${110 - g.nw} ${g.yN} L${110 + 16} ${Y(236)}`, 'rgba(0,0,0,.3)', 2) + ln(`M${110 + g.nw} ${g.yN} L${110 - 8} ${Y(204)}`, 'rgba(0,0,0,.18)', 1.4) +
    fl(pol([[110 - g.nw, g.yN], [110 + 16, Y(236)], [110 + 2, Y(236)], [110 - g.nw + 6, g.yN + 10]]), 'rgba(0,0,0,.09)') +
    ln(`M${110 + 16} ${Y(236)} Q${110 + 28} ${Y(300)} ${110 + g.w(Y(400)) - 6} ${Y(404)}`, 'rgba(0,0,0,.25)', 1.8) +
    // lazada a un lado
    `<path d="M${110 + g.w(Y(232)) - 1} ${Y(232)} Q${110 + g.w(Y(232)) + 16} ${Y(220)} ${110 + g.w(Y(232)) + 18} ${Y(236)} Q${110 + g.w(Y(232)) + 8} ${Y(244)} ${110 + g.w(Y(232)) - 1} ${Y(232)} Z M${110 + g.w(Y(232)) - 1} ${Y(232)} Q${110 + g.w(Y(232)) + 4} ${Y(250)} ${110 + g.w(Y(232)) - 4} ${Y(268)}" fill="rgba(0,0,0,.18)" stroke="rgba(0,0,0,.35)" stroke-width="1.2"/>` +
    desp(ln(mg.puno, 'rgba(0,0,0,.28)', 1.2, '2 2'), -3) + desp(ln(mg.punoI, 'rgba(0,0,0,.28)', 1.2, '2 2'), -3) + desp(ln(g.bordeBajo, 'rgba(0,0,0,.2)', 1.1, '2 2'), -3.5);
}

function vestidoMini(c, m, T, tela, o) {
  const a = vestidoBase(c, m, T, tela, o, { def: 'cenida', hl: { p: 1.6, c: 1.8, h: 2.6 }, modo: 'tirantes', y0: 170, hem: 324, flare: 7, flareP: 1, hemDip: 3, sx: (m.cue + m.hom) / 2 + 1, tw: 3.6, dip: 0 });
  const { g, Y } = a;
  return a.svg + a.det +
    ln(`M${110 - g.w(Y(170))} ${Y(170)} L${110 + g.w(Y(170))} ${Y(170)}`, 'rgba(0,0,0,.28)', 1.6) +
    ln(`M${110 - g.w(Y(228))} ${Y(228)} Q110 ${Y(234)} ${110 + g.w(Y(228))} ${Y(228)}`, 'rgba(0,0,0,.18)', 1.4) +
    par((l) => ln(`M${X(l, 20)} ${Y(262)} Q${X(l, 24)} ${Y(290)} ${X(l, 22)} ${Y(318)}`, 'rgba(255,255,255,.2)', 3.5)) +
    ln(`M110 ${Y(170)} L110 ${Y(176)}`, 'rgba(0,0,0,.2)', 1.2) +
    desp(ln(g.bordeBajo, 'rgba(0,0,0,.2)', 1.1, '2 2'), -3);
}

function camisero(c, m, T, tela, o) {
  const Y = m.Y;
  const a = vestidoBase(c, m, T, tela, o, { def: 'normal', hl: { p: 3.6, c: 2.8, h: 4 }, hem: 402, nw: 3, yn: 1, nd: 16, flare: 12, flareP: 1, hemDip: 4, mg: { yf: 262, p: 1.5 } });
  const { g, mg } = a;
  const yN = g.yN, nw = g.nw;
  const flap = (l) => pol([[X(l, 3), yN + 17], [X(l, nw - 1), yN - 3.5], [X(l, nw + 10), yN + 8], [X(l, 7), yN + 18.5]]);
  const cuello = ropa(c, [flap(1), flap(-1)], T, tela, { sombra: false, rim: 0.1, sombras: [{ d: g.bordeCuello, w: 5, op: 0.18 }] });
  const wc = g.w(Y(228)) + 0.6;
  const ys = Array.from({ length: 8 }, (_, i) => yN + 27 + i * ((Y(390) - yN - 27) / 7));
  return a.svg + a.det + cuello + caida(g, Y, 402, 0.8) +
    ln(`M110 ${yN + 17} L110 ${Y(396)}`, 'rgba(0,0,0,.25)', 1.4) + ln(`M113 ${yN + 17} L113 ${Y(396)}`, 'rgba(0,0,0,.18)', 1, '2 2') +
    ys.filter((y) => y < Y(216) || y > Y(238)).map((y) => bt(111.5, y)).join('') +
    fl(pol([[110 - wc, Y(222)], [110 + wc, Y(222)], [110 + wc, Y(230)], [110 - wc, Y(230)]]), 'rgba(0,0,0,.2)') + ln(poli([[110 - wc, Y(222)], [110 + wc, Y(222)]]), 'rgba(0,0,0,.3)', 1) + ln(poli([[110 - wc, Y(230)], [110 + wc, Y(230)]]), 'rgba(0,0,0,.3)', 1) +
    `<rect x="106" y="${Y(221)}" width="9" height="10" rx="1.5" fill="none" stroke="#C9A24A" stroke-width="1.8"/>` +
    codos(m, a.hl.m) + par((l) => ln(`M${X(l, mg.lado(Y(256))[1] + 1)} ${Y(258)} L${X(l, mg.lado(Y(256))[0] - 1)} ${Y(259)}`, 'rgba(0,0,0,.22)', 1, '2 2')) +
    desp(ln(g.bordeBajo, 'rgba(0,0,0,.2)', 1.1, '2 2'), -3.5);
}

function maxi(c, m, T, tela, o) {
  const Y = m.Y;
  const a = vestidoBase(c, m, T, tela, o, { def: 'normal', hl: { p: 1.8, c: 2.2, h: 3 }, modo: 'tirantes', y0: 174, hem: 472, flare: 26, flareP: 1, hemDip: 5, sx: (m.cue + m.hom) / 2 - 0.5, tw: 1.9 });
  const { g } = a;
  const volante = suave([[110 - g.w(Y(358)), Y(358)], [110 - g.w(Y(358)) * 0.5, Y(363)], [110, Y(359)], [110 + g.w(Y(358)) * 0.5, Y(363)], [110 + g.w(Y(358)), Y(358)]]);
  return a.svg + a.det + caida(g, Y, 470, 1.2) + ln(suave([[110 - g.w(Y(176)), Y(177)], [110, Y(181)], [110 + g.w(Y(176)), Y(177)]]), 'rgba(0,0,0,.25)', 1.5) +
    ln(`M${110 - g.w(Y(226))} ${Y(226)} Q110 ${Y(233)} ${110 + g.w(Y(226))} ${Y(226)}`, 'rgba(0,0,0,.12)', 3) +
    ln(volante, 'rgba(0,0,0,.2)', 2.2) + ln(volante, 'rgba(255,255,255,.2)', 1, '1 3') +
    fl(`${volante} L${110 + g.w(Y(366))} ${Y(366)} L${110 - g.w(Y(366))} ${Y(366)} Z`, 'rgba(0,0,0,.05)') +
    desp(ln(g.bordeBajo, 'rgba(0,0,0,.18)', 1.1, '2 2'), -4);
}

function vestidoPunto(c, m, T, tela, o) {
  const Y = m.Y;
  const a = vestidoBase(c, m, T, tela, o, { def: 'cenida', hl: { p: 1.6, c: 1.6, h: 2.6 }, hem: 378, nw: 1.5, nd: 9, yn: -1.5, flare: 6, flareP: 1.2, hemDip: 4, mg: { yf: 297, p: -1 } });
  const { g, mg, hl } = a;
  const bh = `M${110 + g.w(g.yH - 10)} ${g.yH - 10} L${110 + g.w(g.yH)} ${g.yH} Q110 ${g.yH + 4} ${110 - g.w(g.yH)} ${g.yH} L${110 - g.w(g.yH - 10)} ${g.yH - 10} Q110 ${g.yH - 6} ${110 + g.w(g.yH - 10)} ${g.yH - 10} Z`;
  const pu = (l) => { const p = mg.lado(Y(288)), q = mg.lado(Y(297)); return `M${X(l, p[1] - 1.2)} ${Y(288)} L${X(l, p[0] + 1.2)} ${Y(288)} L${X(l, q[0] + 1)} ${Y(297)} L${X(l, q[1] - 1)} ${Y(297)} Z`; };
  return a.svg + a.det + rib(c, bh) + rib(c, pu(1)) + rib(c, pu(-1)) + codos(m, hl.m) +
    rib(c, pol([[110 - g.nw - 1, g.yN - 3], [110 + g.nw + 1, g.yN - 3], [110 + g.nw + 3, g.yN + 6], [110 - g.nw - 3, g.yN + 6]])) +
    ln(g.bordeCuello, 'rgba(0,0,0,.3)', 4) + ln(`M${110 - g.nw - 1} ${g.yN - 3} L${110 + g.nw + 1} ${g.yN - 3}`, 'rgba(0,0,0,.25)', 1.2) +
    par((l) => ln(`M${X(l, 12)} ${Y(262)} Q${X(l, 16)} ${Y(320)} ${X(l, 14)} ${Y(372)}`, 'rgba(0,0,0,.08)', 2));
}

export const ABAJO = { vaquero, sastre, cargo, midi, plisada, minivaquera, shorts, leggings, faldalarga: faldaLarga, palazzo, skinny, mom };
export const VESTIDO = { tirantes: vestidoTirantes, cruzado, vmini: vestidoMini, camisero, maxi, vpunto: vestidoPunto };
export const TELA_ABAJO = { vaquero: 'sarga', skinny: 'sarga', mom: 'sarga', minivaquera: 'sarga', sastre: 'traje', cargo: 'sarga', midi: 'saten', plisada: 'algodon', shorts: 'sarga', leggings: 'canale', faldalarga: 'algodon', palazzo: 'saten' };
export const TELA_VESTIDO = { tirantes: 'saten', cruzado: 'algodon', vmini: 'algodon', camisero: 'algodon', maxi: 'algodon', vpunto: 'canale' };
