---
estado: activo
fecha-inicio: 2026-12-02
fecha-objetivo: 
prioridad: media
---
# Juego de moda: vestir a la muñeca con ropa real

## 📝 Descripción
**Qué es:** Un juego de vestir al estilo de "Adicta a las compras": una muñeca va de tienda en tienda probándose ropa. La diferencia es que **la ropa existe de verdad**: son prendas reales de Bershka, Pull&Bear, H&M, Zara, Uniqlo, Mango, etc., con su nombre, precio, foto y enlace a la tienda.

**Por qué importa:** Además de entretener, sirve de **planificador de compras**: pruebas combinaciones antes de gastar, ves cuánto cuesta el conjunto completo y guardas los looks que te gustan con el enlace para comprarlos.

## 🎯 Objetivos
1. Primera versión jugable: una calle con tiendas, entrar en una, probar prendas sobre la muñeca y guardar el look.
2. Cada prenda es real: nombre, precio, marca, foto y enlace a la web de la tienda.
3. Modo planificador: armario de looks guardados, precio total y lista de la compra.

## 📌 Decisiones clave
| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-12-01 | Nace como idea: microapp de vestir muñecas | [[juego-moda-munecas]] |
| 2026-12-02 | La idea pasa a proyecto, con repositorio propio en GitHub | Decisión de Ismael |
| 2026-12-02 | La ropa del juego será ropa real de tiendas (Bershka, Pull&Bear, H&M, Zara, Uniqlo, Mango…) | Que sirva también para planificar compras |
| 2026-12-02 | Juego original del mismo género que "Adicta a las compras", no una copia (personajes, dibujos y nombre propios) | Evitar problemas de derechos |
| 2026-12-02 | Repositorio: github.com/ismaelconejo2004-wq/Adicta-a-las-compras | Creado por Ismael |
| 2026-12-02 | La ropa se ve **dibujada** sobre la muñeca (mismo tipo y color que la prenda real) y la foto real, el precio y el enlace salen al lado | Se ve uniforme y bonito; recortar fotos reales queda mal encajado |
| 2026-12-02 | La ropa entra de **dos formas**: catálogo preparado con prendas reales en cada tienda + pegar el enlace de una prenda | Se puede jugar desde el primer minuto y cada uno añade lo que le gusta |
| 2026-12-02 | Estilo visual de juego de tiendas clásico: móvil en horizontal, muñeca ilustrada (ojos grandes, pelo largo), calle de tiendas al atardecer en rosas y morados, probador con cortina | Ismael lo quiere "más realista", como los juegos de "Adicta a las compras"; dibujos propios, sin copiar los de esos juegos |
| 2026-12-02 | Prendas dibujadas con los detalles de la prenda real: corte, cuello, botones, costuras, bolsillos, plisados, brillo satinado, estampado (rayas, cuadros, flores). Cada prenda tiene su dibujo "plano" (como la foto de la tienda) y una ficha con lo que se copió de la real | Ismael quiere que se reconozca la prenda de la web sin llegar a recortar la foto |
| 2026-12-02 | La muñeca tiene medidas reales (constitución y altura) y cada prenda se dibuja desde ellas, con sombras, arrugas y capas | Ismael: "que no se vea como imágenes superpuestas" |
| 2026-12-02 | Pantalla «Mi personaje»: nombre, piel (10), ojos, pelo, 8 peinados, constitución (delgada/media/curvy/grande), altura, pecas, lunar, labios, colorete, gafas | Pedido por Ismael |
| 2026-12-02 | Categorías nuevas Abrigos y Complementos; ~20 prendas por tienda (122 en total) | Pedido por Ismael: más prendas |
| 2026-12-02 | Tacones de salón en 3/4 (punta afilada, empeine al aire, aguja visible); 20 colores de pelo, mechas, 10 peinados, maquillaje (sombra de ojos, 9 labios), cejas | Pedido por Ismael: "que los tacones parezcan tacones" y más personalización |

## ⚠️ A tener en cuenta (ropa real)
- **Las tiendas no ofrecen sus catálogos para otras apps.** Leer sus webs de forma automática va contra sus condiciones y suelen bloquearlo. Lo más viable: **pegar el enlace de una prenda** y que el juego saque nombre, precio y foto; o un catálogo pequeño que se rellena a mano/semiautomático.
- **Las fotos son de la marca:** se muestran con enlace a su tienda (como hace Pinterest), sin hacerlas pasar por nuestras.
- **Los precios y el stock cambian:** el juego debe mostrar la fecha en que se guardó la prenda.
- **Ponerle la foto a la muñeca no es directo:** las fotos de tienda salen con modelo o sobre fondo. Opciones: recortar la prenda automáticamente o dibujar una versión "muñeca" de la prenda (mismo tipo y color) y enseñar la foto real al lado.

## ✅ Próximos pasos
- [x] Enlace del repositorio nuevo de GitHub (2026-12-02)
- [x] Decidir cómo se ve la ropa sobre la muñeca → dibujada, con la foto real al lado (2026-12-02)
- [x] Decidir cómo entra la ropa al juego → catálogo preparado + pegar enlaces (2026-12-02)
- [ ] Elegir el nombre que se ve dentro del juego (el repositorio puede seguir llamándose igual)
- [x] Proponer pantallas de la primera versión (2026-12-02): https://claude.ai/artifact/TjXNJ7zPM9gb71ke8bjcdL — calle de tiendas, probador, añadir prenda con enlace, armario y lista de la compra
- [x] Ismael revisa las pantallas y dice qué cambiar (2026-12-02: más realismo en las prendas)
- [x] Construir la primera versión (2026-12-02): calle de 6 tiendas, probador, añadir prenda por enlace, armario con lista de la compra, ficha de prenda; 18 tipos de prenda con volumen, tejidos y costuras
- [x] Activar la web en GitHub (2026-12-02): https://ismaelconejo2004-wq.github.io/Adicta-a-las-compras/
- [ ] Probarlo en el móvil e instalarlo en la pantalla de inicio
- [ ] Rellenar el catálogo con prendas reales de cada tienda (nombre, enlace, precio actual)

## 📂 Dónde está
- Código: `proyectos/juego-moda/web/` (catálogo en `js/catalogo.js`, muñeca y prendas en `js/muneca.js`)
- Repositorio del juego: github.com/ismaelconejo2004-wq/Adicta-a-las-compras (se sube con `git subtree split --prefix proyectos/juego-moda`)
- Web: https://ismaelconejo2004-wq.github.io/Adicta-a-las-compras/
- Nombre provisional dentro del juego: "Calle de la Moda"

## 🔗 Relacionado
- Notas: [[juego-moda-munecas]] (idea original) · [[inicio]]
- Personas: 
- Research: 

---
#proyecto #estado/activo #prioridad/media #tema/moda #tema/juegos
