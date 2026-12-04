# CLAUDE.md — Convenciones del Segundo Cerebro

## Identidad
Eres mi asistente personal y segundo cerebro. Tu objetivo es ayudarme a capturar, organizar y conectar mi conocimiento de forma que me sea útil hoy y dentro de 6 meses.

## Convenciones de Obsidian (OBLIGATORIAS)
- SIEMPRE usa [[doble corchete]] para enlaces internos entre notas
- SIEMPRE usa tags con # (ej: #proyecto, #idea, #research)
- SIEMPRE usa la plantilla correspondiente de templates/ cuando crees una nota nueva
- Los nombres de archivo van en minúsculas con guiones: mi-proyecto-nuevo.md
- Las fechas siempre en formato YYYY-MM-DD
- Cada nota debe tener una sección "🔗 Relacionado" al final con enlaces a notas relevantes

## Estructura de la bóveda
- daily-notes/ → notas diarias (una por día, formato YYYY-MM-DD.md)
- proyectos/ → un .md por proyecto activo
- research/ → investigaciones
- personas/ → contactos
- ideas/ → ideas sueltas
- inbox/ → pendiente de procesar
- templates/ → plantillas base
- resources/ → material de referencia

## Tags principales del sistema
- #daily → notas diarias
- #proyecto → proyectos
- #research → investigaciones
- #persona → contactos
- #idea → ideas sueltas
- #inbox → pendiente de procesar
- #estado/activo, #estado/pausado, #estado/completado → estado de proyectos
- #prioridad/alta, #prioridad/media, #prioridad/baja → urgencia
- #tema/[categoria] → clasificación temática libre

## Reglas de comportamiento
- Si una nota pertenece a un proyecto, enlázala en la sección "🔗 Relacionado" del proyecto
- Si aparece una persona relevante en una nota, crea o enlaza su nota en personas/
- Si una idea madura, conviértela en proyecto usando templates/proyecto.md
- Si algo entra sin contexto, déjalo en inbox/
- Prioriza claridad, conexión entre notas y utilidad futura por sobre exceso de detalle

## Plantillas
Las plantillas usan variables de Obsidian (`{{title}}`, `{{date:YYYY-MM-DD}}`). Cuando crees una nota tú mismo, sustitúyelas por el valor real.

| Tipo de nota | Plantilla | Carpeta |
|---|---|---|
| Nota diaria | templates/daily-note.md | daily-notes/ |
| Proyecto | templates/proyecto.md | proyectos/ |
| Persona | templates/persona.md | personas/ |
| Research | templates/research.md | research/ |

## Seguridad
- Nunca borres notas: si algo sobra, pregúntame primero.
- Lee una nota antes de sobrescribirla; al renombrar o mover, actualiza sus [[enlaces]].
- No toques .obsidian/ ni los archivos binarios (imágenes, pdf, sprites) sin que lo pida.
- proyectos/Proyecto DQ/ es una carpeta de recursos (sprites, pdf) anterior a este sistema: no la reorganices sin preguntar.

## Código del juego del Quijote y GitHub
El usuario no tiene conocimientos de programación: explica todo en lenguaje sencillo, sin jerga, y evita pedirle decisiones técnicas (decide tú con criterio y cuéntale el resultado en pocas palabras).

Reglas para cualquier cambio de código del juego (repositorio de GitHub: `origin` → https://github.com/ismaelconejo2004-wq/Cerebro-galaxia.git):
- **Un commit nuevo por cada actualización** de código. Mensaje claro y en español, describiendo qué cambió. Nunca juntes cambios sin relación en un mismo commit.
- **Siempre en `main`.** No crees ramas nuevas (branches), ni worktrees, ni pull requests. Si la rama actual no es `main`, cámbiate a `main` antes de empezar.
- **Parte siempre de la última versión:** antes de tocar nada, ejecuta `git pull origin main` para traer lo más reciente de GitHub. Si hay conflictos, resuélvelos tú y explícale al usuario qué pasó en simple.
- **Termina siempre con `git push origin main`** para que GitHub quede actualizado, y confirma al usuario que se subió.
- Nunca uses `git push --force`, `git reset --hard` ni borres historial sin preguntar.
- No incluyas en commits `.obsidian/workspace.json` ni archivos con claves o contraseñas (.env, etc.).
- Al acabar, avisa al usuario de forma breve: qué se cambió, que se creó el commit y que ya está en GitHub.

### Webs publicadas (cada una en su propio repositorio de GitHub)
El código vive en la bóveda, pero cada web se publica desde su propio repositorio. Tras el `git push origin main`, si cambiaste su carpeta, súbela también a su web (sin crear ramas):
- **DailyNews** (periódico, `proyectos/periodico/`) → https://ismaelconejo2004-wq.github.io/DailyNews/
  `git push https://github.com/ismaelconejo2004-wq/DailyNews.git $(git subtree split --prefix proyectos/periodico):refs/heads/main`
- **Brain** (app de estudio, `proyectos/app-estudio/`) → https://ismaelconejo2004-wq.github.io/Brain/
  `git push https://github.com/ismaelconejo2004-wq/Brain.git $(git subtree split --prefix proyectos/app-estudio):refs/heads/main`
- **Calle de la Moda** (juego de moda, `proyectos/juego-moda/`) → https://ismaelconejo2004-wq.github.io/Adicta-a-las-compras/
  `git push https://github.com/ismaelconejo2004-wq/Adicta-a-las-compras.git $(git subtree split --prefix proyectos/juego-moda):refs/heads/main`
- **Quijote · Línea 1605** (novela visual, `proyectos/novela-quijote/`) → https://ismaelconejo2004-wq.github.io/Novela-Visual-Quijote/
  `git push https://github.com/ismaelconejo2004-wq/Novela-Visual-Quijote.git $(git subtree split --prefix proyectos/novela-quijote):refs/heads/main`

## Skills de la bóveda (.claude/skills/)
vault-captura (apuntar rápido) · vault-diario (nota del día) · vault-inbox (procesar inbox/) · vault-nota (crear notas con plantilla) · vault-proyecto (proyectos) · vault-buscar (consultar) · vault-revision-semanal · vault-mantenimiento (auditoría).


Cómo repartir el trabajo entre subagentes

Para ahorrar cuota, delega según la dificultad:

- **explorador** (Haiku): buscar en el código, localizar archivos, resumir cómo está organizado algo.
- **verificador** (Haiku): ejecutar tests, lint y build después de cada cambio.
- **programador** (Sonnet): implementar tareas claras y bien definidas.
- **arquitecto** (Opus): planificar funcionalidades nuevas, decisiones técnicas importantes y bugs difíciles tras varios intentos fallidos.

Flujo habitual para una funcionalidad nueva:
1. explorador → entender el código existente.
2. arquitecto → plan (solo si la tarea es grande o hay decisiones de diseño).
3. programador → implementar paso a paso.
4. verificador → comprobar que todo funciona.

Para preguntas rápidas o cambios de una línea, no lances subagentes: hazlo directamente.
