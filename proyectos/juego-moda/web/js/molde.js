// Moldes paramétricos: dibujan el contorno de una prenda a partir de los puntos del cuerpo + una holgura.
// Sirven para camisetas, abrigos, faldas, vestidos (torso), mangas y pantalones.
import { suave, der, espejar, interp } from './geom.js';
import { ln, forma } from './dibujo.js';
import { piernaPts } from './cuerpo.js';

// Holguras en píxeles: p = pecho, c = cintura, h = cadera, m = manga, s = hombro caído
export const HOL = {
  cenida: { p: 1.1, c: 0.9, h: 1.3, m: 0.8, s: 0 },
  normal: { p: 3, c: 3.6, h: 3.6, m: 2.2, s: 0.5 },
  oversize: { p: 8, c: 9.5, h: 9.5, m: 5.5, s: 3.5 }
};
export const holDe = (o, def) => ({ ...(HOL[o.hol] || HOL[def] || HOL.normal), clave: HOL[o.hol] ? o.hol : def });
const escalar = (h, k) => ({ p: h.p * k, c: h.c * k, h: h.h * k, m: h.m * k, s: h.s * k, clave: h.clave });

// Una prenda que va encima de otra nunca queda más justa que lo de debajo.
export function sobreLoPuesto(c, h, extra = 2) {
  const e = c.ext || { p: 0, c: 0, h: 0, m: 0, s: 0 };
  return { p: Math.max(h.p, e.p + extra), c: Math.max(h.c, e.c + extra), h: Math.max(h.h, e.h + extra), m: Math.max(h.m, e.m + extra * 0.8), s: Math.max(h.s, e.s), clave: h.clave };
}
function registrar(c, h) {
  const e = (c.ext = c.ext || { p: 0, c: 0, h: 0, m: 0, s: 0 });
  for (const k of ['p', 'c', 'h', 'm', 's']) e[k] = Math.max(e[k], h[k]);
}

// ---------- ayudas de líneas (dx = desplazamiento desde el eje, puede ser negativo) ----------
export const P = (pts) => pts.map(([dx, y, e]) => [110 + dx, y, e]);
export const linea = (pts, col, w, dash) => ln(suave(P(pts)), col, w, dash);
export const lineaPar = (pts, col, w, dash) => linea(pts, col, w, dash) + linea(pts.map(([dx, y, e]) => [-dx, y, e]), col, w, dash);
export const par = (f) => f(1) + f(-1); // f(lado) con lado = 1 | -1
export const X = (lado, dx) => 110 + lado * dx;

// ---------- torso (camisetas, abrigos, vestidos y faldas) ----------
// cfg: modo ('cuello' | 'tirantes' | 'cintura'), hem (y base), hl, flare, flareP, nw, nd, pico, sh, y0, dip, hemMid(pwHem)
export function torso(c, m, cfg) {
  const Y = m.Y, hl = cfg.hl, yH = Y(cfg.hem), sh = cfg.sh ?? hl.s;
  const flare = cfg.flare || 0, fp = cfg.flareP || 1.2;
  const modo = cfg.modo || 'cuello';
  registrar(c, hl);
  const ex = (y) => {
    let e;
    if (y <= m.ya) e = hl.p;
    else if (y <= m.yci) e = hl.p + ((hl.c - hl.p) * (y - m.ya)) / (m.yci - m.ya);
    else if (y <= m.yca) e = hl.c + ((hl.h - hl.c) * (y - m.yci)) / (m.yca - m.yci);
    else e = hl.h;
    if (y > m.yca && flare) e += flare * Math.pow((y - m.yca) / Math.max(1, yH - m.yca), fp);
    return e;
  };
  const pw = (y) => m.anchoF(y) + ex(y);
  const nw = m.cue + (cfg.nw ?? 3.5), yN = m.yn + (cfg.yn ?? 0.5);
  const y0 = cfg.y0 !== undefined ? Y(cfg.y0) : modo === 'tirantes' ? Y(176) : m.ya;
  const ys = m.tor.map((n) => n[0]).filter((y) => y > (modo === 'cintura' ? y0 + 0.5 : m.ya - 0.01) && y < yH - 2 && y <= Y(278) + 0.01);
  if (yH > Y(278) + 3) {
    const pasos = Math.max(1, Math.ceil((cfg.hem - 278) / 45));
    for (let k = 1; k < pasos; k++) ys.push(Y(278 + ((cfg.hem - 278) * k) / pasos));
  }
  const Rd = []; // [dx, y, esquina]
  let centro;
  if (modo === 'cuello') {
    Rd.push([nw, yN, 1], [nw + (m.hom + sh - nw) * 0.5, Y(145.5)], [m.hom - 2 + sh, Y(153)], [m.hom - 3 + sh * 0.7, Y(168)]);
    centro = [0, yN + (cfg.nd ?? 12), cfg.pico ? 1 : 0];
    if (cfg.ancho) Rd[0][0] = cfg.ancho;
  } else if (modo === 'tirantes') {
    Rd.push([m.pec - 0.5 + hl.p, y0, 1]);
    centro = [0, y0 + (cfg.dip ?? 3), 0];
  } else {
    Rd.push([pw(y0), y0, 1]);
    centro = [0, y0 + (cfg.dip ?? 2.5), 0];
  }
  for (const y of ys) Rd.push([pw(y), y]);
  const hemX = pw(yH);
  Rd.push([hemX, yH, 1]);
  const R = der(Rd);
  const mid = cfg.hemMid ? cfg.hemMid(hemX, yH) : [[110, yH + (cfg.hemDip ?? 3)]];
  const full = [...R, ...mid, ...espejar(R), [110 + centro[0], centro[1], centro[2]]];
  const d = forma(c, full, true);
  if (modo === 'cuello' && (cfg.nd ?? 12) <= 20 && !cfg.pico) c.cuello = { nw, yN, nd: cfg.nd ?? 12 };
  const tabla = Rd.map(([dx, y]) => [y, dx]);
  const g = {
    d, yH, yN, nw, ex, pw, R, hemX, y0,
    w: (y) => interp(tabla, y)[0],
    bordeBajo: suave([[110 - hemX, yH, 1], ...mid, [110 + hemX, yH, 1]].sort((a, b) => a[0] - b[0])),
    bordeCuello: suave([[110 - nw, yN], [110 + centro[0], centro[1], centro[2]], [110 + nw, yN]]),
    bordeCintura: suave([[110 - pw(y0), y0], [110, y0 + (cfg.dip ?? 2.5)], [110 + pw(y0), y0]])
  };
  return g;
}

