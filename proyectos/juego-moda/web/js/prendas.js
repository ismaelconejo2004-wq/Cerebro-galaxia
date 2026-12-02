// Prendas de arriba y abrigos. Cada una es una función (cuerpo, relleno, tela, opciones) -> SVG
// que construye su silueta con los puntos del cuerpo + su propia holgura.
import { suave, der, espejar } from './geom.js';
import { ln, fl, bt, PESP, ropa, tension } from './dibujo.js';
import { holDe, sobreLoPuesto, torso, manga, codos, tirantezPecho, bajoPecho, linea, lineaPar, par, X, P } from './molde.js';

const NEG = '#2A1B22';
const pol = (pts) => 'M' + pts.map(([x, y]) => `${x} ${y}`).join('L') + 'Z';
const poli = (pts) => 'M' + pts.map(([x, y]) => `${x} ${y}`).join('L');
const lado = (pts, l) => pts.map(([dx, y]) => [X(l, dx), y]);
const desp = (d, dy) => `<g transform="translate(0 ${dy})">${d}</g>`;
const rib = (c, d) => fl(d, 'rgba(0,0,0,.12)') + `<path d="${d}" fill="url(#${c.id}xcanale)"/>`;

// banda horizontal siguiendo el ancho de la prenda (puños, bajo acanalado, cinturilla...)
function banda(g, y1, y2, dip = 3) {
  const a = g.w(y1), b = g.w(y2);
  return `M${110 + a} ${y1} L${110 + b} ${y2} Q110 ${y2 + dip} ${110 - b} ${y2} L${110 - a} ${y1} Q110 ${y1 + dip} ${110 + a} ${y1} Z`;
}
const botones = (x, ys, r = 2.2, col) => ys.map((y) => bt(x, y, r, col)).join('');

// Construye la prenda de torso: contorno, mangas, sombras de contacto, y devuelve utilidades para los detalles.
function armar(c, m, T, tela, o, cfg) {
  let hl = holDe(o, cfg.def);
  if (cfg.cubre) hl = sobreLoPuesto(c, cfg.hl ? { ...hl, ...cfg.hl } : hl, cfg.cubre);
  else if (cfg.hl) hl = { ...hl, ...cfg.hl };
  const g = torso(c, m, { ...cfg, hl });
  const mg = cfg.mg ? manga(c, m, { ...cfg.mg, e: hl.m + (cfg.mg.ee || 0), sh: hl.s }, g) : null;
  const sb = [{ d: g.bordeCuello, w: 7, op: 0.2 }, { d: g.bordeBajo, w: 9, op: 0.17 }];
  if (mg) sb.push({ d: mg.puno, w: 7, op: 0.17 }, { d: mg.punoI, w: 7, op: 0.17 });
  const partes = [g.d, ...(mg ? [mg.dR, mg.dL] : [])];
  const svg = ropa(c, partes, T, tela, { antes: cfg.antes ? cfg.antes(g, mg) : '', sombras: sb.concat(cfg.sombras || []) });
  const tn = tension(m, { hol: hl.clave });
  // detalles comunes: axila, tirantez y pliegues
  let det = '';
  if (mg) det += ln(mg.sobaco, 'rgba(0,0,0,.2)', 1.2) + ln(mg.sobacoI, 'rgba(0,0,0,.2)', 1.2) + ln(mg.sobaco, 'rgba(0,0,0,.07)', 5) + ln(mg.sobacoI, 'rgba(0,0,0,.07)', 5);
  det += tirantezPecho(m, tn, g) + bajoPecho(m, g);
  return { svg, det, g, mg, hl, tn };
}

// ---------- ARRIBA ----------
function camiseta(c, m, T, tela, o) {
  const a = armar(c, m, T, tela, o, { def: 'normal', hem: 262, nd: 12, mg: { yf: 206, p: 1.5 } });
  const { g, mg } = a;
  return a.svg + a.det +
    ln(g.bordeCuello, 'rgba(0,0,0,.28)', 3) + ln(g.bordeCuello, 'rgba(255,255,255,.28)', 1.2) +
    desp(ln(g.bordeBajo, 'rgba(0,0,0,.28)', 1.2, '2 2'), -3.5) + desp(ln(mg.puno, 'rgba(0,0,0,.28)', 1.2, '2 2'), -3) + desp(ln(mg.punoI, 'rgba(0,0,0,.28)', 1.2, '2 2'), -3) +
    lineaPar([[g.w(m.Y(212)) - 6, m.Y(214)], [g.w(m.Y(236)) - 3, m.Y(238)], [g.w(m.Y(258)) - 4, m.Y(258)]], 'rgba(0,0,0,.09)', 2);
}

