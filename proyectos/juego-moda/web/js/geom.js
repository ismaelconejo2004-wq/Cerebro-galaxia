// Geometría y color: curvas suaves por puntos, interpolación y mezcla de colores.

export const f1 = (n) => Math.round(n * 10) / 10;

// Curva suave (Bézier tipo Catmull-Rom) que pasa por todos los puntos [x, y, esquina?].
// Un punto con esquina = 1 no se suaviza (sirve para dobladillos, cuellos en pico...).
export function suave(pts, cerrar = false) {
  const n = pts.length;
  const g = (i) => (cerrar ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const tan = (i) => {
    const p = pts[i];
    if (p[2]) return [0, 0];
    const a = g(i - 1), b = g(i + 1);
    return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6];
  };
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  const m = cerrar ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    const ta = tan(i), tb = tan((i + 1) % n);
    d += `C${f1(a[0] + ta[0])} ${f1(a[1] + ta[1])} ${f1(b[0] - tb[0])} ${f1(b[1] - tb[1])} ${f1(b[0])} ${f1(b[1])}`;
  }
  return d + (cerrar ? 'Z' : '');
}

// Refleja puntos respecto al eje vertical x = 110 (y los devuelve en orden inverso para poder encadenarlos).
export const espejar = (pts) => pts.map(([x, y, e]) => [220 - x, y, e]).reverse();
// Puntos dados como desplazamiento desde el centro (dx) -> absolutos del lado derecho.
export const der = (pts) => pts.map(([dx, y, e]) => [110 + dx, y, e]);

// Tabla [[y, a, b, ...], ...] ordenada por y; devuelve [a, b, ...] interpolados en y.
export function interp(t, y) {
  if (y <= t[0][0]) return t[0].slice(1);
  for (let i = 1; i < t.length; i++) {
    if (y <= t[i][0]) {
      const a = t[i - 1], b = t[i], u = (y - a[0]) / (b[0] - a[0]);
      return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u);
    }
  }
  return t[t.length - 1].slice(1);
}

// ---------- color ----------
const aRgb = (h) => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export function mezcla(a, b, t) {
  const A = aRgb(a), B = aRgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
export const luz = (h) => { const [r, g, b] = aRgb(h); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };
