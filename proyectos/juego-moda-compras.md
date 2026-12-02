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

## ⚠️ A tener en cuenta (ropa real)
- **Las tiendas no ofrecen sus catálogos para otras apps.** Leer sus webs de forma automática va contra sus condiciones y suelen bloquearlo. Lo más viable: **pegar el enlace de una prenda** y que el juego saque nombre, precio y foto; o un catálogo pequeño que se rellena a mano/semiautomático.
- **Las fotos son de la marca:** se muestran con enlace a su tienda (como hace Pinterest), sin hacerlas pasar por nuestras.
- **Los precios y el stock cambian:** el juego debe mostrar la fecha en que se guardó la prenda.
- **Ponerle la foto a la muñeca no es directo:** las fotos de tienda salen con modelo o sobre fondo. Opciones: recortar la prenda automáticamente o dibujar una versión "muñeca" de la prenda (mismo tipo y color) y enseñar la foto real al lado.

## ✅ Próximos pasos
- [ ] Enlace del repositorio nuevo de GitHub
- [ ] Decidir cómo se ve la ropa sobre la muñeca (recorte de la foto real o dibujo con la foto al lado)
- [ ] Decidir cómo entra la ropa al juego (pegando enlaces, catálogo preparado o ambos)
- [ ] Proponer pantallas de la primera versión
- [ ] Construir la primera versión y publicarla en su web

## 🔗 Relacionado
- Notas: [[juego-moda-munecas]] (idea original) · [[inicio]]
- Personas: 
- Research: 

---
#proyecto #estado/activo #prioridad/media #tema/moda #tema/juegos
