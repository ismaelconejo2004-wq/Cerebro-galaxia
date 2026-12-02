// Zapatos: puestos en los pies del personaje (siguen el ancho del tobillo) y de perfil para el dibujo plano.
import { suave } from './geom.js';
import { ln, fl, ropa, caja } from './dibujo.js';

const pol = (pts) => 'M' + pts.map(([x, y]) => `${x} ${y}`).join('L') + 'Z';

// ---------- puestos ----------
function pie(c, m, estilo, col, l) {
  const cx = 110 + l * (m.cxK + 1), sw = 11.5 + (m.tob - 5.4) * 0.6, yp = m.yp, yA = m.Y(470), tb = m.tob;
  const S = (pts, cerrar = true) => suave(pts.map(([dx, y, e]) => [cx + l * dx, y, e]), cerrar);
  const Xs = (dx) => cx + l * dx;
  const sombra = (d, w = 6, op = 0.2) => [{ d, w, op }];
  const sueloD = (a, b, alto, colr) => fl(pol([[Xs(-a), yp - alto], [Xs(a), yp - alto], [Xs(b), yp], [Xs(-b), yp]]), colr);
  caja(c, cx - 30, yp - 90, cx + 30, yp + (estilo === 'tacones' ? 7 : 2));
  let s = '';

  if (estilo === 'botas' || estilo === 'botines' || estilo === 'altas') {
    const yT = estilo === 'botas' ? m.Y(404) : m.Y(446);
    const hwT = estilo === 'botas' ? m.pierna(yT)[1] + 2 : tb + 3.2;
    const hwM = estilo === 'botas' ? (hwT + tb + 3) / 2 : tb + 3;
    const sol = estilo === 'altas' ? '#F2EEEA' : 'rgba(0,0,0,.7)';
    const up = S([[-hwT, yT, 1], [hwT, yT, 1], [hwM, (yT + yA) / 2], [tb + 3, yA], [sw + 1.5, yp - 11], [sw + 2.5, yp - 5, 1], [-sw - 2.5, yp - 5, 1], [-sw - 1.5, yp - 11], [-tb - 3, yA], [-hwM, (yT + yA) / 2]]);
    const suela = pol([[Xs(-sw - 3.4), yp - 5], [Xs(sw + 3.4), yp - 5], [Xs(sw + 3), yp], [Xs(-sw - 3), yp]]);
    s += ropa(c, [up, suela], col, estilo === 'altas' ? 'algodon' : 'cuero', { sombra: false, sombras: sombra(S([[-hwT, yT, 1], [hwT, yT, 1]], false), 7, 0.22) });
    s += fl(suela, sol) + ln(`M${Xs(-sw - 3)} ${yp - 2.5} L${Xs(sw + 3)} ${yp - 2.5}`, 'rgba(0,0,0,.16)', 1);
    s += ln(`M${Xs(-hwT)} ${yT + 3} L${Xs(hwT)} ${yT + 3}`, 'rgba(0,0,0,.25)', 2);
    if (estilo === 'altas') {
      for (let k = 0; k < 4; k++) s += ln(`M${Xs(-3.5)} ${yT + 9 + k * 7} L${Xs(3.5)} ${yT + 7 + k * 7}`, '#F4F0EC', 1.6);
      s += `<circle cx="${Xs(-hwM + 2)}" cy="${yA - 2}" r="3" fill="#fff" stroke="rgba(0,0,0,.25)" stroke-width=".8"/>` + ln(`M${Xs(-sw)} ${yp - 10} Q${Xs(0)} ${yp - 14} ${Xs(sw)} ${yp - 10}`, 'rgba(0,0,0,.2)', 1.2);
    } else {
      s += ln(`M${Xs(0)} ${yT + 8} L${Xs(0)} ${yA - 4}`, 'rgba(255,255,255,.28)', 1.2, '2 2') + ln(`M${Xs(sw - 4)} ${yp - 10} Q${Xs(sw - 1)} ${yp - 8} ${Xs(sw)} ${yp - 6}`, 'rgba(255,255,255,.3)', 2);
      if (estilo === 'botines') s += ln(`M${Xs(-tb - 2.5)} ${yT + 10} L${Xs(-tb - 2.5)} ${yT + 18} M${Xs(tb + 2.5)} ${yT + 10} L${Xs(tb + 2.5)} ${yT + 18}`, 'rgba(0,0,0,.2)', 1.6);
    }
    return s;
  }
  if (estilo === 'bailarinas' || estilo === 'mocasines') {
    const alto = estilo === 'mocasines' ? 12 : 9.5;
    const up = S([[-sw - 1, yp - 5], [-sw * 0.5, yp - alto], [sw * 0.5, yp - alto], [sw + 1, yp - 5], [sw * 0.6, yp - 0.8], [-sw * 0.6, yp - 0.8]]);
    s += ropa(c, [up], col, 'cuero', { sombra: false });
    s += `<ellipse cx="${cx}" cy="${yp - alto + 3}" rx="${sw * 0.55}" ry="2.8" fill="rgba(0,0,0,.3)"/>`;
    if (estilo === 'bailarinas') {
      s += fl(`M${cx} ${yp - 4.5} l-5 -3 l0 6 z M${cx} ${yp - 4.5} l5 -3 l0 6 z`, '#D8C3A5') + `<circle cx="${cx}" cy="${yp - 4.5}" r="1.5" fill="#C2AA88"/>`;
    } else {
      s += ln(`M${Xs(-sw * 0.6)} ${yp - 7} Q${cx} ${yp - 4} ${Xs(sw * 0.6)} ${yp - 7}`, 'rgba(255,255,255,.3)', 1.4, '2 2') + fl(pol([[Xs(-5), yp - 9], [Xs(5), yp - 9], [Xs(5), yp - 6.5], [Xs(-5), yp - 6.5]]), 'rgba(0,0,0,.28)') + `<circle cx="${cx}" cy="${yp - 7.7}" r="1.2" fill="#C9A24A"/>`;
    }
    return s;
  }
  if (estilo === 'tacones') {
    // Zapato de salón visto en 3/4: punta afilada delante, empeine al aire y el talón con el tacón
    // de aguja asomando por detrás hacia fuera (si no, de frente el tacón queda oculto tras el pie).
    const talon = S([[sw * 0.82, yp - 16.5, 1], [sw * 1.1, yp - 15], [sw * 1.08, yp - 10.5, 1], [sw * 0.86, yp - 10]]);
    const aguja = pol([[Xs(sw * 0.94), yp - 11], [Xs(sw * 1.12), yp - 11.5], [Xs(sw * 1.1), yp + 1.2], [Xs(sw * 1.03), yp + 1.2]]);
    const tapa = pol([[Xs(sw * 1.01), yp - 0.2], [Xs(sw * 1.12), yp - 0.2], [Xs(sw * 1.12), yp + 1.4], [Xs(sw * 1.01), yp + 1.4]]);
    // escote bajo (se ve el empeine) y punta afilada y alargada que baja por delante del suelo
    const up = S([[-sw * 0.9, yp - 13.5, 1], [-sw * 0.35, yp - 7.5], [sw * 0.35, yp - 7.5], [sw * 0.9, yp - 13.5, 1], [sw * 0.96, yp - 5.5], [sw * 0.4, yp + 1.5], [0, yp + 5.5, 1], [-sw * 0.4, yp + 1.5], [-sw * 0.96, yp - 5.5]]);
    s += `<ellipse cx="${cx}" cy="${yp + 4.5}" rx="${sw * 0.5}" ry="1.4" fill="rgba(40,10,30,.2)"/>` + `<ellipse cx="${Xs(sw * 1.07)}" cy="${yp + 1.5}" rx="2" ry="0.8" fill="rgba(40,10,30,.28)"/>`;
    s += ropa(c, [talon, aguja], col, null, { sombra: false, rim: 0.1 }) + fl(talon, 'rgba(0,0,0,.22)') + fl(aguja, 'rgba(0,0,0,.14)') + fl(tapa, 'rgba(0,0,0,.75)');
    s += ropa(c, [up], col, 'cuero', { sombra: false });
    // forro interior visible en el escote y brillo de charol en la punta
    s += fl(`M${Xs(-sw * 0.62)} ${yp - 10.8} Q${cx} ${yp - 5.4} ${Xs(sw * 0.62)} ${yp - 10.8} Q${cx} ${yp - 7.8} ${Xs(-sw * 0.62)} ${yp - 10.8} Z`, 'rgba(0,0,0,.32)');
    s += ln(`M${Xs(-sw * 0.5)} ${yp - 5} Q${Xs(-sw * 0.2)} ${yp - 1} ${Xs(sw * 0.02)} ${yp + 0.6}`, 'rgba(255,255,255,.6)', 1.5) + ln(`M${Xs(sw * 1.06)} ${yp - 12} L${Xs(sw * 1.08)} ${yp - 1}`, 'rgba(255,255,255,.28)', 0.8);
    return s;
  }
  if (estilo === 'sandalias') {
    const suela = pol([[Xs(-sw - 1), yp - 4], [Xs(sw + 1), yp - 4], [Xs(sw + 0.5), yp], [Xs(-sw - 0.5), yp]]);
    const tira = (d) => ln(d, 'rgba(54,22,44,.5)', 4.6) + ln(d, col, 3);
    s += ropa(c, [suela], col, null, { sombra: false, rim: 0.08 }) + fl(suela, 'rgba(0,0,0,.18)');
    s += tira(`M${Xs(-sw * 0.7)} ${yp - 6} Q${cx} ${yp - 10} ${Xs(sw * 0.7)} ${yp - 6}`) + tira(`M${cx} ${yp - 8.5} L${cx} ${yA + 5}`) + tira(`M${Xs(-tb - 1.6)} ${yA + 3} Q${cx} ${yA + 7} ${Xs(tb + 1.6)} ${yA + 3}`);
    s += ln(`M${Xs(-sw * 0.5)} ${yp - 8} Q${cx} ${yp - 10.5} ${Xs(sw * 0.4)} ${yp - 8}`, 'rgba(255,255,255,.4)', 1);
    return s;
  }
  // zapatillas
  const up = S([[-tb - 2.8, yA + 1, 1], [tb + 2.8, yA + 1, 1], [sw + 1, yp - 10], [sw + 1.5, yp - 5, 1], [-sw - 1.5, yp - 5, 1], [-sw - 1, yp - 10]]);
  const suela = pol([[Xs(-sw - 3), yp - 5], [Xs(sw + 3), yp - 5], [Xs(sw + 3), yp - 1.5], [Xs(sw + 1.5), yp], [Xs(-sw - 1.5), yp], [Xs(-sw - 3), yp - 1.5]]);
  s += ropa(c, [up, suela], col, 'algodon', { sombra: false, sombras: sombra(S([[-tb - 2.8, yA + 1, 1], [tb + 2.8, yA + 1, 1]], false), 6, 0.2) });
  s += fl(suela, '#F2EEEA') + fl(suela, 'url(#' + c.id + 'luz)') + ln(`M${Xs(-sw - 3)} ${yp - 2.4} L${Xs(sw + 3)} ${yp - 2.4}`, 'rgba(0,0,0,.14)', 1);
  s += [0, 1, 2].map((k) => ln(`M${Xs(-4.5)} ${yp - 15 + k * 3.4} L${Xs(4.5)} ${yp - 17 + k * 3.4}`, '#F4F0EC', 1.5)).join('') +
    ln(`M${Xs(-sw)} ${yp - 8.5} Q${cx} ${yp - 12} ${Xs(sw)} ${yp - 8.5}`, 'rgba(0,0,0,.18)', 1.2) + ln(`M${Xs(-sw + 2)} ${yp - 9} Q${Xs(-sw + 3)} ${yp - 11} ${Xs(-sw + 7)} ${yp - 12}`, 'rgba(255,255,255,.4)', 1.5);
  return s;
}

