# Calle de la Moda (juego de moda)

Un juego web para vestir a una muñeca con ropa de tiendas reales (ZARA, BERSHKA, PULL&BEAR, H&M, MANGO y UNIQLO).
También sirve de planificador de compras: guardas looks, apuntas los precios y ves cuánto te gastas frente a tu presupuesto.

## Cómo se juega
- Entra en una tienda, toca las prendas para ponértelas y guarda el look.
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
En `web/js/catalogo.js`: las 6 tiendas y sus prendas. No lleva precios ni enlaces de producto inventados:
el enlace de cada prenda es una búsqueda en Google dentro de la web de la tienda.

## Para probarlo en el ordenador
Hace falta servirlo por web (no vale abrir el archivo directamente). Por ejemplo, dentro de `web/`:

    npx serve .

## 🔗 Relacionado
- [[juego-moda-compras]] #proyecto #tema/juego-moda