function mangalarga(c, m, T, tela, o) {
  const a = armar(c, m, T, tela, o, { def: 'cenida', hem: 262, nd: 11, mg: { yf: 297, p: 0 } });
  const { g, mg, hl } = a;
  return a.svg + a.det + codos(m, hl.m) + ln(g.bordeCuello, 'rgba(0,0,0,.28)', 3) + ln(g.bordeCuello, 'rgba(255,255,255,.26)', 1.2) +
    desp(ln(g.bordeBajo, 'rgba(0,0,0,.26)', 1.2, '2 2'), -3) + desp(ln(mg.puno, 'rgba(0,0,0,.26)', 1.2, '2 2'), -3) + desp(ln(mg.punoI, 'rgba(0,0,0,.26)', 1.2, '2 2'), -3);
}

function camisa(c, m, T, tela, o) {
  const Y = m.Y;
  const a = armar(c, m, T, tela, o, { def: 'normal', hem: 272, nw: 3, yn: 1, nd: 16, mg: { yf: 297, p: 0 }, hemDip: 4, flare: 1 });
  const { g, mg, hl } = a;
  const yN = g.yN, nw = g.nw;
  const flap = (l) => pol([[X(l, 3), yN + 17], [X(l, nw - 1), yN - 3.5], [X(l, nw + 10), yN + 8], [X(l, 7), yN + 18.5]]);
  const cuello = ropa(c, [flap(1), flap(-1)], T, tela, { sombra: false, rim: 0.1, sombras: [{ d: g.bordeCuello, w: 5, op: 0.18 }] });
  const ys = [0, 1, 2, 3, 4].map((i) => yN + 26 + i * ((g.yH - 12 - yN - 26) / 4));
  return a.svg + a.det + cuello +
    ln(`M110 ${yN + 17} L110 ${g.yH + 2}`, 'rgba(0,0,0,.25)', 1.4) + ln(`M113 ${yN + 17} L113 ${g.yH}`, 'rgba(0,0,0,.18)', 1, '2 2') +
    ys.map((y) => bt(111.5, y)).join('') + codos(m, hl.m) +
    lineaPar([[g.w(Y(212)) - 7, Y(212)], [g.w(Y(238)) - 5, Y(240)], [g.w(Y(262)) - 7, Y(262)]], 'rgba(0,0,0,.11)', 2) +
    par((l) => ln(`M${X(l, mg.lado(Y(280))[1] + 1)} ${Y(283)} L${X(l, mg.lado(Y(280))[0] - 1)} ${Y(284)}`, 'rgba(0,0,0,.22)', 1, '2 2')) +
    par((l) => bt(X(l, (mg.lado(Y(286))[0] + mg.lado(Y(286))[1]) / 2), Y(290), 1.8)) +
    desp(ln(g.bordeBajo, 'rgba(0,0,0,.25)', 1.2, '2 2'), -3);
}

function polo(c, m, T, tela, o) {
  const Y = m.Y;
  const a = armar(c, m, T, tela, o, { def: 'normal', hem: 262, nw: 3.2, nd: 15, mg: { yf: 208, p: 1.5 } });
  const { g, mg } = a;
  const yN = g.yN, nw = g.nw;
  const flap = (l) => pol([[X(l, 3), yN + 15], [X(l, nw - 1), yN - 3], [X(l, nw + 9), yN + 6], [X(l, 6), yN + 16]]);
  const cuello = ropa(c, [flap(1), flap(-1)], T, tela, { sombra: false, rim: 0.1, sombras: [{ d: g.bordeCuello, w: 5, op: 0.18 }] });
  return a.svg + a.det + cuello +
    fl(`M106 ${yN + 14} L114 ${yN + 14} L114 ${yN + 40} L106 ${yN + 40} Z`, 'rgba(0,0,0,.1)') + ln(`M110 ${yN + 14} L110 ${yN + 40}`, 'rgba(0,0,0,.3)', 1.3) +
    botones(110, [yN + 21, yN + 31], 2) +
    desp(ln(g.bordeBajo, 'rgba(0,0,0,.26)', 1.2, '2 2'), -3) + desp(ln(mg.puno, 'rgba(0,0,0,.3)', 1.2, '2 2'), -3) + desp(ln(mg.punoI, 'rgba(0,0,0,.3)', 1.2, '2 2'), -3) +
    lineaPar([[g.w(Y(214)) - 6, Y(216)], [g.w(Y(240)) - 3, Y(242)]], 'rgba(0,0,0,.09)', 2);
}