export function zapatosMuneca(c, m, estilo, col) {
  return pie(c, m, estilo, col, 1) + pie(c, m, estilo, col, -1);
}

// ---------- de perfil (dibujo plano de tienda), en una caja de 100 x 60 ----------
export function zapatoPerfil(c, estilo, col) {
  const v = (d) => `<path d="${d}" fill="url(#${c.id}vp)"/>`;
  const rel = (d, fill, st = 'rgba(54,22,44,.46)') => `<path d="${d}" fill="${fill}" stroke="${st}" stroke-width="1.5" stroke-linejoin="round"/>`;
  if (estilo === 'botas') {
    const U = 'M16 2 L50 2 L52 28 Q70 32 88 40 Q99 43 99 50 L99 54 L14 54 L14 44 Q18 40 18 34 Z';
    return rel(U, col) + v(U) + fl('M16 2 L50 2 L50 9 L16 9 Z', 'rgba(0,0,0,.12)') + rel('M12 48 L34 48 L32 60 L12 60 Z', col) + fl('M12 48 L34 48 L32 60 L12 60 Z', 'rgba(0,0,0,.35)') +
      fl('M14 54 L99 54 L99 58 L14 58 Z', 'rgba(0,0,0,.65)') + ln('M46 10 L48 44', 'rgba(255,255,255,.4)', 1.5, '2 2') + ln('M24 14 Q22 30 26 40', 'rgba(255,255,255,.22)', 3) + ln('M54 32 Q76 38 94 46', 'rgba(255,255,255,.2)', 2);
  }
  if (estilo === 'botines') {
    const U = 'M16 14 L48 14 L50 30 Q70 32 88 40 Q99 43 99 50 L99 54 L14 54 L14 44 Q18 40 18 34 Z';
    return rel(U, col) + v(U) + fl('M16 14 L48 14 L48 20 L16 20 Z', 'rgba(0,0,0,.12)') + rel('M12 48 L32 48 L30 60 L12 60 Z', col) + fl('M12 48 L32 48 L30 60 L12 60 Z', 'rgba(0,0,0,.35)') +
      fl('M14 54 L99 54 L99 58 L14 58 Z', 'rgba(0,0,0,.65)') + ln('M20 22 L20 40 M44 22 L44 34', 'rgba(0,0,0,.22)', 2) + ln('M54 34 Q76 38 94 46', 'rgba(255,255,255,.22)', 2);
  }
  if (estilo === 'altas') {
    const SU = 'M12 46 Q10 56 18 56 L92 56 Q101 56 99 47 L97 44 L14 44 Z';
    const U = 'M16 4 L46 4 L50 26 Q56 24 66 28 Q76 30 88 34 Q98 38 97 46 L14 46 Q16 38 14 30 Z';
    return rel(SU, '#F2EEEA') + rel(U, col) + v(U) + fl('M16 4 L46 4 L46 12 L16 12 Z', 'rgba(0,0,0,.12)') + ln('M44 12 L52 17 M45 19 L53 24 M47 26 L56 30 M42 8 L50 12', '#F4F0EC', 2) +
      `<circle cx="22" cy="32" r="6" fill="#fff" stroke="rgba(0,0,0,.25)"/>` + fl('M80 34 Q96 38 97 46 L74 46 Q76 38 80 34 Z', 'rgba(255,255,255,.22)') + ln('M10 50 L98 50', 'rgba(0,0,0,.15)', 1.2);
  }
  if (estilo === 'bailarinas') {
    const U = 'M6 50 Q4 40 14 40 L38 39 Q52 39 66 42 Q94 44 97 50 Q98 55 91 55 L10 55 Q4 55 6 50 Z';
    return rel(U, col) + v(U) + fl('M14 40 Q26 35 38 39 Q26 45 14 40 Z', 'rgba(0,0,0,.5)') + fl('M85 47 l8 -5 l0 10 z M85 47 l-8 -5 l0 10 z', '#D8C3A5') + `<circle cx="85" cy="47" r="2" fill="#C2AA88"/>` + ln('M8 52 L92 52', 'rgba(0,0,0,.18)', 1.2) + ln('M30 46 Q55 42 80 47', 'rgba(255,255,255,.25)', 2);
  }
  if (estilo === 'mocasines') {
    const U = 'M6 48 Q4 34 14 32 L36 32 Q50 34 60 36 Q92 40 97 49 Q98 55 91 55 L10 55 Q4 55 6 48 Z';
    return rel(U, col) + v(U) + fl('M14 32 Q26 28 38 32 Q26 38 14 32 Z', 'rgba(0,0,0,.5)') + fl('M44 36 L62 38 L62 44 L44 42 Z', 'rgba(0,0,0,.22)') + `<circle cx="53" cy="40" r="1.6" fill="#C9A24A"/>` +
      ln('M64 38 Q82 40 92 47', 'rgba(255,255,255,.3)', 1.4, '2 2') + fl('M4 52 L98 52 L98 57 L4 57 Z', 'rgba(0,0,0,.55)') + ln('M10 44 Q12 36 20 34', 'rgba(255,255,255,.25)', 2);
  }
  if (estilo === 'tacones') {
    const U = 'M8 14 Q6 26 9 37 Q34 47 62 53 Q88 56 97 56 Q99 50 90 46 Q72 38 60 34 Q48 29 38 24 Q26 18 20 15 Q12 12 8 14 Z';
    return rel('M7 33 L16 35 L10.6 58 L8.6 58 Z', col) + fl('M7 33 L16 35 L10.6 58 L8.6 58 Z', 'rgba(0,0,0,.3)') + fl('M8.2 56 L11 56 L10.6 59 L8.4 59 Z', 'rgba(0,0,0,.75)') + rel(U, col) + v(U) + fl('M8 14 Q20 15 38 24 Q26 28 12 24 Z', 'rgba(0,0,0,.45)') + ln('M26 38 Q50 48 88 52', 'rgba(255,255,255,.35)', 1.6) + ln('M12 18 Q10 28 12 34', 'rgba(255,255,255,.25)', 2);
  }
  if (estilo === 'sandalias') {
    const S = 'M3 50 L97 50 Q101 50 100 55 L5 56 Q2 56 3 50 Z';
    const tira = (d) => `<path d="${d}" fill="none" stroke="rgba(54,22,44,.46)" stroke-width="7.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="5.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1.4" stroke-linecap="round"/>`;
    return tira('M18 50 Q14 30 32 28 L46 34') + rel(S, col) + fl(S, 'rgba(0,0,0,.12)') + tira('M46 50 Q58 40 70 46') + tira('M70 50 Q78 36 92 50');
  }
  const SU = 'M3 42 Q2 54 12 54 L90 54 Q101 54 99 44 L97 40 L5 40 Z';
  const U = 'M7 41 Q4 26 12 21 L28 19 Q34 6 46 6 L52 14 Q70 18 86 29 Q98 33 97 41 Z';
  return rel(SU, '#F2EEEA') + ln('M5 46 L97 46', 'rgba(0,0,0,.15)', 1.2) + rel(U, col) + v(U) + fl('M80 28 Q96 33 97 41 L74 41 Q76 33 80 28 Z', 'rgba(255,255,255,.22)') +
    fl('M28 19 Q34 6 46 6 L52 14 Q40 12 34 24 Z', 'rgba(0,0,0,.14)') + fl('M7 41 Q4 26 12 21 L16 22 Q12 30 14 41 Z', 'rgba(0,0,0,.14)') +
    ln('M44 15 L52 25 M52 13 L60 22 M60 16 L68 25 M37 20 L45 28', '#F4F0EC', 2) + ln('M18 29 Q40 20 70 31', 'rgba(255,255,255,.28)', 3);
}
