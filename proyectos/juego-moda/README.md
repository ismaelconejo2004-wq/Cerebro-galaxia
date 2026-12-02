# Calle de la Moda (juego de moda)

Un juego web para vestir a una muñeca con ropa de tiendas reales (ZARA, BERSHKA, PULL&BEAR, H&M, MANGO y UNIQLO).
También sirve de planificador de compras: guardas looks, apuntas los precios y ves cuánto te gastas frente a tu presupuesto.

## Cómo se juega
- La primera vez se abre «Mi personaje»: eliges nombre, piel, ojos, pelo y mechas, peinado, cuerpo (constitución y altura), maquillaje (sombra de ojos, labios, colorete) y detalles (pecas, lunar, cejas, gafas). Se cambia cuando quieras tocando tu cara en la calle.
- Entra en una tienda, toca las prendas para ponértelas (si tocas otra vez una que ya llevas, te la quitas) y guarda el look.
- Un vestido sustituye a la parte de arriba y de abajo; el abrigo va encima de todo; puedes llevar un complemento de cada tipo (bolso, gorra o gorro, pañuelo, cinturón, collar).
- Con «+ Añadir prenda» pegas el enlace de una prenda de la web de la tienda y el juego la dibuja.
- En «Mi armario» ves tus looks y su lista de la compra.
- Los precios los escribes tú (el juego no puede leerlos de las tiendas). Todo se guarda en tu navegador.

## Cómo se publica
La carpeta `web/` es el juego completo (sin instalar nada). El archivo `.github/workflows/publicar.yml`
la publica en GitHub Pages desde el repositorio https://github.com/ismaelconejo2004-wq/Adicta-a-las-compras
(la web queda en `/Adicta-a-las-compras/`). Para subir esta carpeta a ese repositorio:

    git subtree split --prefix proyectos/juego-moda -b moda-publicar
    git push https://github.com/ismaelconejo2004-wq/Adicta-a-las-compras.git moda-publicar:main

## Dónde está el catálogo
En `web/js/catalogo.js`: las 6 tiendas y sus prendas (20-22 por tienda, repartidas en Arriba, Abajo, Vestidos, Abrigos, Zapatos y Complementos). No lleva precios ni enlaces de producto inventados:
el enlace de cada prenda es una búsqueda en Google dentro de la web de la tienda.

## Cómo está dibujada la ropa
Todo es paramétrico (SVG escrito por código, sin imágenes): el cuerpo se calcula con las medidas del personaje y la ropa se construye sobre esos mismos puntos.
- `js/personaje.js`: opciones de personalización (12 pieles, 12 colores de ojos, 20 de pelo, mechas, 10 peinados, sombras de ojos, 9 labios, cejas...) y su paso a colores.
- `js/cuerpo.js`: modelo de medidas (hombros, pecho, cintura, cadera, muslo, rodilla, tobillo, brazo, cuello, largo de torso y piernas) según constitución y altura, y dibujo de la piel. El modelo se calcula una vez y se reutiliza.
- `js/cara.js`: cara, ojos, cejas, maquillaje, peinados, mechas, pecas, lunar y gafas.
- `js/molde.js`: moldes con holgura (ceñida, normal, oversize) para torso, mangas y pantalones.
- `js/prendas.js` (arriba y abrigos), `js/bajos.js` (pantalones, faldas y vestidos), `js/calzado.js`, `js/complementos.js`: cada prenda es una función `(cuerpo, relleno, tela, opciones) -> SVG`.
- `js/dibujo.js`: contorno, luz (siempre desde la izquierda), texturas de tela (sarga, canalé, satén, cuero, plumas, lana), sombras de contacto y arrugas de tensión.
- `js/muneca.js`: `dibujarMuneca(opciones)`. Ordena las capas: pelo de atrás, piel, ropa interior, abajo, arriba (metida por dentro si es camisa, polo o body), zapatos, abrigo, complementos, cara y pelo de delante, gorra o gorro. Con `only` dibuja solo la prenda (percha, estirada o zapatos de perfil) sobre un cuerpo de talla estándar invisible.

Para añadir un estilo nuevo: crea su función en el archivo que toque, añádela al objeto exportado (`ARRIBA`, `ABRIGO`, `ABAJO`, `VESTIDO`...), a la lista `ESTILOS_*` de `muneca.js`, a `TIPOS` y `estiloDeTexto` de `leer-enlace.js`, y úsalo en `catalogo.js`.

## Guardado
Todo va en el navegador (clave `juegoModa.v1`). Los datos de la versión anterior se migran solos: los looks y las prendas añadidas siguen funcionando y se completan con abrigo, complementos y personaje.

## Para probarlo en el ordenador
Hace falta servirlo por web (no vale abrir el archivo directamente). Por ejemplo, dentro de `web/`:

    npx serve .

## 🔗 Relacionado
- [[juego-moda-compras]] #proyecto #tema/juego-moda