function punto(c, m, T, tela, o) {
  const Y = m.Y;
  const a = armar(c, m, T, tela, o, { def: 'normal', hem: 262, nd: 11, mg: { yf: 297, p: -1.5 } });
  const { g, mg, hl } = a;
  const bh = banda(g, g.yH - 10, g.yH, 3);
  const pu = (l) => { const p = mg.lado(Y(287)), q = mg.lado(Y(297)); return `M${X(l, p[1] - 1.2)} ${Y(287)} L${X(l, p[0] + 1.2)} ${Y(287)} L${X(l, q[0] + 1)} ${Y(297)} L${X(l, q[1] - 1)} ${Y(297)} Z`; };
  return a.svg + a.det + rib(c, bh) + rib(c, pu(1)) + rib(c, pu(-1)) + codos(m, hl.m) +
    ln(g.bordeCuello, 'rgba(0,0,0,.3)', 5) + ln(g.bordeCuello, 'rgba(255,255,255,.2)', 1.2) +
    ln(suave(P([[-g.w(g.yH - 10), g.yH - 10], [0, g.yH - 7], [g.w(g.yH - 10), g.yH - 10]])), 'rgba(0,0,0,.22)', 1) +
    lineaPar([[g.w(Y(214)) - 8, Y(212)], [g.w(Y(236)) - 5, Y(238)]], 'rgba(0,0,0,.09)', 2);
}

function sudadera(c, m, T, tela, o) {
  const Y = m.Y;
  const hood = !!o.capucha;
  const a = armar(c, m, T, tela, o, { def: 'oversize', hem: 266, nw: hood ? 6 : 4, nd: hood ? 10 : 9, mg: { yf: 298, p: -2 } });
  const { g, mg, hl } = a;
  const bh = banda(g, g.yH - 12, g.yH, 3);
  const pu = (l) => { const p = mg.lado(Y(286)), q = mg.lado(Y(298)); return `M${X(l, p[1] - 1.5)} ${Y(286)} L${X(l, p[0] + 1.5)} ${Y(286)} L${X(l, q[0] + 1.2)} ${Y(298)} L${X(l, q[1] - 1.2)} ${Y(298)} Z`; };
  let s = a.svg + a.det + rib(c, bh) + rib(c, pu(1)) + rib(c, pu(-1)) + codos(m, hl.m);
  const w = g.w(Y(242)), yb = Y(232);
  // bolsillo canguro
  s += ln(`M${110 - w + 8} ${yb} L${110 + w - 8} ${yb} L${110 + w - 3} ${g.yH - 14} L${110 - w + 3} ${g.yH - 14} Z`, 'rgba(0,0,0,.26)', 1.4) +
    ln(`M${110 - w + 10} ${yb + 3} L${110 + w - 10} ${yb + 3}`, 'rgba(255,255,255,.18)', 1) +
    ln(`M${110 - w + 8} ${yb} L${110 - w + 4} ${g.yH - 16} M${110 + w - 8} ${yb} L${110 + w - 4} ${g.yH - 16}`, 'rgba(0,0,0,.22)', 1.3, '2 2');
  if (hood) {
    const yN = g.yN, nw = g.nw;
    const Hd = suave([[110 + nw + 15, Y(148), 1], [110 + nw + 17, Y(139)], [110 + nw + 5, Y(132)], [110, Y(132)], [110 - nw - 5, Y(132)], [110 - nw - 17, Y(139)], [110 - nw - 15, Y(148), 1], [110 - nw - 6, Y(168)], [110, Y(180)], [110 + nw + 6, Y(168)]], true);
    s += ropa(c, [Hd], T, tela, { sombra: false, rim: 0.16 }) +
      fl(suave([[110 - nw + 1, Y(143), 1], [110, Y(139)], [110 + nw - 1, Y(143), 1], [110 + nw - 3, Y(152)], [110, Y(156)], [110 - nw + 3, Y(152)]], true), 'rgba(20,10,20,.5)') +
      ln(`M104 ${Y(166)} L103 ${Y(196)} M116 ${Y(166)} L117 ${Y(196)}`, '#F4EFEA', 2) + `<circle cx="103" cy="${Y(198)}" r="2.2" fill="#F4EFEA" stroke="rgba(0,0,0,.3)" stroke-width=".7"/><circle cx="117" cy="${Y(198)}" r="2.2" fill="#F4EFEA" stroke="rgba(0,0,0,.3)" stroke-width=".7"/>`;
  } else {
    s += ln(g.bordeCuello, 'rgba(0,0,0,.3)', 5) + ln(g.bordeCuello, 'rgba(255,255,255,.22)', 1.2);
  }
  return s;
}

