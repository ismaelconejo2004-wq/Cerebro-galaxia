---
estado: activo
fecha-inicio: 2026-12-01
fecha-objetivo: 
prioridad: media
---
# Diario Contrastado (periódico virtual imparcial)

## 📝 Descripción
**Qué es:** "Diario Contrastado", una app para el móvil (se instala desde el navegador en la pantalla de inicio) que cada 30 minutos lee las noticias de unos 20 medios y agencias fiables de distinto signo, agrupa las que cuentan el mismo hecho y marca cuántos medios lo confirman.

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
| 2026-12-01 | Actualización con GitHub Actions cada 30 min y publicación en GitHub Pages | Gratis y sin servidor propio |
| 2026-12-01 | Niveles: Contrastada (3+ medios), 2 medios, Una fuente | Regla simple y comprensible |
| 2026-12-01 | Titular tomado de agencia o medio público si existe | Suelen ser los titulares más neutros |
| 2026-12-01 | Noticias locales ("Mi zona") desde prensa local vía Google News y salas de prensa de ayuntamientos, no desde X/Instagram | X e Instagram no permiten leer publicaciones gratis; se enlazan sus perfiles y búsquedas |
| 2026-12-01 | Localidades destacadas: El Prat de Llobregat, Barcelona, Mataró (+ capitales de provincia) | Las que sigue Ismael; se añaden en localidades.json |

## ✅ Próximos pasos
- [x] Publicar la app (2026-12-01): https://ismaelconejo2004-wq.github.io/Cerebro-galaxia/
- [x] Revisar con noticias reales que la agrupación acierta y ajustarla
- [ ] Instalar la app en el móvil
- [ ] Añadir más medios de izquierda/centro-izquierda para equilibrar (Público, El Periódico y CNN no dejan leer su RSS)
- [ ] Mejorar la sección asignada a algunas noticias
- [x] Rediseño de la interfaz y pestaña Mi zona (2026-12-01)

## 📂 Dónde está
- Código: `proyectos/periodico/` (lista de medios en `fuentes.json`)
- Actualización automática: `.github/workflows/periodico.yml`

## 🔗 Relacionado
- Idea original: [[periodico-virtual-imparcial]] (en ideas/)
- Otras ideas: [[juego-moda-munecas]] · [[rpg-quijote]]

---
#proyecto #estado/activo #prioridad/media #tema/microapps #tema/noticias
