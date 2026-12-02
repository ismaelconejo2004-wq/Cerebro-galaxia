// Piezas comunes del dibujo: contorno, luz, texturas de tela, sombras de contacto y la capa de "ropa".
// Todo (cuerpo y ropa) usa el MISMO contorno y la MISMA luz (viene de la izquierda).
import { suave } from './geom.js';

export const CONT = 'rgba(54,22,44,.46)'; // contorno (se ve la mitad exterior de un trazo de 3 = 1,5 px)

export const ln = (d, col = 'rgba(0,0,0,.12)', w = 2, dash) =>
  `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
export const fl = (d, col, extra = '') => `<path d="${d}" fill="${col}"${extra}/>`;
export const bt = (x, y, r = 2.2, col = '#F4F0EC') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff" opacity=".85"/>`;
export const PESP = '#E0A04A'; // pespunte mostaza

export function nuevoCtx(id, plano) {
  return { id, defs: [], n: 0, plano, sil: [], bb: [999, 999, -999, -999], hc: 0 };
}

// Dibuja un camino suave por puntos y apunta sus límites (para recortar el dibujo plano).
export function forma(c, pts, cerrar = true) {
  for (const [x, y] of pts) {
    if (x < c.bb[0]) c.bb[0] = x;
    if (y < c.bb[1]) c.bb[1] = y;
    if (x > c.bb[2]) c.bb[2] = x;
    if (y > c.bb[3]) c.bb[3] = y;
  }
  return suave(pts, cerrar);
}

export function caja(c, x0, y0, x1, y1) {
  c.bb = [Math.min(c.bb[0], x0), Math.min(c.bb[1], y0), Math.max(c.bb[2], x1), Math.max(c.bb[3], y1)];
}

export function clip(c, ds) {
  const k = `${c.id}k${++c.n}`;
  c.defs.push(`<clipPath id="${k}">${ds.map((d) => `<path d="${d}"/>`).join('')}</clipPath>`);
  return k;
}

// Sombras de contacto: trazos que solo se ven sobre lo que ya hay dibujado debajo (piel o prenda inferior).
export function sombras(c, lista) {
  if (!c.sil.length || !lista.length) return '';
  const k = clip(c, c.sil);
  return `<g clip-path="url(#${k})">${lista.map(({ d, w = 7, op = 0.16, col = '#2B1838' }) =>
    `<path d="${d}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>`;
}

// Pinta una prenda (o parte del cuerpo) hecha de varias piezas: contorno exterior único,
// color/estampado, textura de tela, luz de la izquierda y sombra interior en los bordes.
export function ropa(c, partes, relleno, tela, o = {}) {
  let s = o.antes || '';
  if (c.plano && o.sombra !== false) s += `<g transform="translate(3 5)" opacity=".1" fill="#2B1838">${partes.map((d) => `<path d="${d}"/>`).join('')}</g>`;
  s += o.sombras ? sombras(c, o.sombras) : '';
  s += partes.map((d) => `<path d="${d}" fill="none" stroke="${CONT}" stroke-width="3" stroke-linejoin="round"/>`).join('');
  const rim = o.rim ?? 0.14;
  for (const d of partes) {
    s += `<path d="${d}" fill="${relleno}"/>`;
    if (tela) s += `<path d="${d}" fill="url(#${c.id}x${tela})"/>`;
    s += `<path d="${d}" fill="url(#${c.id}luz)"/>`;
    if (rim) {
      const k = clip(c, [d]);
      s += `<path d="${d}" fill="none" stroke="rgba(30,6,28,${rim})" stroke-width="7" clip-path="url(#${k})"/>`;
    }
  }
  c.sil.push(...partes);
  return s;
}