function topTirantes(c, m, T, tela, o) {
  const Y = m.Y, hl = holDe(o, 'cenida');
  const sx = (m.cue + m.hom) / 2 - 1.5;
  const tira = (l) => pol([[X(l, sx - 2), Y(149)], [X(l, sx + 1.4), Y(149)], [X(l, sx + 2.4), Y(178)], [X(l, sx - 2.4), Y(178)]]);
  const g = torso(c, m, { modo: 'tirantes', hem: 238, hl, dip: 4 });
  const sb = [{ d: suave([[110 - g.w(Y(176)), Y(176)], [110, Y(180)], [110 + g.w(Y(176)), Y(176)]]), w: 4, op: 0.12 }, { d: g.bordeBajo, w: 8, op: 0.17 }];
  const tn = tension(m, { hol: hl.clave });
  const svg = ropa(c, [tira(1), tira(-1), g.d], T, tela, { sombras: sb });
  return svg + tirantezPecho(m, tn, g) + bajoPecho(m, g) +
    ln(suave([[110 - g.w(Y(176)), Y(177)], [110, Y(181)], [110 + g.w(Y(176)), Y(177)]]), 'rgba(0,0,0,.28)', 1.5) +
    desp(ln(g.bordeBajo, 'rgba(0,0,0,.26)', 1.2, '2 2'), -3) +
    lineaPar([[g.w(Y(214)) - 5, Y(214)], [g.w(Y(232)) - 3, Y(234)]], 'rgba(0,0,0,.1)', 1.8);
}

function cardigan(c, m, T, tela, o) {
  const Y = m.Y;
  const a = armar(c, m, T, tela, o, { def: 'normal', hl: { p: 4.5, c: 5, h: 5 }, hem: 274, nw: 4, nd: Y(200) - m.yn, pico: true, mg: { yf: 297, p: -1 }, hemDip: 4 });
  const { g, mg, hl } = a;
  const yN = g.yN;
  const bh = banda(g, g.yH - 9, g.yH, 3);
  const pu = (l) => { const p = mg.lado(Y(288)), q = mg.lado(Y(297)); return `M${X(l, p[1] - 1.2)} ${Y(288)} L${X(l, p[0] + 1.2)} ${Y(288)} L${X(l, q[0] + 1)} ${Y(297)} L${X(l, q[1] - 1)} ${Y(297)} Z`; };
  const plac = (l) => `M${X(l, 1)} ${Y(200)} L${X(l, 5)} ${Y(200)} L${X(l, 5)} ${g.yH + 2} L${X(l, 1)} ${g.yH + 2} Z`;
  return a.svg + a.det + rib(c, bh) + rib(c, pu(1)) + rib(c, pu(-1)) + codos(m, hl.m) +
    ln(suave([[110 - g.nw, yN], [110, Y(200), 1], [110 + g.nw, yN]]), 'rgba(0,0,0,.25)', 4.5) +
    rib(c, plac(1)) + rib(c, plac(-1)) + ln(`M110 ${Y(200)} L110 ${g.yH}`, 'rgba(0,0,0,.28)', 1.2) +
    botones(110, [0, 1, 2, 3].map((i) => Y(208) + i * ((g.yH - 10 - Y(208)) / 3)), 2.3, '#E9DFD2') +
    par((l) => ln(`M${X(l, g.w(Y(244)) - 14)} ${Y(246)} L${X(l, g.w(Y(244)) - 4)} ${Y(246)}`, 'rgba(0,0,0,.28)', 1.2)) +
    par((l) => ln(`M${X(l, g.w(Y(244)) - 14)} ${Y(246)} L${X(l, g.w(Y(244)) - 14)} ${Y(262)} L${X(l, g.w(Y(244)) - 4)} ${Y(262)} L${X(l, g.w(Y(244)) - 4)} ${Y(246)}`, 'rgba(0,0,0,.25)', 1.2));
}

// Cuerpo ceñido de una pieza: sube hasta el cuello y termina en la ingle con las piernas cortadas en alto
function body(c, m, T, tela, o) {
  const Y = m.Y;
  const a = armar(c, m, T, tela, o, {
    def: 'cenida', hem: 276, nd: 20, nw: 4.5, mg: { yf: 297, p: 0 }, hemDip: 0,
    hemMid: (hx, yH) => [[110 + hx * 0.62, yH + 10], [110 + hx * 0.25, yH + 16], [110, yH + 18], [110 - hx * 0.25, yH + 16], [110 - hx * 0.62, yH + 10]]
  });
  const { g, hl } = a;
  return a.svg + a.det + codos(m, hl.m) + ln(g.bordeCuello, 'rgba(0,0,0,.28)', 2.6) + ln(g.bordeCuello, 'rgba(255,255,255,.25)', 1.1) +
    lineaPar([[g.w(Y(212)) - 6, Y(214)], [g.w(Y(240)) - 3, Y(242)]], 'rgba(0,0,0,.1)', 1.8) +
    ln(`M110 ${Y(284)} L110 ${Y(294)}`, 'rgba(0,0,0,.2)', 1.2) + bt(110, Y(290), 1.4, '#CFC6CB');
}

