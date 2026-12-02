// Catálogo: las 6 tiendas y sus prendas.
// IMPORTANTE: no hay precios ni enlaces de producto inventados. El precio es null hasta que
// el jugador lo escribe, y "enlace" es una búsqueda en Google limitada a la web de la tienda.

const rayas = (a, b) => `repeating-linear-gradient(90deg, ${a} 0 20px, ${b} 20px 40px)`;

export const TIENDAS = [
  { id: 'zara', nombre: 'ZARA', dominio: 'zara.com', fachada: '#F2EDE8', toldo: rayas('#2B1838', '#FFFFFF'), m1: '#2A1B22', m2: '#D8C3A5', m3: '#B0136E' },
  { id: 'bershka', nombre: 'BERSHKA', dominio: 'bershka.com', fachada: '#7FD1C7', toldo: rayas('#E2547E', '#FFFFFF'), m1: '#E58FA8', m2: '#4F7DB3', m3: '#F7C96B' },
  { id: 'pullbear', nombre: 'PULL&BEAR', dominio: 'pullandbear.com', fachada: '#A9C4EB', toldo: rayas('#2F5FA8', '#FFFFFF'), m1: '#8E8A90', m2: '#2B3A67', m3: '#6F9E7E' },
  { id: 'hm', nombre: 'H&M', dominio: 'hm.com', fachada: '#F7B8B0', toldo: rayas('#C8323C', '#FFFFFF'), m1: '#FFFFFF', m2: '#2A1B22', m3: '#C8323C' },
  { id: 'mango', nombre: 'MANGO', dominio: 'mango.com', fachada: '#F6C9A7', toldo: rayas('#8C4A2F', '#FFF4DC'), m1: '#FFFFFF', m2: '#6F9E7E', m3: '#5B7FC4' },
  { id: 'uniqlo', nombre: 'UNIQLO', dominio: 'uniqlo.com', fachada: '#FFFFFF', toldo: rayas('#D6232A', '#FFFFFF'), m1: '#2B3A67', m2: '#D8C3A5', m3: '#F4B6C2' }
];

export const CATEGORIAS = ['Arriba', 'Abajo', 'Vestidos', 'Abrigos', 'Zapatos', 'Complementos'];

// Para prendas de tiendas que no están en la calle (opción "Otra" al añadir una prenda).
export const OTRA = { id: 'otra', nombre: 'OTRAS TIENDAS', dominio: '' };

export function tiendaPorId(id) {
  return id === 'otra' ? OTRA : TIENDAS.find((t) => t.id === id);
}

export function enlaceBusqueda(tiendaId, nombre) {
  const t = tiendaPorId(tiendaId);
  const filtro = t && t.dominio ? `site:${t.dominio}+` : '';
  return `https://www.google.com/search?q=${filtro}${encodeURIComponent(nombre)}`;
}