export function patron(id, color, pat, acc) {
  let extra = '';
  if (pat === 'rayas') extra = `<rect y="0" width="14" height="5" fill="${acc}"/>`;
  else if (pat === 'cuadros') extra = `<rect width="7" height="14" fill="${acc}" opacity=".5"/><rect width="14" height="7" fill="${acc}" opacity=".5"/>`;
  else if (pat === 'flores') extra = `<circle cx="4" cy="4" r="2.3" fill="${acc}"/><circle cx="11" cy="10" r="2.3" fill="${acc}"/><circle cx="4" cy="4" r=".9" fill="#F7C96B"/><circle cx="11" cy="10" r=".9" fill="#F7C96B"/>`;
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="14" height="14"><rect width="14" height="14" fill="${color}"/>${extra}</pattern>`;
}

export function defsComunes(id) {
  const g = (n, paradas, extra = 'x1="0" x2="1" y1="0" y2="0"') =>
    `<linearGradient id="${id}${n}" ${extra}>${paradas.map(([o, col, op]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${op}"/>`).join('')}</linearGradient>`;
  return (
    // luz: viene de la izquierda para todo el cuerpo y la ropa
    g('luz', [[0, '#fff', 0.2], [0.4, '#fff', 0.03], [0.58, '#000', 0.02], [1, '#000', 0.27]], 'gradientUnits="userSpaceOnUse" x1="42" x2="178" y1="0" y2="0"') +
    g('vp', [[0, '#fff', 0.24], [0.5, '#fff', 0], [1, '#000', 0.26]]) +
    g('xsaten', [[0, '#fff', 0], [0.22, '#fff', 0.4], [0.32, '#000', 0.07], [0.5, '#fff', 0], [0.72, '#fff', 0.3], [0.85, '#000', 0.08], [1, '#000', 0.12]], 'x1="0" x2="1" y1="0" y2="1"') +
    g('xcuero', [[0, '#fff', 0], [0.16, '#fff', 0.42], [0.24, '#000', 0.12], [0.5, '#fff', 0.03], [0.7, '#fff', 0.26], [0.8, '#000', 0.16], [1, '#000', 0.2]], 'x1="0" x2="1" y1="0" y2="1"') +
    `<pattern id="${id}xsarga" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><rect width="1.1" height="3" fill="#000" opacity=".11"/><rect x="1.6" width=".6" height="3" fill="#fff" opacity=".08"/></pattern>` +
    `<pattern id="${id}xcanale" patternUnits="userSpaceOnUse" width="4" height="4"><rect width="1.4" height="4" fill="#000" opacity=".16"/><rect x="2" width="1" height="4" fill="#fff" opacity=".12"/></pattern>` +
    `<pattern id="${id}xtraje" patternUnits="userSpaceOnUse" width="8" height="8"><rect width=".9" height="8" fill="#fff" opacity=".3"/><rect x=".9" width=".7" height="8" fill="#000" opacity=".08"/></pattern>` +
    `<pattern id="${id}xalgodon" patternUnits="userSpaceOnUse" width="5" height="5"><circle cx="1" cy="1" r=".5" fill="#000" opacity=".07"/><circle cx="3.5" cy="3.5" r=".5" fill="#fff" opacity=".1"/></pattern>` +
    `<pattern id="${id}xlana" patternUnits="userSpaceOnUse" width="6" height="6"><path d="M0 2 L1.5 5 L3 2 L4.5 5 L6 2" fill="none" stroke="#000" stroke-width=".9" opacity=".16"/><path d="M0 3.2 L1.5 6 L3 3.2 L4.5 6 L6 3.2" fill="none" stroke="#fff" stroke-width=".6" opacity=".16"/></pattern>` +
    `<pattern id="${id}xplumas" patternUnits="userSpaceOnUse" width="40" height="22"><path d="M0 1 Q20 -3 40 1" fill="none" stroke="#000" stroke-width="1.6" opacity=".3"/><ellipse cx="20" cy="8" rx="16" ry="3.4" fill="#fff" opacity=".2"/><path d="M0 21 Q20 17 40 21" fill="none" stroke="#000" stroke-width="3" opacity=".1"/></pattern>`
  );
}

// Sombras de tensión (pecho, cadera): líneas cortas diagonales que aparecen cuando la prenda va ajustada.
export const tension = (m, o) => Math.max(0, Math.min(1, m.tens * (1 - (o.hol === 'oversize' ? 1 : o.hol === 'normal' ? 0.45 : 0))));