// ---------- mangas ----------
// cfg: yf (y base del puño), e (holgura), p (apertura del puño), sh (hombro caído)
export function manga(c, m, cfg, g) {
  const Y = m.Y, { e, p = 0 } = cfg, sh = cfg.sh ?? 0, yf = Y(cfg.yf);
  const [cx0, hw0] = m.brazo(Y(154));
  const yA = Y(190);
  const ys = m.brazoN.map((n) => n[0]).filter((y) => y >= Y(192) - 0.01 && y < yf - 2);
  const [cxf, hwf] = m.brazo(yf);
  const lado = (y) => { const [cx, hw] = m.brazo(y); return [cx + hw + e + (y > Y(236) ? p * 0.3 : 0), cx - hw - e]; };
  const [cxa, hwa] = m.brazo(yA);
  const xAx = Math.max(cxa - hwa - e, g.w(yA) - 1.2);
  const pts = [
    [m.hom - 4.5 + sh, Y(150.6)], [cx0 + hw0 * 0.55 + e * 0.6 + sh * 0.5, Y(150.4) - e * 0.3], [cx0 + hw0 + e + sh * 0.6, Y(157)],
    ...ys.map((y) => [lado(y)[0], y]),
    [cxf + hwf + e + p, yf, 1], [cxf - hwf - e - p, yf, 1],
    ...ys.slice().reverse().map((y) => [lado(y)[1], y]),
    [xAx, yA], [m.hom - 3 + sh * 0.7, Y(168)]
  ];
  const D = der(pts);
  const i = D.length;
  return {
    dR: forma(c, D, true),
    dL: forma(c, espejar(D), true),
    puno: suave([[110 + cxf - hwf - e - p, yf], [110 + cxf + hwf + e + p, yf]]),
    punoI: suave([[110 - cxf + hwf + e + p, yf], [110 - cxf - hwf - e - p, yf]]),
    sobaco: suave([[110 + xAx, yA], [110 + m.hom - 3 + sh * 0.7, Y(168)], [110 + m.hom - 4.5 + sh, Y(150.6)]]),
    sobacoI: suave([[110 - xAx, yA], [110 - (m.hom - 3 + sh * 0.7), Y(168)], [110 - (m.hom - 4.5 + sh), Y(150.6)]]),
    lado, yf, n: i
  };
}

// Dobleces en el codo (dos arcos en la cara interior del brazo) para mangas largas.
export function codos(m, e, col = 'rgba(0,0,0,.15)') {
  const [cx, hw] = m.brazo(m.Y(236));
  return par((l) => ln(`M${X(l, cx - hw - e + 0.5)} ${m.Y(240)} Q${X(l, cx - hw * 0.1)} ${m.Y(244)} ${X(l, cx + hw * 0.7)} ${m.Y(238)} M${X(l, cx - hw - e + 1)} ${m.Y(248)} Q${X(l, cx)} ${m.Y(252)} ${X(l, cx + hw * 0.6)} ${m.Y(247)}`, col, 1.5));
}

