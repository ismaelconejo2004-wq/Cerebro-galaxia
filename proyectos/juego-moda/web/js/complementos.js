// Complementos: bolsos, gorras, pañuelo, cinturón y collar.
// Los de la cabeza (gorra, gorro) se dibujan en coordenadas de cabeza; el llamador los desplaza.
import { suave } from './geom.js';
import { ln, fl, CONT, ropa, caja } from './dibujo.js';

const tira = (d, col, w) => ln(d, CONT, w + 1.8) + ln(d, col, w) + ln(d, 'rgba(255,255,255,.22)', 1);
const ORO = '#C9A24A';

function bolsoCuerpo(c, T, col, bx, by, w, h) {
  caja(c, bx - w - 4, by - 4, bx + w + 4, by + h + 2);
  const d = suave([[bx - w, by, 1], [bx + w, by, 1], [bx + w + 3, by + h - 5], [bx + w, by + h], [bx - w, by + h], [bx - w - 3, by + h - 5]], true);
  const solapa = `M${bx - w} ${by} L${bx + w} ${by} L${bx + w + 1} ${by + h * 0.38} Q${bx} ${by + h * 0.55} ${bx - w - 1} ${by + h * 0.38} Z`;
  return ropa(c, [d], T, 'cuero', { sombra: false, rim: 0.12 }) + fl(solapa, 'rgba(0,0,0,.14)') + ln(solapa, 'rgba(0,0,0,.3)', 1.2) +
    ln(`M${bx - w + 2} ${by + h - 3} L${bx + w - 2} ${by + h - 3}`, 'rgba(255,255,255,.25)', 1, '2 2') + `<rect x="${bx - 3.5}" y="${by + h * 0.38}" width="7" height="6" rx="1.4" fill="${ORO}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/>`;
}

function bolso(c, m, T, col) {
  if (c.plano) {
    const bx = 110, by = 226;
    caja(c, bx - 24, by - 36, bx + 24, by + 30);
    return tira(`M${bx - 10} ${by} Q${bx - 6} ${by - 34} ${bx} ${by - 34} Q${bx + 6} ${by - 34} ${bx + 10} ${by}`, col, 3) + bolsoCuerpo(c, T, col, bx, by, 18, 28);
  }
  const bx = 110 + m.cad + 8, by = m.Y(244), sx = 110 + m.hom - 6;
  return tira(`M${bx - 9} ${by + 1} Q${bx - 12} ${m.Y(190)} ${sx} ${m.Y(151)}`, col, 2.8) + tira(`M${bx + 9} ${by + 1} Q${bx + 6} ${m.Y(190)} ${sx + 3} ${m.Y(151)}`, col, 2.8) +
    bolsoCuerpo(c, T, col, bx, by, 16, 27);
}

function bandolera(c, m, T, col) {
  if (c.plano) {
    const bx = 110, by = 232;
    caja(c, bx - 44, by - 70, bx + 40, by + 24);
    return tira(`M${bx - 40} ${by - 66} Q${bx - 30} ${by - 20} ${bx - 12} ${by + 1} M${bx + 36} ${by - 66} Q${bx + 28} ${by - 20} ${bx + 12} ${by + 1}`, col, 3) + bolsoCuerpo(c, T, col, bx, by, 14, 18);
  }
  const bx = 110 + m.cad + 5, by = m.Y(264);
  return tira(`M${110 - m.hom + 9} ${m.Y(151)} Q${110 + 2} ${m.Y(200)} ${bx - 6} ${by + 1}`, col, 3) +
    bolsoCuerpo(c, T, col, bx, by, 13, 17);
}

function cinturon(c, m, T, col, acento) {
  const hw = c.plano ? 62 : m.cin + (c.ext ? c.ext.c : 0) + 1.4;
  const y1 = c.plano ? 200 : m.Y(221.5), y2 = y1 + 7.5, dip = c.plano ? 0 : 2.2;
  caja(c, 110 - hw - 2, y1 - 2, 110 + hw + 2, y2 + 4);
  const d = suave([[110 - hw, y1, 1], [110, y1 + dip], [110 + hw, y1, 1], [110 + hw, y2, 1], [110, y2 + dip], [110 - hw, y2, 1]], true);
  const hebilla = `<rect x="${c.plano ? 100 : 104}" y="${y1 + dip / 2 - 1.5}" width="11" height="${y2 - y1 + 3}" rx="2" fill="none" stroke="${ORO}" stroke-width="2.2"/>` + ln(`M${c.plano ? 105.5 : 109.5} ${y1 + dip / 2 + 2} L${c.plano ? 118 : 120} ${y1 + dip / 2 + 4}`, ORO, 1.6);
  return ropa(c, [d], T, 'cuero', { sombra: !!c.plano, rim: 0.1 }) + ln(`M${110 - hw + 2} ${y1 + 1.6} L${110 + hw - 2} ${y1 + 1.6}`, 'rgba(255,255,255,.2)', 1) +
    [1, 2, 3].map((k) => `<circle cx="${110 + 17 + k * 6}" cy="${y1 + dip / 2 + 3.8}" r="1" fill="rgba(0,0,0,.35)"/>`).join('') + hebilla;
}

