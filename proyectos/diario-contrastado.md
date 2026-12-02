---
estado: activo
fecha-inicio: 2026-12-01
fecha-objetivo: 
prioridad: media
---
# Diario Contrastado (periódico virtual imparcial)

## 📝 Descripción
**Qué es:** "Diario Contrastado", una app para el móvil (se instala desde el navegador en la pantalla de inicio) que cada pocos minutos (unos 10) lee las noticias de unos 20 medios y agencias fiables de distinto signo, agrupa las que cuentan el mismo hecho y marca cuántos medios lo confirman.

**Por qué importa:** ver de un vistazo qué está contrastado, qué cuenta un solo medio y si la noticia la publican medios de izquierda, centro, derecha e internacionales.

## 🎯 Objetivos
1. Portada con lo más reciente y contrastado, actualizada sola.
2. Cada noticia con su nivel de contraste y cómo la titula cada medio.
3. Más adelante: contrastar también con redes sociales y medios de otros idiomas.

## 📌 Decisiones clave
| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-12-01 | App web instalable (PWA) en vez de app de tienda | Funciona en iPhone y Android sin publicar en tiendas ni pagar |
| 2026-12-01 | Fuentes por RSS oficial de cada medio | Es la vía que los medios ofrecen para esto; fiable y gratuita |
| 2026-12-01 | Actualización con GitHub Actions y publicación en GitHub Pages | Gratis y sin servidor propio |
| 2026-12-01 | Actualización en cadena (cada ejecución lanza la siguiente a los ~10 min) con el reloj de GitHub cada 15 min como respaldo | El reloj de GitHub no lanzó ninguna ejecución en 8 horas y la web quedó desfasada |
| 2026-12-01 | Medios de otros países leídos por RSS y traducidos con el traductor público de Google; se descartan los titulares que no se logran traducir | Contrastar con prensa internacional sin mostrar titulares en otros idiomas; al abrir una noticia se ve el titular original |
| 2026-12-01 | Medios con RSS abandonado o roto (EFE, RTVE, WSJ, Corriere, Telegraph) se leen vía Google News filtrando por su web | Sus RSS daban error o noticias de 2022-2025 |
| 2026-12-01 | Archivo de 30 días guardado en la propia web publicada (se descarga, se añade hoy y se vuelve a publicar) | Gratis y sin base de datos; si no se puede descargar, se cancela esa actualización para no perderlo |
| 2026-12-01 | Avisos sin servidor: comprobación periódica del navegador (Android/Chrome) o con la app abierta | Los avisos "push" de verdad necesitan un servidor propio |
| 2026-12-01 | Ámbitos: Mundo (internacional o sin medios españoles), España y comarca (14 comarcas catalanas) | Las tres escalas que pidió Ismael; la comarca junta la prensa de la comarca y la de sus pueblos |
| 2026-12-01 | Rediseño: fondo negro, tipografía de prensa clásica, filetes finos, sin bordes redondeados ni colores llamativos | Estética seria y formal; se avisa en la cabecera si la edición tiene más de 90 min |
| 2026-12-01 | Niveles: Contrastada (3+ medios), 2 medios, Una fuente | Regla simple y comprensible |
| 2026-12-01 | Titular tomado de agencia o medio público si existe | Suelen ser los titulares más neutros |
| 2026-12-01 | Noticias locales ("Mi zona") desde prensa local vía Google News y salas de prensa de ayuntamientos, no desde X/Instagram | X e Instagram no permiten leer publicaciones gratis; se enlazan sus perfiles y búsquedas |
| 2026-12-01 | Localidades destacadas: El Prat de Llobregat, Barcelona, Mataró (+ capitales de provincia) | Las que sigue Ismael; se añaden en localidades.json |
| 2026-12-02 | El periódico se publica en su propia web, **DailyNews**, separada de la app de estudio [[app-estudio-flashcards]] | Decisión de Ismael: cada proyecto con su web y su enlace; el archivo de 30 días se trasladó sin perder días |

## ✅ Próximos pasos
- [x] Publicar la app (2026-12-01) — desde 2026-12-02 en: https://ismaelconejo2004-wq.github.io/DailyNews/
- [x] Revisar con noticias reales que la agrupación acierta y ajustarla
- [ ] Instalar la app en el móvil
- [ ] Añadir más medios de izquierda/centro-izquierda para equilibrar (Público, El Periódico y CNN no dejan leer su RSS)
- [ ] Mejorar la sección asignada a algunas noticias
- [x] Rediseño de la interfaz y pestaña Mi zona (2026-12-01)
- [x] Rediseño negro y formal + actualización automática en cadena (2026-12-01)
- [x] Botón "Actualizar ahora" con aviso claro y fotos para todas las noticias (2026-12-01)
- [x] Pestañas Mundo y España, 21 medios de otros países traducidos, filtro por país y noticias por comarca (2026-12-01)
- [x] Las 10 mejoras: EFE y RTVE recuperadas, cabecera compacta, Lo esencial, etiqueta Traducido, portadas tipográficas, orientación de medios extranjeros (+7 medios de centro-derecha/derecha), letra más grande, comarcas filtradas, archivo de 30 días y avisos (2026-12-01)
- [ ] Probar los avisos con la app instalada en el móvil
- [ ] Comprobar en un par de días que la web se actualiza sola sin saltos (mirar "Actualizado hace…" en la cabecera)

## 📂 Dónde está
- Código: `proyectos/periodico/` (lista de medios en `fuentes.json`)
- Web: https://ismaelconejo2004-wq.github.io/DailyNews/ (repositorio github.com/ismaelconejo2004-wq/DailyNews)
- Actualización automática: `proyectos/periodico/.github/workflows/periodico.yml`, que funciona en el repositorio DailyNews (allí va la clave de X, si se usa)

## 🔗 Relacionado
- Idea original: [[periodico-virtual-imparcial]] (en ideas/)
- Mapa de la bóveda: [[inicio]]
- Otras ideas: [[juego-moda-munecas]] · [[rpg-quijote]]

---
#proyecto #estado/activo #prioridad/media #tema/microapps #tema/noticias