function blazer(c, m, T, tela, o) {
  const Y = m.Y;
  const yV = Y(216);
  const a = armar(c, m, T, tela, o, {
    def: 'normal', hl: { p: 3.5, c: 4, h: 5 }, hem: 282, nw: 4, nd: yV - m.yn, pico: true, mg: { yf: 297, p: 0 }, hemDip: 4, flare: 1,
    antes: (g) => (c.plano ? fl(pol([[110 - g.nw, g.yN], [110, yV], [110 + g.nw, g.yN]]), 'rgba(20,10,20,.7)') : '')
  });
  const { g, mg, hl } = a;
  const yN = g.yN, nw = g.nw;
  const sol = (l) => pol([[X(l, nw - 0.5), yN - 1], [X(l, nw + 12), yN + 16], [X(l, nw + 4), yN + 21], [X(l, 7), yV - 7], [X(l, 2.5), yV + 1]]);
  const solapas = ropa(c, [sol(1), sol(-1)], T, tela, { sombra: false, rim: 0.12 });
  const w = g.w(Y(262));
  return a.svg + a.det + solapas + par((l) => ln(poli([[X(l, nw + 1), yN + 1], [X(l, 3), yV - 1]]), 'rgba(255,255,255,.3)', 1, '2 2')) +
    ln(`M${110 + 2.5} ${yV} L${110 + 2.5} ${g.yH}`, 'rgba(0,0,0,.3)', 1.4) + ln(`M110 ${yV + 1} L110 ${g.yH}`, 'rgba(255,255,255,.2)', 1) +
    bt(113, Y(226), 2.6, NEG) + bt(113, Y(248), 2.6, NEG) + codos(m, hl.m) +
    par((l) => fl(poli([[X(l, w - 11), Y(256)], [X(l, w - 29), Y(258)], [X(l, w - 29), Y(265)], [X(l, w - 11), Y(263)]]) + 'Z', 'rgba(0,0,0,.09)') + ln(poli([[X(l, w - 11), Y(256)], [X(l, w - 29), Y(258)], [X(l, w - 29), Y(265)], [X(l, w - 11), Y(263)]]) + 'Z', 'rgba(0,0,0,.32)', 1.2)) +
    par((l) => ln(`M${X(l, mg.lado(Y(282))[1] + 1)} ${Y(285)} L${X(l, mg.lado(Y(282))[0] - 1)} ${Y(286)}`, 'rgba(0,0,0,.25)', 1, '2 2') + bt(X(l, (mg.lado(Y(290))[0] + mg.lado(Y(290))[1]) / 2), Y(291), 1.7, NEG)) +
    desp(ln(g.bordeBajo, 'rgba(0,0,0,.25)', 1.2, '2 2'), -3);
}

// ---------- ABRIGOS (siempre cubren lo que llevas debajo) ----------
function abrigoLargo(c, m, T, tela, o) {
  const Y = m.Y, yV = Y(232);
  const a = armar(c, m, T, tela, o, {
    def: 'normal', cubre: 2.5, hl: { p: 5, c: 5.5, h: 7, m: 4.5, s: 1.5 }, hem: 412, nw: 5, nd: yV - m.yn, pico: true, flare: 8, flareP: 1.15,
    mg: { yf: 298, p: 1.5 }, hemDip: 5, antes: (g) => (c.plano ? fl(pol([[110 - g.nw, g.yN], [110, yV], [110 + g.nw, g.yN]]), 'rgba(20,10,20,.75)') : '')
  });
  const { g, mg, hl } = a;
  const yN = g.yN, nw = g.nw;
  const sol = (l) => pol([[X(l, nw - 0.5), yN - 1.5], [X(l, nw + 14), yN + 19], [X(l, nw + 6), yN + 26], [X(l, 10), yV - 10], [X(l, 3), yV + 2]]);
  const solapas = ropa(c, [sol(1), sol(-1)], T, tela, { sombra: false, rim: 0.12 });
  const yB = [Y(240), Y(268), Y(296)];
  return a.svg + a.det + solapas +
    ln(`M110 ${yV + 1} L110 ${g.yH + 2}`, 'rgba(0,0,0,.28)', 1.4) +
    par((l) => botones(X(l, 8), yB, 2.5, NEG)) + codos(m, hl.m) +
    par((l) => ln(poli([[X(l, g.w(Y(300)) - 19), Y(300)], [X(l, g.w(Y(300)) - 7), Y(302)]]), 'rgba(0,0,0,.3)', 1.6) + ln(poli([[X(l, g.w(Y(300)) - 19), Y(300)], [X(l, g.w(Y(300)) - 7), Y(302)]]), 'rgba(255,255,255,.18)', 1, '2 2')) +
    par((l) => ln(`M${X(l, mg.lado(Y(284))[1] + 1)} ${Y(286)} L${X(l, mg.lado(Y(284))[0] - 1)} ${Y(287)}`, 'rgba(0,0,0,.25)', 1, '2 2')) +
    par((l) => ln(`M${X(l, 18)} ${Y(330)} Q${X(l, 22)} ${Y(370)} ${X(l, g.w(Y(405)) - 6)} ${Y(408)}`, 'rgba(0,0,0,.1)', 2.4)) +
    ln(`M${110 - g.w(g.yH - 2)} ${g.yH - 4} Q110 ${g.yH + 1} ${110 + g.w(g.yH - 2)} ${g.yH - 4}`, 'rgba(0,0,0,.22)', 1.1, '2 2');
}

