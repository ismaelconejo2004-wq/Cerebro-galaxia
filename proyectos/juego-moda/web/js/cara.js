// La cabeza: cara, peinados y detalles (pecas, lunar, gafas...). Se dibuja en coordenadas "de cabeza"
// (centro en 110,80) y se desplaza según la altura del personaje.
import { suave, mezcla } from './geom.js';
import { ln, fl, CONT } from './dibujo.js';

const CABEZA = [[110, 27], [141, 35], [155, 62], [155, 90], [142, 115], [122, 131], [110, 134], [98, 131], [78, 115], [65, 90], [65, 62], [79, 35]];
const esp = (pts) => pts.map(([x, y, e]) => [220 - x, y, e]);
const sua = (pts, cerrar = true) => suave(pts, cerrar);

function pieza(id, d, col, o = {}) {
  return `<path d="${d}" fill="none" stroke="${CONT}" stroke-width="3" stroke-linejoin="round"/><path d="${d}" fill="${col}"/>` +
    (o.luz === false ? '' : `<path d="${d}" fill="url(#${id}luz)"/>`);
}

// ---------- peinados: devuelven { atras, delante } ----------
function peinado(id, P) {
  const h = P.pelo;
  const masa = (d) => pieza(id, d, h);
  const brillo = (d) => ln(d, 'rgba(255,255,255,.3)', 3.5);
  const sombra = (d) => ln(d, 'rgba(0,0,0,.18)', 2.5);
  const flequillo = P.flequillo;
  // cara descubierta con raya al lado (original) o flequillo
  const gorro = flequillo
    ? 'M58 80 Q60 22 110 18 Q160 22 162 80 Q152 66 140 58 Q126 68 110 60 Q94 68 80 58 Q68 66 58 80 Z'
    : 'M62 72 Q68 24 110 22 Q152 24 160 76 Q142 46 114 44 Q122 54 118 62 Q100 48 82 54 Q72 60 62 72 Z';
  const gorroLiso = flequillo
    ? gorro
    : 'M60 78 Q62 24 110 22 Q158 24 160 78 Q148 50 110 46 Q72 50 60 78 Z';
  const reflejos = brillo('M84 32 Q110 22 136 32') + (flequillo ? '' : sombra('M96 36 Q80 44 70 66'));
  let atras = '', delante = '';

  switch (P.peinado) {
    case 'largo-ondulado': {
      const lado = [[52, 78], [46, 110], [55, 140], [45, 170], [55, 200], [44, 228], [62, 248]];
      atras = masa(sua([[110, 16], [150, 24], ...esp(lado), [138, 238], [120, 250], [100, 238], [84, 250], ...lado.slice().reverse(), [70, 24]]));
      const locL = 'M58 70 Q44 110 56 140 Q44 170 56 196 Q48 214 60 232 Q76 206 72 176 Q68 140 74 110 Q72 90 70 80 Z';
      delante = masa(gorro) + masa(locL) + masa(espDe(locL)) + reflejos + ln('M64 100 Q56 140 62 190 M156 100 Q164 140 158 190', 'rgba(255,255,255,.2)', 3);
      break;
    }
    case 'rizos': {
      const nube = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => {
        const a = a0 + ((a1 - a0) * i) / n;
        const rr = r + 5 * Math.sin(a * 9);
        return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
      });
      atras = masa(sua(nube(110, 68, 58, 0, Math.PI * 2, 40).slice(0, -1)));
      const arco = nube(110, 68, 58, Math.PI * 1.06, Math.PI * 1.94, 18);
      const linea = [[150, 76], [140, 56], [122, 48], [110, 52], [96, 48], [80, 56], [70, 76]];
      delante = masa(sua([...arco, ...linea], true)) + brillo('M76 40 Q110 18 144 40') +
        ln('M82 44 q4 -6 9 -1 M100 36 q5 -6 10 -1 M122 38 q5 -6 10 0 M138 48 q5 -5 9 0', 'rgba(0,0,0,.2)', 2);
      break;
    }
    case 'bob': {
      atras = masa('M54 70 Q50 18 110 16 Q170 18 166 70 L171 142 Q110 160 49 142 Z');
      const loc = 'M58 72 Q48 112 56 146 Q74 152 88 140 Q72 112 72 80 Z';
      delante = masa(gorro) + masa(loc) + masa(espDe(loc)) + reflejos + ln('M62 104 Q56 126 62 142 M158 104 Q164 126 158 142', 'rgba(255,255,255,.22)', 3);
      break;
    }
    case 'pixie': {
      const pix = 'M58 84 Q54 26 110 20 Q166 26 162 84 Q156 64 140 52 Q128 62 112 50 Q92 66 80 52 Q64 64 58 84 Z';
      const patilla = 'M58 84 Q56 104 62 114 L72 102 Q66 94 66 84 Z';
      delante = masa(flequillo ? gorro : pix) + masa(patilla) + masa(espDe(patilla)) + masa('M92 28 Q86 8 108 14 Q100 20 104 28 Z') +
        brillo('M84 32 Q110 22 136 32');
      break;
    }
    case 'coleta': {
      atras = masa('M98 36 Q94 6 128 6 Q168 10 178 58 Q186 108 160 146 Q168 100 150 68 Q142 44 124 36 Z') + sombra('M150 24 Q172 50 168 100');
      delante = masa(gorroLiso) + `<ellipse cx="112" cy="26" rx="7" ry="4.5" fill="${mezcla(h, '#000000', 0.45)}" stroke="${CONT}" stroke-width="1"/>` + reflejos;
      break;
    }
    case 'mono': {
      atras = '';
      delante = pieza(id, 'M110 2 a17 17 0 1 1 -0.1 0 Z', h) + ln('M98 12 Q110 4 122 12 M96 20 Q110 12 124 20', 'rgba(0,0,0,.2)', 2) +
        masa(gorroLiso) + `<path d="M96 30 Q110 36 124 30" fill="none" stroke="${mezcla(h, '#000000', 0.45)}" stroke-width="4" stroke-linecap="round"/>` + reflejos;
      break;
    }
    case 'trenzas': {
      const trenza = (x0) => {
        let s = '';
        for (let i = 0; i < 8; i++) {
          const y = 92 + i * 17, x = x0 + (x0 < 110 ? -1 : 1) * i * 0.8;
          const a = i % 2 ? -9 : 9;
          s += pieza(id, `M${x} ${y - 9} q${a} 8 0 17 q${-a} -8 0 -17 z`, h);
        }
        return s + `<ellipse cx="${x0 + (x0 < 110 ? -6 : 6)}" cy="228" rx="5" ry="3" fill="${mezcla(h, '#000000', 0.45)}"/>`;
      };
      atras = masa('M62 70 Q60 30 110 24 Q160 30 158 70 L156 110 Q110 120 64 110 Z');
      delante = trenza(68) + trenza(152) + masa(gorroLiso) + ln('M110 24 L110 48', 'rgba(0,0,0,.25)', 2) + reflejos;
      break;
    }
    default: { // largo-liso
      atras = masa('M52 78 Q46 20 110 16 Q174 20 168 78 L178 236 Q150 252 120 244 L100 244 Q70 252 42 236 Z');
      const loc = 'M58 70 Q48 150 60 226 Q72 204 72 150 Q72 104 70 80 Z';
      delante = masa(gorro) + masa(loc) + masa(espDe(loc)) + reflejos +
        ln('M68 96 Q60 150 64 208 M152 96 Q160 150 156 208', 'rgba(255,255,255,.2)', 3.5) + ln('M66 100 Q56 150 60 214 M154 100 Q164 150 160 214', 'rgba(0,0,0,.16)', 2.5);
    }
  }
  return { atras, delante };
}
// refleja un camino con órdenes M C Q L Z (coordenadas absolutas "x y") respecto a x = 110
function espDe(d) {
  return d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${+(220 - x).toFixed(1)} ${y}`);
}

// ---------- ojos ----------
function ojos(id, P) {
  const f = P.forma;
  const escl = f === 'redondos' ? 'M81 87 a11 13 0 1 0 22 0 a11 13 0 1 0 -22 0 Z'
    : f === 'rasgados' ? 'M75 83 Q93 68 109 90 Q91 105 75 83 Z'
      : 'M78 87 Q92 66 106 87 Q92 109 78 87 Z';
  const iris = f === 'rasgados' ? [93, 88] : [92, 88];
  const rIris = f === 'rasgados' ? 8 : f === 'redondos' ? 8.8 : 8.4;
  const lado = (k) => `<clipPath id="${id}oj${k}"><path d="${escl}"/></clipPath>` +
    `<path d="${escl}" fill="#FFFFFF"/><g clip-path="url(#${id}oj${k})"><circle cx="${iris[0]}" cy="${iris[1]}" r="${rIris}" fill="${P.ojos}"/>` +
    `<circle cx="${iris[0]}" cy="${iris[1]}" r="${rIris}" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="1.4"/>` +
    `<circle cx="${iris[0]}" cy="${iris[1] + 1}" r="4" fill="#1E1420"/><path d="M78 70 H108 V80 H78Z" fill="rgba(0,0,0,.14)"/></g>`;
  const arriba = f === 'redondos' ? 'M80 82 Q92 70 104 80 M81 78 L76 74 M84 74 L80 69'
    : f === 'rasgados' ? 'M75 83 Q93 68 109 90 M75 83 L69 77 M79 78 L73 71'
      : 'M78 87 Q92 68 106 87 M79 84 L74 79 M82 78 L78 72';
  const lashes = `<path d="${arriba}" stroke="#1E1420" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const izq = lado('a') + lashes;
  const der = `<g transform="translate(220 0) scale(-1 1)">${lado('b')}${lashes}</g>`;
  const brillo = `<circle cx="${iris[0] - 2.5}" cy="${iris[1] - 3.5}" r="2.6" fill="#fff"/><circle cx="${220 - iris[0] - 2.5}" cy="${iris[1] - 3.5}" r="2.6" fill="#fff"/>` +
    `<circle cx="${iris[0] + 3}" cy="${iris[1] + 3.5}" r="1.2" fill="#fff" opacity=".7"/><circle cx="${220 - iris[0] + 3}" cy="${iris[1] + 3.5}" r="1.2" fill="#fff" opacity=".7"/>`;
  return izq + der + brillo;
}

