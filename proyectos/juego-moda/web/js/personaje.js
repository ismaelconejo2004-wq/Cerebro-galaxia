// Opciones de personalización del personaje y su traducción a colores y formas del dibujo.
import { mezcla, luz } from './geom.js';

export const PIELES = [
  { n: 'Muy clara', c: '#FBE6D8' }, { n: 'Clara', c: '#F6D6BF' }, { n: 'Crema', c: '#F1C7A8' }, { n: 'Beige', c: '#E8B28C' },
  { n: 'Dorada', c: '#DDA27A' }, { n: 'Canela', c: '#C98A5E' }, { n: 'Morena', c: '#B07448' }, { n: 'Bronceada', c: '#8D5A38' },
  { n: 'Oscura', c: '#6B4128' }, { n: 'Muy oscura', c: '#4A2C1C' }
];
export const OJOS_COLORES = [
  { n: 'Marrón oscuro', c: '#5A3A22' }, { n: 'Marrón claro', c: '#8A5A3C' }, { n: 'Avellana', c: '#9A7A3A' }, { n: 'Verde', c: '#3E7C5A' },
  { n: 'Azul', c: '#4F86C6' }, { n: 'Gris', c: '#8E9AA6' }, { n: 'Violeta', c: '#8E6BB8' }, { n: 'Negro', c: '#241820' }
];
export const OJOS_FORMAS = [['almendrados', 'Almendrados'], ['redondos', 'Redondos'], ['rasgados', 'Rasgados']];
export const PELOS = [
  { n: 'Rubio platino', c: '#EFE0A8' }, { n: 'Rubio', c: '#D6B25E' }, { n: 'Rubio oscuro', c: '#A9803F' }, { n: 'Castaño claro', c: '#8A5A3C' },
  { n: 'Castaño', c: '#5A3220' }, { n: 'Castaño oscuro', c: '#3A2218' }, { n: 'Negro', c: '#1E1420' }, { n: 'Pelirrojo', c: '#B5471F' },
  { n: 'Rosa', c: '#E8719F', fantasia: true }, { n: 'Azul', c: '#4B7BD1', fantasia: true }
];
export const PEINADOS = [
  ['largo-liso', 'Largo liso'], ['largo-ondulado', 'Largo ondulado'], ['rizos', 'Rizos afro'], ['bob', 'Melena bob'],
  ['pixie', 'Corto pixie'], ['coleta', 'Coleta alta'], ['mono', 'Moño'], ['trenzas', 'Trenzas']
];
export const CONSTITUCIONES = [['delgada', 'Delgada'], ['media', 'Media'], ['curvy', 'Curvy'], ['grande', 'Grande']];
export const ALTURAS = [['baja', 'Baja'], ['media', 'Media'], ['alta', 'Alta']];
export const LABIOS = [{ n: 'Natural', c: '#D98B86' }, { n: 'Rosa', c: '#D2456B' }, { n: 'Rojo', c: '#C21E32' }, { n: 'Coral', c: '#EE7B63' }, { n: 'Burdeos', c: '#7A1F3D' }];
export const GAFAS = [['ninguna', 'Ninguna'], ['redondas', 'Redondas'], ['pasta', 'De pasta']];

export const personajeInicial = () => ({
  nombre: 'Lía', piel: 2, ojos: 3, forma: 'almendrados', pelo: 4, peinado: 'largo-liso', flequillo: false,
  constitucion: 'media', altura: 'media', pecas: false, lunar: false, labios: 1, colorete: true, gafas: 'ninguna'
});

const dentro = (lista, i, def) => (Number.isInteger(i) && lista[i] ? lista[i] : lista[def]);
const en = (lista, v, def) => (lista.some((x) => x[0] === v) ? v : def);

// Convierte el personaje guardado en lo que necesita el dibujo (colores, sombras de piel, etc.).
export function resolver(p) {
  const q = { ...personajeInicial(), ...(p || {}) };
  const b = dentro(PIELES, q.piel, 2).c;
  const oscura = luz(b) < 0.45;
  const pelo = dentro(PELOS, q.pelo, 4);
  return {
    nombre: q.nombre,
    piel: { b, s: mezcla(b, oscura ? '#12060A' : '#8E3F2C', 0.3), l: mezcla(b, '#FFFFFF', 0.25), ro: mezcla(b, '#E0476A', oscura ? 0.4 : 0.55) },
    ojos: dentro(OJOS_COLORES, q.ojos, 3).c,
    forma: en(OJOS_FORMAS, q.forma, 'almendrados'),
    pelo: pelo.c,
    ceja: pelo.fantasia || luz(pelo.c) > 0.55 ? mezcla(pelo.c, '#2A1410', 0.6) : mezcla(pelo.c, '#1A0E10', 0.35),
    peinado: en(PEINADOS, q.peinado, 'largo-liso'),
    flequillo: !!q.flequillo,
    cons: en(CONSTITUCIONES, q.constitucion, 'media'),
    alt: en(ALTURAS, q.altura, 'media'),
    pecas: !!q.pecas, lunar: !!q.lunar,
    labios: dentro(LABIOS, q.labios, 1).c,
    colorete: !!q.colorete,
    gafas: en(GAFAS, q.gafas, 'ninguna')
  };
}