function cazadora(c, m, T, tela, o) {
  const Y = m.Y;
  const a = armar(c, m, T, tela, o, { def: 'normal', cubre: 2, hl: { p: 4, c: 4.5, h: 4.5, m: 3, s: 1 }, hem: 254, nw: 4, nd: 15, mg: { yf: 298, p: 0 }, hemDip: 3 });
  const { g, mg, hl } = a;
  const yN = g.yN, nw = g.nw;
  const flap = (l) => pol([[X(l, 3), yN + 14], [X(l, nw - 1), yN - 3.5], [X(l, nw + 11), yN + 7], [X(l, 8), yN + 17]]);
  const cuello = ropa(c, [flap(1), flap(-1)], T, tela, { sombra: false, rim: 0.12, sombras: [{ d: g.bordeCuello, w: 5, op: 0.18 }] });
  const bh = banda(g, g.yH - 11, g.yH, 3);
  const bolsillo = (l) => { const x0 = 7, x1 = 21, y0 = Y(194), y1 = Y(212); return pol([[X(l, x0), y0], [X(l, x1), y0], [X(l, x1), y1], [X(l, (x0 + x1) / 2), y1 + 3], [X(l, x0), y1]]); };
  return a.svg + a.det + cuello + fl(bh, 'rgba(0,0,0,.1)') +
    ln(`M${110 - g.w(g.yH - 11)} ${g.yH - 11} Q110 ${g.yH - 8} ${110 + g.w(g.yH - 11)} ${g.yH - 11}`, PESP, 1.1, '3 2') +
    ln(`M110 ${yN + 15} L110 ${g.yH + 2}`, 'rgba(0,0,0,.3)', 1.4) + ln(`M113 ${yN + 15} L113 ${g.yH - 10}`, PESP, 1.1, '3 2') +
    botones(110, [0, 1, 2, 3, 4].map((i) => yN + 24 + i * ((g.yH - 14 - yN - 24) / 4)), 2.4, '#C9A24A') +
    par((l) => fl(bolsillo(l), 'rgba(0,0,0,.08)') + ln(bolsillo(l), 'rgba(0,0,0,.3)', 1.1) + ln(poli([[X(l, 8), Y(199)], [X(l, 20), Y(199)]]), PESP, 1, '2 2') + bt(X(l, 14), Y(206), 1.5, '#C9A24A')) +
    par((l) => ln(`M${X(l, nw + 6)} ${Y(154)} Q${X(l, nw + 14)} ${Y(180)} ${X(l, 14)} ${Y(194)}`, PESP, 1, '3 2')) +
    par((l) => ln(`M${X(l, mg.lado(Y(280))[1] + 1)} ${Y(283)} L${X(l, mg.lado(Y(280))[0] - 1)} ${Y(284)}`, PESP, 1.1, '3 2') + bt(X(l, (mg.lado(Y(288))[0] + mg.lado(Y(288))[1]) / 2), Y(290), 1.5, '#C9A24A')) +
    codos(m, hl.m) + ln(`M${110 - g.w(g.yH - 14)} ${g.yH - 14} Q110 ${g.yH - 11} ${110 + g.w(g.yH - 14)} ${g.yH - 14}`, 'rgba(255,255,255,.18)', 1);
}