function gafas(tipo) {
  if (tipo === 'redondas') {
    return `<g fill="rgba(255,255,255,.13)" stroke="#2A1B22" stroke-width="2.4"><circle cx="92" cy="88" r="15.5"/><circle cx="128" cy="88" r="15.5"/></g>` +
      ln('M107 86 Q110 82 113 86 M76.5 84 L65 80 M143.5 84 L155 80', '#2A1B22', 2.4) + ln('M82 78 Q88 74 94 76 M118 76 Q124 74 130 78', 'rgba(255,255,255,.7)', 1.6);
  }
  if (tipo === 'pasta') {
    return `<g fill="rgba(255,255,255,.13)" stroke="#33202A" stroke-width="4.2" stroke-linejoin="round"><rect x="76" y="74" width="33" height="26" rx="9"/><rect x="111" y="74" width="33" height="26" rx="9"/></g>` +
      ln('M109 84 Q110 82 111 84 M76 82 L65 80 M144 82 L155 80', '#33202A', 4) + ln('M82 78 Q90 76 98 77 M118 77 Q126 76 134 78', 'rgba(255,255,255,.7)', 1.6);
  }
  return '';
}

// Devuelve { atras, cara, delante } en coordenadas de cabeza; el llamador lo desplaza con translate.
export function cabeza(id, P) {
  const piel = P.piel;
  const cab = sua(CABEZA);
  const orejaI = 'M66 84 C56 84 56 98 68 102 Z';
  const orejas = pieza(id, orejaI, piel.b) + pieza(id, espDe(orejaI), piel.b);
  let cara = orejas + pieza(id, cab, piel.b);
  cara += `<clipPath id="${id}hd"><path d="${cab}"/></clipPath><g clip-path="url(#${id}hd)">${fl('M60 108 Q110 140 160 108 L160 140 L60 140 Z', piel.s, ' opacity=".22"')}</g>`; // sombra bajo la mejilla
  cara += `<path d="M66 56 Q64 80 70 100" stroke="${piel.l}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/>`; // luz de la izquierda
  cara += `<path d="M80 66 Q92 59 104 64" stroke="${P.ceja}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M116 64 Q128 59 140 66" stroke="${P.ceja}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  cara += ojos(id, P);
  cara += `<path d="M110 96 Q114 104 108 107" stroke="${piel.s}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  if (P.colorete) cara += `<ellipse cx="84" cy="104" rx="8" ry="4.5" fill="${piel.ro}" opacity=".55"/><ellipse cx="136" cy="104" rx="8" ry="4.5" fill="${piel.ro}" opacity=".55"/>`;
  if (P.pecas) cara += [[98, 101], [103, 97], [107, 102], [122, 101], [117, 97], [113, 102], [93, 105], [127, 105], [88, 100], [132, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="${mezcla(piel.s, '#2A0E06', 0.25)}" opacity=".75"/>`).join('');
  if (P.lunar) cara += `<circle cx="127" cy="110" r="1.7" fill="#3A2018"/>`;
  cara += `<path d="M99 114 Q105 110 110 113 Q115 110 121 114 Q110 125 99 114 Z" fill="${P.labios}"/><path d="M103 114 Q110 118 117 114" stroke="rgba(255,255,255,.35)" stroke-width="1.2" fill="none"/>`;
  const { atras, delante } = peinado(id, P);
  return { atras, cara, delante: delante + gafas(P.gafas) };
}