const quitaAcentos = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
export const slug = (s) => quitaAcentos(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// p(tienda, categoria, nombre, estilo, color, colorNombre, patron, acento, detalles, extra)
function p(tienda, categoria, nombre, estilo, color, colorNombre, patron, acento, detalles, extra = {}) {
  return {
    id: `${tienda}-${slug(nombre)}`,
    tienda, nombre, categoria, estilo, color, colorNombre, patron, acento,
    detalles: detalles.map(([k, v]) => ({ k, v })),
    precio: null,
    enlace: enlaceBusqueda(tienda, nombre),
    ...extra
  };
}

const A = 'Arriba', B = 'Abajo', V = 'Vestidos', AB = 'Abrigos', Z = 'Zapatos', C = 'Complementos';
const W = '#FFFFFF', N = '#2A1B22', AZ = '#4F7DB3', MAR = '#2B3A67', BEIGE = '#D8C3A5', GRIS = '#8E8A90', VERDE = '#6F9E7E', LILA = '#B79AC8', ROSA = '#E58FA8', MARRON = '#6B3E26', CAMEL = '#B98A5A', CRUDO = '#EFE6D6', ORO = '#C9A24A', PLATA = '#C4C4CC';

export const PRENDAS = [
  // ---------- ZARA ----------
  p('zara', A, 'Camiseta básica blanca', 'camiseta', W, 'blanco', 'liso', W, [['Cuello', 'redondo'], ['Manga', 'corta'], ['Tejido', 'algodón liso']]),
  p('zara', A, 'Camisa satinada negra', 'camisa', N, 'negro', 'liso', W, [['Tejido', 'brillo satinado'], ['Cuello', 'camisero'], ['Botones', '4, color nácar'], ['Puños', 'con botón']], { tela: 'saten' }),
  p('zara', A, 'Blazer gris de traje', 'blazer', GRIS, 'gris', 'liso', W, [['Solapas', 'con muesca'], ['Botones', '2'], ['Bolsillos', 'con tapeta'], ['Tejido', 'raya fina de traje']]),
  p('zara', B, 'Vaquero wide leg', 'vaquero', AZ, 'azul medio', 'liso', W, [['Corte', 'pierna ancha (wide leg)'], ['Tiro', 'alto, con trabillas'], ['Costuras', 'pespunte mostaza'], ['Detalle', 'lavado claro en rodillas']]),
  p('zara', B, 'Pantalón de traje gris', 'sastre', GRIS, 'gris', 'liso', W, [['Corte', 'pierna recta'], ['Detalle', 'raya marcada'], ['Bolsillos', 'al bies']]),
  p('zara', B, 'Falda midi beige', 'midi', BEIGE, 'beige', 'liso', W, [['Corte', 'evasé'], ['Abertura', 'lateral'], ['Cintura', 'con cinturilla']]),
  p('zara', V, 'Vestido midi de tirantes', 'tirantes', VERDE, 'verde', 'liso', W, [['Tirantes', 'finos'], ['Tejido', 'satinado'], ['Largo', 'midi']]),
  p('zara', V, 'Vestido cruzado de flores', 'cruzado', MAR, 'azul marino', 'flores', '#F4B6C2', [['Escote', 'cruzado'], ['Lazada', 'a un lado'], ['Estampado', 'floral']]),
  p('zara', Z, 'Zapatillas blancas', 'zapatillas', W, 'blanco', 'liso', W, [['Suela', 'gruesa'], ['Cierre', 'cordones']]),
  p('zara', Z, 'Botas altas marrones', 'botas', MARRON, 'marrón', 'liso', W, [['Caña', 'a media pierna'], ['Tacón', 'bajo']]),
  p('zara', Z, 'Bailarinas negras', 'bailarinas', N, 'negro', 'liso', W, [['Detalle', 'lazo beige en la punta'], ['Suela', 'plana']]),
  p('zara', A, 'Cárdigan de punto gris', 'cardigan', GRIS, 'gris', 'liso', W, [['Punto', 'fino con textura de lana'], ['Cierre', 'botones'], ['Bolsillos', '2 de parche']]),
  p('zara', A, 'Body negro de manga larga', 'body', N, 'negro', 'liso', W, [['Corte', 'ajustado'], ['Cuello', 'redondo'], ['Cierre', 'a presión en la entrepierna']]),
  p('zara', B, 'Pantalón palazzo fluido', 'palazzo', N, 'negro', 'liso', W, [['Corte', 'palazzo, muy ancho'], ['Tiro', 'alto'], ['Tejido', 'fluido, con caída']], { tela: 'saten' }),
  p('zara', V, 'Vestido camisero con cinturón', 'camisero', '#C9D6C0', 'verde suave', 'liso', W, [['Cuello', 'camisero'], ['Botones', 'delanteros'], ['Cinturón', 'a juego'], ['Manga', 'tres cuartos']]),
  p('zara', AB, 'Abrigo largo de paño camel', 'abrigo', CAMEL, 'camel', 'liso', W, [['Largo', 'por debajo de la rodilla'], ['Solapas', 'anchas'], ['Cierre', 'doble botonadura'], ['Tejido', 'paño de lana']]),
  p('zara', AB, 'Trench de algodón', 'trench', BEIGE, 'beige', 'liso', W, [['Cinturón', 'con hebilla'], ['Cierre', 'doble botonadura'], ['Detalle', 'hombreras y trabillas']]),
  p('zara', AB, 'Chaqueta biker de piel', 'biker', N, 'negro', 'liso', W, [['Material', 'efecto piel'], ['Cierre', 'cremallera diagonal'], ['Detalle', 'solapas anchas y cinturón']]),
  p('zara', Z, 'Zapatos de salón de tacón', 'tacones', N, 'negro', 'liso', W, [['Tacón', 'fino, alto'], ['Punta', 'afilada']]),
  p('zara', C, 'Bolso de hombro de piel', 'bolso', N, 'negro', 'liso', W, [['Material', 'efecto piel'], ['Cierre', 'solapa con cierre dorado'], ['Asa', 'de hombro']]),
  p('zara', C, 'Cinturón fino con hebilla', 'cinturon', MARRON, 'marrón', 'liso', W, [['Material', 'piel'], ['Hebilla', 'dorada']]),
  p('zara', C, 'Pañuelo estampado', 'panuelo', W, 'blanco con flores', 'flores', '#C8323C', [['Estampado', 'floral'], ['Uso', 'al cuello']]),

  // ---------- BERSHKA ----------
  p('bershka', A, 'Camiseta de rayas marinera', 'camiseta', W, 'blanco con rayas azul marino', 'rayas', MAR, [['Rayas', 'azul marino'], ['Cuello', 'redondo'], ['Manga', 'corta']]),
  p('bershka', A, 'Sudadera con capucha lila', 'sudadera', LILA, 'lila', 'liso', W, [['Capucha', 'con cordones'], ['Bolsillo', 'canguro'], ['Puños', 'elásticos']], { capucha: true }),
  p('bershka', A, 'Top de tirantes rosa', 'top', '#F4B6C2', 'rosa', 'liso', W, [['Tirantes', 'finos'], ['Escote', 'redondo'], ['Largo', 'corto']]),
  p('bershka', B, 'Pantalón cargo verde', 'cargo', '#7A8B5A', 'verde militar', 'liso', W, [['Bolsillos', 'laterales con tapeta'], ['Tiro', 'bajo'], ['Corte', 'recto']]),
  p('bershka', B, 'Minifalda vaquera', 'minivaquera', AZ, 'azul', 'liso', W, [['Largo', 'mini'], ['Costuras', 'pespunte mostaza'], ['Bolsillos', '5']]),
  p('bershka', B, 'Falda plisada lila', 'plisada', LILA, 'lila', 'liso', W, [['Plisado', 'fino'], ['Cintura', 'ancha']]),
  p('bershka', V, 'Vestido de cuadros vichy', 'tirantes', W, 'blanco con cuadros rojos', 'cuadros', '#C8323C', [['Estampado', 'cuadro vichy rojo'], ['Tirantes', 'sí'], ['Largo', 'midi']]),
  p('bershka', V, 'Vestido cruzado negro', 'cruzado', N, 'negro', 'liso', W, [['Escote', 'cruzado'], ['Manga', 'corta'], ['Lazada', 'sí']]),
  p('bershka', Z, 'Zapatillas negras de plataforma', 'zapatillas', N, 'negro', 'liso', W, [['Suela', 'plataforma'], ['Cierre', 'cordones']]),
  p('bershka', Z, 'Sandalias beige', 'sandalias', BEIGE, 'beige', 'liso', W, [['Tiras', 'cruzadas'], ['Suela', 'plana']]),
  p('bershka', Z, 'Botas negras', 'botas', N, 'negro', 'liso', W, [['Caña', 'media'], ['Cierre', 'cremallera lateral']]),
  p('bershka', B, 'Shorts vaqueros', 'shorts', '#8FB1D6', 'azul claro', 'liso', W, [['Largo', 'corto'], ['Costuras', 'pespunte mostaza'], ['Detalle', 'bajo con dobladillo']]),
  p('bershka', B, 'Leggings negros', 'leggings', N, 'negro', 'liso', W, [['Corte', 'ajustado'], ['Cintura', 'elástica ancha']]),
  p('bershka', Z, 'Deportivas altas blancas', 'altas', W, 'blanco', 'liso', W, [['Caña', 'alta'], ['Cierre', 'cordones'], ['Suela', 'blanca']]),
  p('bershka', AB, 'Cazadora vaquera oversize', 'cazadora', '#6F93C1', 'azul', 'liso', W, [['Corte', 'oversize'], ['Cierre', 'botones'], ['Bolsillos', '2 en el pecho'], ['Costuras', 'pespunte mostaza']], { hol: 'oversize' }),
  p('bershka', AB, 'Chaqueta biker efecto piel', 'biker', N, 'negro', 'liso', W, [['Material', 'efecto piel'], ['Cierre', 'cremallera diagonal'], ['Detalle', 'solapas y cinturón']]),
  p('bershka', AB, 'Plumífero corto acolchado', 'plumifero', '#E58FA8', 'rosa', 'liso', W, [['Relleno', 'acolchado'], ['Cierre', 'cremallera'], ['Cuello', 'alto']]),
  p('bershka', C, 'Gorra negra con visera', 'gorra', N, 'negro', 'liso', W, [['Visera', 'curva'], ['Cierre', 'ajustable']]),
  p('bershka', C, 'Bandolera pequeña', 'bandolera', N, 'negro', 'liso', W, [['Asa', 'larga, cruzada'], ['Cierre', 'solapa']]),
  p('bershka', C, 'Collar de cadena dorada', 'collar', ORO, 'dorado', 'liso', W, [['Cadena', 'fina'], ['Colgante', 'piedra rosa']], { acento: '#E58FA8' }),

  // ---------- PULL&BEAR ----------
  p('pullbear', A, 'Sudadera gris cuello redondo', 'sudadera', GRIS, 'gris', 'liso', W, [['Cuello', 'redondo'], ['Bolsillo', 'canguro'], ['Corte', 'oversize']]),
  p('pullbear', A, 'Camiseta oversize negra', 'camiseta', N, 'negro', 'liso', W, [['Corte', 'oversize'], ['Cuello', 'redondo']]),
  p('pullbear', A, 'Jersey de punto crudo', 'punto', '#EFE6D6', 'crudo', 'liso', W, [['Punto', 'canalé'], ['Bajo y puños', 'elásticos']]),
  p('pullbear', B, 'Vaquero mom azul oscuro', 'vaquero', '#35568A', 'azul oscuro', 'liso', W, [['Corte', 'mom'], ['Tiro', 'alto'], ['Costuras', 'pespunte mostaza']]),
  p('pullbear', B, 'Pantalón cargo beige', 'cargo', BEIGE, 'beige', 'liso', W, [['Bolsillos', 'laterales'], ['Corte', 'ancho']]),
  p('pullbear', B, 'Minifalda vaquera negra', 'minivaquera', '#3A3238', 'negro desgastado', 'liso', W, [['Largo', 'mini'], ['Tejido', 'vaquero negro']]),
  p('pullbear', V, 'Vestido de tirantes negro', 'tirantes', N, 'negro', 'liso', W, [['Tirantes', 'finos'], ['Largo', 'midi']]),
  p('pullbear', V, 'Vestido cruzado verde', 'cruzado', VERDE, 'verde', 'liso', W, [['Escote', 'cruzado'], ['Lazada', 'a un lado']]),
  p('pullbear', Z, 'Zapatillas blancas retro', 'zapatillas', W, 'blanco', 'liso', W, [['Suela', 'gruesa'], ['Cierre', 'cordones']]),
  p('pullbear', Z, 'Botines marrones', 'botas', '#8A5A3C', 'marrón claro', 'liso', W, [['Caña', 'al tobillo'], ['Tacón', 'bajo']]),
  p('pullbear', Z, 'Sandalias negras planas', 'sandalias', N, 'negro', 'liso', W, [['Tiras', 'finas'], ['Suela', 'plana']]),
  p('pullbear', A, 'Polo de rayas azul marino', 'polo', W, 'blanco con rayas azul marino', 'rayas', MAR, [['Cuello', 'polo con botones'], ['Rayas', 'azul marino'], ['Manga', 'corta']]),
  p('pullbear', B, 'Vaquero skinny negro', 'skinny', '#3A3238', 'negro', 'liso', W, [['Corte', 'skinny, pitillo'], ['Tiro', 'medio'], ['Costuras', 'pespunte mostaza']]),
  p('pullbear', Z, 'Botines negros con cremallera', 'botines', N, 'negro', 'liso', W, [['Caña', 'al tobillo'], ['Cierre', 'cremallera lateral']]),
  p('pullbear', AB, 'Cazadora vaquera azul lavado', 'cazadora', '#8FB1D6', 'azul claro', 'liso', W, [['Corte', 'recto'], ['Cierre', 'botones'], ['Bolsillos', '2 en el pecho']]),
  p('pullbear', AB, 'Plumífero acolchado negro', 'plumifero', N, 'negro', 'liso', W, [['Relleno', 'acolchado'], ['Cuello', 'alto'], ['Cierre', 'cremallera']]),
  p('pullbear', AB, 'Abrigo largo gris', 'abrigo', '#8E8A90', 'gris', 'liso', W, [['Largo', 'hasta la rodilla'], ['Solapas', 'con muesca'], ['Cierre', 'doble botonadura']]),
  p('pullbear', C, 'Gorro de lana gris', 'gorro', GRIS, 'gris', 'liso', W, [['Punto', 'acanalado'], ['Detalle', 'pompón']]),
  p('pullbear', C, 'Bolso bandolera negro', 'bandolera', N, 'negro', 'liso', W, [['Asa', 'cruzada ajustable'], ['Cierre', 'solapa']]),
  p('pullbear', C, 'Cinturón negro con hebilla', 'cinturon', N, 'negro', 'liso', W, [['Hebilla', 'plateada'], ['Material', 'efecto piel']], { acento: PLATA }),

  // ---------- H&M ----------
  p('hm', A, 'Camisa blanca de lino', 'camisa', W, 'blanco', 'liso', W, [['Tejido', 'lino'], ['Cuello', 'camisero'], ['Botones', 'nácar']]),
  p('hm', A, 'Jersey de punto rosa', 'punto', ROSA, 'rosa', 'liso', W, [['Punto', 'canalé'], ['Cuello', 'caja'], ['Puños', 'elásticos']]),
  p('hm', A, 'Top de tirantes blanco', 'top', W, 'blanco', 'liso', W, [['Tirantes', 'finos'], ['Tejido', 'algodón']]),
  p('hm', A, 'Blazer negro oversize', 'blazer', N, 'negro', 'liso', W, [['Solapas', 'anchas'], ['Botones', '2'], ['Corte', 'oversize']]),
  p('hm', B, 'Pantalón de traje negro', 'sastre', '#3A3238', 'negro', 'liso', W, [['Corte', 'recto'], ['Detalle', 'raya marcada']]),
  p('hm', B, 'Falda plisada negra', 'plisada', N, 'negro', 'liso', W, [['Plisado', 'fino'], ['Largo', 'midi']]),
  p('hm', B, 'Vaquero recto claro', 'vaquero', '#8FB1D6', 'azul claro', 'liso', W, [['Corte', 'recto'], ['Tiro', 'alto']]),
  p('hm', V, 'Vestido de tirantes de flores', 'tirantes', W, 'blanco con flores rosas', 'flores', '#E58FA8', [['Estampado', 'floral'], ['Tirantes', 'finos'], ['Largo', 'midi']]),
  p('hm', V, 'Vestido cruzado rojo', 'cruzado', '#C8323C', 'rojo', 'liso', W, [['Escote', 'cruzado'], ['Lazada', 'sí']]),
  p('hm', Z, 'Bailarinas beige', 'bailarinas', BEIGE, 'beige', 'liso', W, [['Punta', 'redondeada'], ['Suela', 'plana']]),
  p('hm', Z, 'Zapatillas de lona blancas', 'zapatillas', W, 'blanco', 'liso', W, [['Tejido', 'lona'], ['Cierre', 'cordones']]),
  p('hm', Z, 'Botas negras de caña alta', 'botas', N, 'negro', 'liso', W, [['Caña', 'alta'], ['Tacón', 'bajo']]),
  p('hm', A, 'Cárdigan de punto crudo', 'cardigan', CRUDO, 'crudo', 'liso', W, [['Punto', 'acanalado'], ['Cierre', 'botones'], ['Bolsillos', 'de parche']]),
  p('hm', Z, 'Mocasines negros', 'mocasines', N, 'negro', 'liso', W, [['Punta', 'redondeada'], ['Detalle', 'antifaz']]),
  p('hm', AB, 'Abrigo largo de lana', 'abrigo', '#CDB896', 'beige', 'liso', W, [['Largo', 'por debajo de la rodilla'], ['Solapas', 'anchas'], ['Cierre', 'botones'], ['Tejido', 'mezcla de lana']]),
  p('hm', AB, 'Gabardina clara', 'trench', CRUDO, 'crudo', 'liso', W, [['Cinturón', 'a juego'], ['Cierre', 'doble botonadura']]),
  p('hm', AB, 'Cazadora vaquera clara', 'cazadora', '#A9C4EB', 'azul claro', 'liso', W, [['Cierre', 'botones'], ['Bolsillos', '2 en el pecho']]),
  p('hm', C, 'Gorro de punto rosa', 'gorro', ROSA, 'rosa', 'liso', W, [['Punto', 'canalé'], ['Detalle', 'pompón']]),
  p('hm', C, 'Bolso de hombro marrón', 'bolso', MARRON, 'marrón', 'liso', W, [['Material', 'efecto piel'], ['Cierre', 'solapa']]),
  p('hm', C, 'Pañuelo de cuadros', 'panuelo', W, 'blanco con cuadros rojos', 'cuadros', '#C8323C', [['Estampado', 'vichy rojo'], ['Uso', 'al cuello']]),

  // ---------- MANGO ----------
  p('mango', A, 'Blazer beige estructurado', 'blazer', '#CDB896', 'beige', 'liso', W, [['Solapas', 'con muesca'], ['Botones', '2'], ['Bolsillos', 'con tapeta']]),
  p('mango', A, 'Camisa de rayas azules', 'camisa', W, 'blanco con rayas azules', 'rayas', '#5B7FC4', [['Rayas', 'azules'], ['Cuello', 'camisero']]),
  p('mango', A, 'Jersey de punto verde', 'punto', VERDE, 'verde', 'liso', W, [['Punto', 'canalé'], ['Cuello', 'caja'], ['Bajo y puños', 'elásticos']]),
  p('mango', A, 'Camiseta blanca de algodón', 'camiseta', W, 'blanco', 'liso', W, [['Cuello', 'redondo'], ['Tejido', 'algodón']]),
  p('mango', B, 'Pantalón de traje crudo', 'sastre', '#EFE6D6', 'crudo', 'liso', W, [['Corte', 'pierna ancha'], ['Detalle', 'raya marcada']]),
  p('mango', B, 'Falda midi marrón', 'midi', '#8A5A3C', 'marrón', 'liso', W, [['Corte', 'evasé'], ['Abertura', 'lateral']]),
  p('mango', B, 'Minifalda vaquera clara', 'minivaquera', '#8FB1D6', 'azul claro', 'liso', W, [['Largo', 'mini'], ['Costuras', 'pespunte']]),
  p('mango', V, 'Vestido satinado champán', 'tirantes', '#E3CBA8', 'champán', 'liso', W, [['Tejido', 'satinado'], ['Tirantes', 'finos'], ['Largo', 'midi']]),
  p('mango', V, 'Vestido cruzado de flores', 'cruzado', '#F4E4D2', 'crudo con flores', 'flores', '#C8323C', [['Escote', 'cruzado'], ['Estampado', 'floral']]),
  p('mango', Z, 'Sandalias de tiras doradas', 'sandalias', '#C9A24A', 'dorado', 'liso', W, [['Tiras', 'cruzadas'], ['Suela', 'plana']]),
  p('mango', Z, 'Botas de piel marrón', 'botas', MARRON, 'marrón', 'liso', W, [['Material', 'piel'], ['Caña', 'media']]),
  p('mango', Z, 'Bailarinas negras con lazo', 'bailarinas', N, 'negro', 'liso', W, [['Detalle', 'lazo'], ['Suela', 'plana']]),
  p('mango', V, 'Vestido maxi estampado floral', 'maxi', '#F4E4D2', 'crudo con flores', 'flores', '#E58FA8', [['Largo', 'maxi'], ['Tirantes', 'finos'], ['Estampado', 'floral']]),
  p('mango', Z, 'Mocasines de piel', 'mocasines', MARRON, 'marrón', 'liso', W, [['Material', 'piel'], ['Detalle', 'antifaz']]),
  p('mango', AB, 'Abrigo oversize de lana', 'abrigo', CAMEL, 'camel', 'liso', W, [['Corte', 'oversize'], ['Solapas', 'anchas'], ['Cierre', 'doble botonadura']], { hol: 'oversize' }),
  p('mango', AB, 'Trench con cinturón', 'trench', BEIGE, 'beige', 'liso', W, [['Cinturón', 'con lazada'], ['Hombreras', 'con trabilla']]),
  p('mango', AB, 'Chaqueta biker de piel marrón', 'biker', MARRON, 'marrón', 'liso', W, [['Material', 'piel'], ['Cierre', 'cremallera diagonal']]),
  p('mango', C, 'Bolso de hombro beige', 'bolso', BEIGE, 'beige', 'liso', W, [['Material', 'piel'], ['Cierre', 'solapa dorada']]),
  p('mango', C, 'Cinturón de piel marrón', 'cinturon', '#8A5A3C', 'marrón claro', 'liso', W, [['Material', 'piel'], ['Hebilla', 'dorada']]),
  p('mango', C, 'Collar dorado con colgante', 'collar', ORO, 'dorado', 'liso', W, [['Cadena', 'fina'], ['Colgante', 'perla']], { acento: '#F4F0EC' }),

  // ---------- UNIQLO ----------
  p('uniqlo', A, 'Camiseta blanca de algodón', 'camiseta', W, 'blanco', 'liso', W, [['Cuello', 'redondo'], ['Tejido', 'algodón grueso']]),
  p('uniqlo', A, 'Jersey de punto gris', 'punto', GRIS, 'gris', 'liso', W, [['Punto', 'fino'], ['Cuello', 'caja']]),
  p('uniqlo', A, 'Sudadera azul marino con capucha', 'sudadera', MAR, 'azul marino', 'liso', W, [['Capucha', 'sí'], ['Bolsillo', 'canguro']], { capucha: true }),
  p('uniqlo', B, 'Pantalón cargo gris', 'cargo', GRIS, 'gris', 'liso', W, [['Bolsillos', 'laterales'], ['Corte', 'recto']]),
  p('uniqlo', B, 'Vaquero recto azul', 'vaquero', AZ, 'azul', 'liso', W, [['Corte', 'recto'], ['Tiro', 'medio']]),
  p('uniqlo', B, 'Falda plisada azul marino', 'plisada', MAR, 'azul marino', 'liso', W, [['Plisado', 'fino'], ['Largo', 'midi']]),
  p('uniqlo', B, 'Falda midi crema', 'midi', '#EFE6D6', 'crema', 'liso', W, [['Corte', 'evasé'], ['Cintura', 'elástica']]),
  p('uniqlo', V, 'Vestido de tirantes de algodón', 'tirantes', '#C9D6C0', 'verde suave', 'liso', W, [['Tirantes', 'anchos'], ['Largo', 'midi']]),
  p('uniqlo', V, 'Vestido cruzado de rayas', 'cruzado', W, 'blanco con rayas azul marino', 'rayas', MAR, [['Escote', 'cruzado'], ['Rayas', 'azul marino']]),
  p('uniqlo', Z, 'Zapatillas blancas básicas', 'zapatillas', W, 'blanco', 'liso', W, [['Suela', 'fina'], ['Cierre', 'cordones']]),
  p('uniqlo', Z, 'Bailarinas azul marino', 'bailarinas', MAR, 'azul marino', 'liso', W, [['Punta', 'redondeada']]),
  p('uniqlo', Z, 'Sandalias planas beige', 'sandalias', BEIGE, 'beige', 'liso', W, [['Suela', 'plana'], ['Tiras', 'finas']]),
  p('uniqlo', A, 'Polo de piqué azul marino', 'polo', MAR, 'azul marino', 'liso', W, [['Tejido', 'piqué de algodón'], ['Cuello', 'polo con botones']]),
  p('uniqlo', B, 'Leggings elásticos negros', 'leggings', N, 'negro', 'liso', W, [['Corte', 'ajustado'], ['Cintura', 'elástica']]),
  p('uniqlo', AB, 'Plumífero ultraligero', 'plumifero', N, 'negro', 'liso', W, [['Relleno', 'plumón ligero'], ['Cuello', 'alto'], ['Cierre', 'cremallera']]),
  p('uniqlo', AB, 'Gabardina ligera', 'trench', BEIGE, 'beige', 'liso', W, [['Cinturón', 'a juego'], ['Tejido', 'repelente al agua']]),
  p('uniqlo', AB, 'Abrigo largo de lana gris', 'abrigo', GRIS, 'gris', 'liso', W, [['Largo', 'hasta la rodilla'], ['Solapas', 'con muesca']]),
  p('uniqlo', C, 'Gorro de lana negro', 'gorro', N, 'negro', 'liso', W, [['Punto', 'canalé'], ['Detalle', 'vuelta ancha']]),
  p('uniqlo', C, 'Bandolera de nailon', 'bandolera', N, 'negro', 'liso', W, [['Material', 'nailon'], ['Asa', 'cruzada']]),
  p('uniqlo', C, 'Cinturón de lona', 'cinturon', '#6B3E26', 'marrón', 'liso', W, [['Material', 'lona'], ['Hebilla', 'metálica']], { acento: PLATA })
];