function biker(c, m, T, tela, o) {
  const Y = m.Y;
  const a = armar(c, m, T, tela, o, { def: 'cenida', cubre: 1.6, hl: { p: 3, c: 3, h: 3.4, m: 2.2, s: 0.6 }, hem: 246, nw: 6, nd: 22, mg: { yf: 298, p: -0.5 }, hemDip: 2 });
  const { g, mg, hl } = a;
  const yN = g.yN;
  const solI = pol([[110 - 5, yN - 0.5], [110 - 25, yN + 22], [110 - 20, Y(196)], [110 - 4, yN + 15]]);
  const solD = pol([[110 + 5, yN - 0.5], [110 + 27, yN + 20], [110 + 17, Y(206)], [110 + 3, yN + 18]]);
  const solapas = ropa(c, [solI, solD], T, tela, { sombra: false, rim: 0.14 });
  const wc = g.w(Y(226));
  const cinta = pol([[110 - wc, Y(228)], [110 + wc, Y(228)], [110 + wc, Y(235)], [110 - wc, Y(235)]]);
  return a.svg + a.det + solapas +
    ln(`M${110 - 1} ${yN + 12} L${110 + 14} ${g.yH + 1}`, 'rgba(0,0,0,.5)', 2.6) + ln(`M${110 - 1} ${yN + 12} L${110 + 14} ${g.yH + 1}`, '#CFCFD6', 1.2, '1.5 1.5') +
    fl(cinta, 'rgba(0,0,0,.18)') + ln(poli([[110 - wc, Y(228)], [110 + wc, Y(228)]]), 'rgba(0,0,0,.35)', 1) + ln(poli([[110 - wc, Y(235)], [110 + wc, Y(235)]]), 'rgba(0,0,0,.35)', 1) +
    `<rect x="${110 + 4}" y="${Y(227)}" width="9" height="9" rx="1.5" fill="none" stroke="#CFCFD6" stroke-width="1.8"/>` +
    par((l) => fl(pol([[X(l, m.hom - 14), Y(151)], [X(l, m.hom - 3), Y(155)], [X(l, m.hom - 3), Y(162)], [X(l, m.hom - 14), Y(158)]]), 'rgba(0,0,0,.2)') + bt(X(l, m.hom - 9), Y(156), 1.4, '#CFCFD6')) +
    par((l) => ln(poli([[X(l, g.w(Y(240)) - 13), Y(238)], [X(l, g.w(Y(240)) - 3), Y(246)]]), 'rgba(0,0,0,.45)', 2) + ln(poli([[X(l, g.w(Y(240)) - 13), Y(238)], [X(l, g.w(Y(240)) - 3), Y(246)]]), '#CFCFD6', 1, '1.5 1.5')) +
    par((l) => ln(`M${X(l, mg.lado(Y(284))[1] + 1)} ${Y(286)} L${X(l, mg.lado(Y(284))[0] - 1)} ${Y(286)}`, 'rgba(0,0,0,.45)', 2) + ln(`M${X(l, mg.lado(Y(284))[1] + 1)} ${Y(286)} L${X(l, mg.lado(Y(284))[0] - 1)} ${Y(286)}`, '#CFCFD6', 1, '1.5 1.5')) +
    codos(m, hl.m, 'rgba(0,0,0,.2)');
}

function trench(c, m, T, tela, o) {
  const Y = m.Y, yV = Y(228);
  const a = armar(c, m, T, tela, o, {
    def: 'normal', cubre: 2.4, hl: { p: 4.5, c: 3.2, h: 6, m: 3.5, s: 1.2 }, hem: 394, nw: 5, nd: yV - m.yn, pico: true, flare: 9, flareP: 1.1,
    mg: { yf: 298, p: 0.5 }, hemDip: 4, antes: (g) => (c.plano ? fl(pol([[110 - g.nw, g.yN], [110, yV], [110 + g.nw, g.yN]]), 'rgba(20,10,20,.7)') : '')
  });
  const { g, mg, hl } = a;
  const yN = g.yN, nw = g.nw;
  const sol = (l) => pol([[X(l, nw - 0.5), yN - 2], [X(l, nw + 13), yN + 17], [X(l, nw + 5), yN + 23], [X(l, 9), yV - 8], [X(l, 3), yV + 1]]);
  const solapas = ropa(c, [sol(1), sol(-1)], T, tela, { sombra: false, rim: 0.12 });
  const wc = g.w(Y(228)) + 0.8;
  const cinto = pol([[110 - wc, Y(224)], [110 + wc, Y(224)], [110 + wc, Y(231)], [110 - wc, Y(231)]]);
  const lazada = `M110 ${Y(227.5)} Q122 ${Y(222)} 124 ${Y(231)} Q118 ${Y(233)} 110 ${Y(227.5)} Z M110 ${Y(227.5)} Q104 ${Y(240)} 100 ${Y(256)} L106 ${Y(256)} Q109 ${Y(244)} 112 ${Y(230)} Z M110 ${Y(227.5)} Q118 ${Y(242)} 119 ${Y(258)} L113 ${Y(258)} Q113 ${Y(244)} 108 ${Y(230)} Z`;
  return a.svg + a.det + solapas +
    par((l) => botones(X(l, 8), [Y(240), Y(262), Y(284)].concat([Y(312), Y(340)]), 2.5, '#6B3E26')) +
    ropa(c, [cinto], T, tela, { sombra: false, rim: 0.1 }) + ln(poli([[110 - wc, Y(227.5)], [110 + wc, Y(227.5)]]), 'rgba(0,0,0,.14)', 1, '2 2') +
    fl(lazada, 'rgba(0,0,0,.08)') + ln(lazada, 'rgba(0,0,0,.35)', 1.1) +
    par((l) => fl(pol([[X(l, m.hom - 15), Y(151)], [X(l, m.hom - 3), Y(155)], [X(l, m.hom - 3), Y(162)], [X(l, m.hom - 15), Y(158)]]), 'rgba(0,0,0,.14)') + ln(pol([[X(l, m.hom - 15), Y(151)], [X(l, m.hom - 3), Y(155)], [X(l, m.hom - 3), Y(162)], [X(l, m.hom - 15), Y(158)]]), 'rgba(0,0,0,.3)', 1) + bt(X(l, m.hom - 9), Y(156.5), 1.3, '#6B3E26')) +
    fl(pol([[110 + 8, yN + 10], [110 + m.hom - 6, Y(166)], [110 + m.hom - 6, Y(176)], [110 + 8, yN + 20]]), 'rgba(0,0,0,.08)') + ln(poli([[110 + 8, yN + 20], [110 + m.hom - 6, Y(176)]]), 'rgba(0,0,0,.25)', 1, '2 2') +
    par((l) => ln(poli([[X(l, g.w(Y(300)) - 19), Y(302)], [X(l, g.w(Y(300)) - 7), Y(304)]]), 'rgba(0,0,0,.3)', 1.6)) +
    par((l) => ln(`M${X(l, mg.lado(Y(284))[1] + 1)} ${Y(286)} L${X(l, mg.lado(Y(284))[0] - 1)} ${Y(287)}`, 'rgba(0,0,0,.25)', 1, '2 2') + bt(X(l, (mg.lado(Y(290))[0] + mg.lado(Y(290))[1]) / 2), Y(292), 1.5, '#6B3E26')) +
    codos(m, hl.m) + par((l) => ln(`M${X(l, 16)} ${Y(262)} Q${X(l, 20)} ${Y(330)} ${X(l, g.w(Y(385)) - 6)} ${Y(388)}`, 'rgba(0,0,0,.1)', 2.4));
}