// Líneas de tirantez en el pecho (según constitución y lo ajustada que vaya la prenda).
export function tirantezPecho(m, tn, g) {
  if (tn < 0.3) return '';
  const a = 0.07 + tn * 0.12;
  return par((l) => ln(`M${X(l, m.pec * 0.95)} ${m.Y(186)} Q${X(l, m.pec * 0.6)} ${m.Y(190)} ${X(l, m.pec * 0.28)} ${m.Y(193)} M${X(l, m.pec * 0.95)} ${m.Y(195)} Q${X(l, m.pec * 0.65)} ${m.Y(196)} ${X(l, m.pec * 0.4)} ${m.Y(199)}`, `rgba(0,0,0,${a.toFixed(2)})`, 1.4));
}

// Línea de sombra bajo el pecho (volumen según constitución)
export function bajoPecho(m, g) {
  const b = Math.min(1, (m.pec - 22) / 12);
  return par((l) => ln(`M${X(l, 2)} ${m.Y(204)} Q${X(l, m.pec * 0.55)} ${m.Y(213)} ${X(l, m.pec * 0.9)} ${m.Y(202)}`, `rgba(0,0,0,${(0.05 + b * 0.09).toFixed(2)})`, 2.4));
}

// ---------- pantalones y shorts ----------
// cfg: y0 (cintura, y base), yf (bajo, y base), hl {c,h}, t/k/b = holgura muslo/rodilla/bajo (exterior), dentro = fracción hacia dentro
export function pantalon(c, m, cfg) {
  const Y = m.Y, hl = cfg.hl, y0 = Y(cfg.y0), yf = Y(cfg.yf);
  registrar(c, { p: 0, c: hl.c, h: hl.h, m: 0, s: 0 });
  const ex = (y) => {
    if (y <= m.yci) return hl.c;
    if (y <= m.yca) return hl.c + ((hl.h - hl.c) * (y - m.yci)) / (m.yca - m.yci);
    return hl.h;
  };
  const yMus = Y(300), yRod = Y(390);
  const leg = (y) => {
    const t = cfg.t ?? hl.h, k = cfg.k ?? t, b = cfg.b ?? k;
    let e;
    if (y <= yMus) e = hl.h + ((t - hl.h) * Math.max(0, y - Y(262))) / (yMus - Y(262));
    else if (y <= yRod) e = t + ((k - t) * (y - yMus)) / (yRod - yMus);
    else e = k + ((b - k) * (y - yRod)) / Math.max(1, Y(470) - yRod);
    const f = cfg.dentro ?? 0.6;
    return [e, e * f];
  };
  const tops = m.tor.map((n) => n[0]).filter((y) => y > y0 + 0.5 && y <= Y(258) + 0.01);
  const pw = (y) => m.anchoF(y) + ex(y);
  const { fuera, dentro } = piernaPts(m, leg, Y(262), yf);
  const R = [[110 + pw(y0), y0, 1], ...tops.map((y) => [110 + pw(y), y]), ...fuera];
  const crotchY = Y(296) - (cfg.tiro ?? 0);
  const hemOut = fuera[fuera.length - 1], hemIn = dentro[0];
  const curva = [(hemOut[0] + hemIn[0]) / 2, yf + (cfg.curva ?? 1.4)];
  const lad = [[110 + pw(y0), y0, 1], ...tops.map((y) => [110 + pw(y), y]), ...fuera, curva, ...dentro.filter((p, i) => i === 0 || p[1] >= Y(300) - 0.5)];
  const pts = [...lad, [110, crotchY, 1], ...espejar(lad), [110, y0 + 2.5]];
  const d = forma(c, pts, true);
  return {
    d, y0, yf, pw, leg, crotchY,
    // línea central de cada pierna a una altura (para pliegues, costuras...)
    cx: (y) => m.pierna(y)[0] + (leg(y)[0] - leg(y)[1]) / 2,
    bordeCintura: suave([[110 - pw(y0), y0], [110, y0 + 2.5], [110 + pw(y0), y0]]),
    bajoD: suave([[hemIn[0], yf, 1], [hemOut[0], yf, 1]].sort((a, b) => a[0] - b[0])),
    bajoI: suave([[220 - hemIn[0], yf, 1], [220 - hemOut[0], yf, 1]].sort((a, b) => a[0] - b[0])),
    hemOut: hemOut[0] - 110, hemIn: hemIn[0] - 110
  };
}