function collar(c, m, T, col, acento) {
  const metal = col || ORO;
  if (c.plano) {
    caja(c, 70, 90, 150, 190);
    const d = suave([[110, 96], [136, 112], [138, 144], [124, 172], [110, 180], [96, 172], [82, 144], [84, 112]], true);
    return ln(d, 'rgba(0,0,0,.25)', 3) + ln(d, metal, 1.8) + ln(d, 'rgba(255,255,255,.5)', 0.8, '1 3') + `<circle cx="110" cy="186" r="5" fill="${acento || '#E58FA8'}" stroke="rgba(0,0,0,.4)" stroke-width="1"/><circle cx="108.5" cy="184.5" r="1.6" fill="#fff" opacity=".8"/><rect x="108" y="178" width="4" height="4" fill="${metal}"/>`;
  }
  const y = (v) => m.Y(v), cue = m.cue;
  const d = suave([[110 - cue - 3, y(143)], [110 - cue * 0.55, y(160)], [110, y(170)], [110 + cue * 0.55, y(160)], [110 + cue + 3, y(143)]], false);
  return ln(d, 'rgba(0,0,0,.25)', 2.8) + ln(d, metal, 1.6) + ln(d, 'rgba(255,255,255,.55)', 0.8, '1 3') +
    `<circle cx="110" cy="${y(173)}" r="3.6" fill="${acento || '#E58FA8'}" stroke="rgba(0,0,0,.4)" stroke-width=".9"/><circle cx="108.9" cy="${y(172)}" r="1.1" fill="#fff" opacity=".85"/><rect x="108.6" y="${y(168.2)}" width="2.8" height="3" fill="${metal}"/>`;
}

function panuelo(c, m, T) {
  if (c.plano) { const k = 2.6; const y0 = m.Y(150); const g = panueloDibujo(c, m, T); caja(c, 110 - 40 * k * 0.5 - 8, y0 - 22 * k * 0.5, 110 + 40 * k * 0.5 + 8, y0 + 38 * k * 0.5 + 26); return `<g transform="translate(110 ${y0}) scale(${k}) translate(-110 ${-y0})">${g}</g>`; }
  return panueloDibujo(c, m, T);
}
function panueloDibujo(c, m, T) {
  const y = (v) => m.Y(v), nw = m.cue + 4;
  const d = suave([[110 - nw, y(137), 1], [110 + nw, y(137), 1], [110 + nw + 7, y(150)], [110, y(180), 1], [110 - nw - 7, y(150)]], true);
  const nudo = `M${110 + nw - 1} ${y(139)} Q${110 + nw + 14} ${y(132)} ${110 + nw + 14} ${y(146)} Q${110 + nw + 6} ${y(150)} ${110 + nw - 1} ${y(139)} Z`;
  const cola = `M${110 + nw + 3} ${y(145)} Q${110 + nw + 10} ${y(158)} ${110 + nw + 3} ${y(170)} L${110 + nw - 2} ${y(166)} Q${110 + nw + 1} ${y(155)} ${110 + nw - 2} ${y(146)} Z`;
  return ropa(c, [d], T, 'saten', { sombras: [{ d: suave([[110 - nw - 7, y(150)], [110, y(180)], [110 + nw + 7, y(150)]]), w: 7, op: 0.18 }], sombra: !!c.plano }) +
    ropa(c, [cola, nudo], T, 'saten', { sombra: false, rim: 0.1 }) + ln(`M${110 - nw} ${y(139)} Q110 ${y(146)} ${110 + nw} ${y(139)}`, 'rgba(0,0,0,.25)', 1.4) +
    ln(`M${110 - nw - 3} ${y(152)} Q${110 - 4} ${y(168)} ${110 - 1} ${y(176)}`, 'rgba(255,255,255,.22)', 2);
}

function gorra(c, m, T) {
  caja(c, 56, 12, 164, 76);
  const dome = 'M64 52 Q60 14 110 12 Q160 14 156 52 Q110 42 64 52 Z';
  const visera = 'M60 52 Q110 66 160 52 Q166 66 110 72 Q54 66 60 52 Z';
  return ropa(c, [dome], T, 'algodon', { sombra: !!c.plano, rim: 0.12 }) + ropa(c, [visera], '#2A2230', null, { sombra: false, rim: 0.1 }) + fl(visera, 'rgba(255,255,255,.08)') +
    ln('M110 14 Q96 34 90 48 M110 14 Q124 34 130 48', 'rgba(0,0,0,.28)', 1.2) + `<circle cx="110" cy="13" r="3" fill="rgba(0,0,0,.35)"/>` +
    ln('M64 50 Q110 40 156 50', 'rgba(0,0,0,.2)', 1.3, '2 2') + ln('M80 20 Q110 12 138 20', 'rgba(255,255,255,.3)', 3);
}

function gorro(c, m, T) {
  caja(c, 54, 0, 166, 72);
  const dome = 'M62 52 Q56 14 110 12 Q164 14 158 52 Z';
  const banda = 'M60 38 Q110 48 160 38 L158 56 Q110 66 62 56 Z';
  const pompon = Array.from({ length: 9 }, (_, i) => `<circle cx="${110 + 6.5 * Math.cos((i * 2 * Math.PI) / 9)}" cy="${10 + 6.5 * Math.sin((i * 2 * Math.PI) / 9)}" r="4.6" fill="${T}" stroke="${CONT}" stroke-width="1"/>`).join('');
  return ropa(c, [dome], T, 'lana', { sombra: !!c.plano, rim: 0.14 }) + ropa(c, [banda], T, 'canale', { sombra: false, rim: 0.14 }) + fl(banda, 'rgba(0,0,0,.08)') +
    pompon + `<circle cx="110" cy="10" r="6" fill="${T}"/><circle cx="110" cy="10" r="6" fill="url(#${c.id}xlana)"/>` + ln('M80 24 Q110 16 140 24', 'rgba(255,255,255,.28)', 3);
}

export const COMP = { bolso, bandolera, cinturon, collar, panuelo, gorra, gorro };
export const COMP_CABEZA = new Set(['gorra', 'gorro']);