function plumifero(c, m, T, tela, o) {
  const Y = m.Y;
  const a = armar(c, m, T, tela, o, { def: 'oversize', cubre: 3, hl: { p: 11, c: 12, h: 12, m: 8.5, s: 3.5 }, hem: 294, nw: 1.5, nd: 6, mg: { yf: 298, p: -4.5 }, hemDip: 5, yn: -1 });
  const { g, mg, hl } = a;
  const yN = g.yN, nw = g.nw;
  const col = (l) => pol([[X(l, nw + 2), yN - 3], [X(l, nw + 4), yN + 8], [X(l, 3), yN + 12], [X(l, 3), yN - 4]]);
  const cuello = ropa(c, [col(1), col(-1)], T, tela, { sombra: false, rim: 0.15 });
  const pu = (l) => { const p = mg.lado(Y(288)), q = mg.lado(Y(298)); return `M${X(l, p[1] - 1)} ${Y(288)} L${X(l, p[0] + 1)} ${Y(288)} L${X(l, q[0] + 0.5)} ${Y(298)} L${X(l, q[1] - 0.5)} ${Y(298)} Z`; };
  return a.svg + a.det + cuello + rib(c, pu(1)) + rib(c, pu(-1)) +
    ln(`M110 ${yN + 11} L110 ${g.yH + 3}`, 'rgba(0,0,0,.3)', 1.6) + ln(`M112.5 ${yN + 11} L112.5 ${g.yH}`, 'rgba(255,255,255,.2)', 1) + bt(110, yN + 12, 2, '#BFBFC8') +
    par((l) => ln(poli([[X(l, g.w(Y(262)) - 18), Y(252)], [X(l, g.w(Y(262)) - 8), Y(268)]]), 'rgba(0,0,0,.35)', 1.4) + ln(poli([[X(l, g.w(Y(262)) - 17), Y(251)], [X(l, g.w(Y(262)) - 7), Y(267)]]), 'rgba(255,255,255,.2)', 1)) +
    par((l) => ln(`M${X(l, g.w(Y(250)) - 4)} ${Y(228)} Q${X(l, 4)} ${Y(232)} ${X(l, g.w(Y(250)) - 4)} ${Y(238)}`, 'rgba(0,0,0,.1)', 5)) +
    codos(m, hl.m, 'rgba(0,0,0,.18)') + ln(`M${110 - g.w(g.yH - 3)} ${g.yH - 5} Q110 ${g.yH + 1} ${110 + g.w(g.yH - 3)} ${g.yH - 5}`, 'rgba(0,0,0,.3)', 1.4);
}

export const ARRIBA = { camiseta, camisa, punto, blazer, sudadera, top: topTirantes, cardigan, polo, mangalarga, body };
export const ABRIGO = { abrigo: abrigoLargo, cazadora, biker, trench, plumifero };
export const TELA_ARRIBA = { camiseta: 'algodon', camisa: 'algodon', punto: 'canale', blazer: 'traje', sudadera: 'algodon', top: 'algodon', cardigan: 'lana', polo: 'algodon', mangalarga: 'canale', body: 'canale' };
export const TELA_ABRIGO = { abrigo: 'lana', cazadora: 'sarga', biker: 'cuero', trench: 'sarga', plumifero: 'plumas' };
