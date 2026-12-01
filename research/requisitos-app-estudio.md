---
fuente: Perfil de usuario redactado por Ismael + conocimiento de las APIs de Google y de las apps de estudio existentes
fecha: 2026-12-02
relevancia: alta
---
# Requisitos de la app de estudio (de los apuntes al examen)

> Qué tiene que tener la app para responder a lo que necesita un estudiante de 2.º de Bachillerato o primeros años de universidad. Proyecto: [[app-estudio-flashcards]].

## 📝 Resumen
1. **El usuario** tiene 17-22 años, va saturado, con poco tiempo y su material repartido entre WhatsApp, Drive, correo, Notion, GoodNotes, YouTube y ChatGPT. No quiere *otra app más*: quiere **la que sustituya a varias**.
2. **El problema de fondo no es "hacer flashcards"**: es pasar de *tener material desordenado* a *llegar al examen sabiéndolo*. Las flashcards son solo un paso de ese camino.
3. **La propuesta:** un sitio por asignatura donde entra todo (Drive, correo, fotos, audio), la IA lo ordena y lo convierte en material de estudio activo, y un plan que reparte el temario hasta la fecha del examen y se reajusta solo.

## 🧩 Requisitos por bloque

Prioridad: **🟢 Imprescindible (primera versión)** · **🟡 Segunda versión** · **⚪ Más adelante**

### 0. Conexión con Google (la puerta de entrada)
| Requisito | Prioridad | Nota |
|---|---|---|
| Entrar con la cuenta de Google (un botón, sin contraseña nueva) | 🟢 | Lo que esperan los estudiantes |
| Elegir archivos de Google Drive para importarlos (PDF, Docs, Slides, fotos) | 🟢 | Con el selector oficial de Google: el estudiante elige qué archivos, la app no ve el resto. Es la vía rápida y sin trámites con Google |
| Guardar en Drive lo que crea la app (apuntes limpios, esquemas, exportar a PDF) | 🟡 | Así el estudiante "no pierde" sus cosas si deja la app |
| Traer los PDFs del profesor que llegan por Gmail | 🟡 | **Ojo:** leer el Gmail de alguien exige pasar una auditoría de seguridad de Google que cuesta miles de euros al año. Alternativa gratis: cada estudiante tiene **una dirección de reenvío propia** (p. ej. `ismael@buzon.app`); reenvía el correo del profe y los adjuntos aparecen en la asignatura. Lo mismo vale para Outlook del instituto/universidad |
| Sincronizar exámenes y entregas con Google Calendar | 🟡 | Que las fechas de la app aparezcan en el calendario que ya miran |
| Importar tareas y materiales de Google Classroom | ⚪ | Muy útil en Bachillerato, pero muchos centros bloquean apps externas en las cuentas del colegio |
| Recibir cosas desde WhatsApp | 🟢 | WhatsApp no deja que otras apps lean los grupos. Solución: botón **"Compartir → App de estudio"** del móvil (foto, PDF o mensaje con una fecha) |

### 1. Organización (todo en un sitio)
| Requisito | Prioridad |
|---|---|
| Espacio por asignatura que se crea solo: temario, mis apuntes, archivos del profe, fechas | 🟢 |
| Arranque en 1 minuto: "¿qué estudias?" → crea las asignaturas típicas de ese curso/carrera (sin plantillas que configurar) | 🟢 |
| Clasificación automática: al subir un archivo, la IA propone asignatura y tema | 🟢 |
| Buscador único que encuentra dentro de PDFs, fotos y audios | 🟡 |
| Detectar fechas en lo que entra ("el examen del tema 4 es el 15") y proponerlas como evento | 🟡 |

### 2. Calendario inteligente
| Requisito | Prioridad |
|---|---|
| Añadir examen = fecha + temas que entran | 🟢 |
| Plan automático: reparte los temas en los días previos según el tiempo libre que diga el estudiante | 🟢 |
| Reajuste: si un día no se cumple, redistribuye lo pendiente sin culpar (y avisa si ya no da tiempo) | 🟢 |
| Ver varios exámenes a la vez y equilibrar (semana de exámenes) | 🟡 |
| Avisos accionables: el aviso abre directamente la tarea ("Repasa 15 tarjetas de Química → Empezar"), con botón "Posponer a esta tarde" | 🟢 |
| Resumen semanal: qué viene, qué llevas, qué va justo | 🟡 |

### 3. Captura y limpieza de apuntes
| Requisito | Prioridad |
|---|---|
| Escribir texto y hacer foto a la pizarra o a apuntes a mano en el mismo documento | 🟢 |
| Leer el texto de las fotos y de los PDFs escaneados | 🟢 |
| Grabar audio de clase → transcripción | 🟡 (coste: es lo más caro de la IA) |
| "Pasar a limpio" con un botón: títulos, listas, conceptos clave en negrita, sin inventar nada | 🟢 |
| Cruzar lo que dijo el profesor (audio) con sus diapositivas (PDF) | ⚪ |
| Subrayar y anotar un PDF dentro de la app | 🟡 |
| Escritura a mano con lápiz en tablet | ⚪ (GoodNotes ya lo hace muy bien; mejor importar sus PDFs) |
| Enlazar conceptos entre temas y sugerir conexiones ("esto se relaciona con el tema 2") | 🟡 |

### 4. Estudio activo (el corazón de la app)
| Requisito | Prioridad |
|---|---|
| Generar flashcards a partir de mis apuntes o PDFs, editables antes de guardarlas | 🟢 |
| Generar preguntas tipo test | 🟢 |
| Preguntas de desarrollo con corrección orientativa de la IA | 🟡 |
| Cada pregunta enlaza al trozo de apunte de donde sale (para fiarse y repasar) | 🟢 |
| Repetición espaciada integrada (algoritmo FSRS, el mismo que usa Anki hoy) | 🟢 |
| Ver qué temas fallo más y priorizarlos | 🟢 |
| Modo tutor: seleccionar un párrafo o fórmula → "explícamelo fácil / paso a paso / con un ejemplo" | 🟢 |
| Simulacro de examen con el estilo de la EBAU/PAU o del examen del profe | 🟡 |
| Importar mazos de Anki y Quizlet | ⚪ |

### 5. Foco y motivación
| Requisito | Prioridad |
|---|---|
| Convertir "Estudiar Historia" en bloques de 25 min concretos ("Leer tema 3 + 10 preguntas") | 🟢 |
| Temporizador Pomodoro integrado que arranca la tarea del bloque | 🟢 |
| Barra de progreso real: temas dominados vs. pendientes por asignatura | 🟢 |
| Racha diaria suave (sin castigo si se rompe) | 🟡 |
| Bloquear distracciones del móvil | ⚪ (desde una web no se puede; en el móvil solo con app nativa o con los modos de concentración del propio móvil) |

### 6. Experiencia de uso (que no la desinstalen)
| Requisito | Prioridad |
|---|---|
| Curva de aprendizaje cero: primer mazo de tarjetas en menos de 2 minutos desde que se registra | 🟢 |
| Funciona en portátil, tablet y móvil con lo mismo sincronizado | 🟢 |
| Repasar tarjetas **sin conexión** (metro, autobús) | 🟢 |
| Modo oscuro, letra grande, cómoda con una mano en el móvil | 🟢 |
| Plan gratis útil + suscripción de estudiante barata | 🟢 |

## 💡 Insights principales
- **El gran rival es Google NotebookLM** (gratis, ya genera tarjetas, tests y resúmenes desde tus documentos) y luego Quizlet, Knowt, StudyFetch, Turbolearn, Notion y Anki. Generar tarjetas con IA **ya no diferencia**. Lo que nadie junta bien es: **asignaturas + fecha de examen + plan que se reajusta + repetición espaciada + avisos que te llevan directo a estudiar**. Esa es nuestra diferencia: *"no te genera material: te lleva hasta el examen"*.
- **Enfoque España:** temarios y estilo de EBAU/PAU, calendario escolar español y todo en castellano (y catalán). Los rivales son genéricos y en inglés.
- **Gmail completo es caro de conectar** (auditoría anual obligatoria). La dirección de reenvío resuelve el 90 % del problema gratis.
- **Bloquear el móvil y escribir a mano** son las dos peticiones que más cuestan y que otras apps ya cubren; mejor no competir ahí al principio.
- **Coste de la IA:** transcribir audio y generar material cuesta dinero por uso. El plan gratis debe tener límites (p. ej. X páginas o minutos al mes) para que el precio de estudiante salga a cuenta.
- **Menores:** con 17 años en España ya pueden dar su consentimiento para una app (la edad mínima es 14), pero hay que cuidar la privacidad: sus apuntes y audios son suyos, no se usan para entrenar IA, y se pueden borrar.
- **Grabar clases:** grabar para uso propio suele estar permitido, difundirlo no. La app debe recordarlo y no tener función de "compartir grabación".

## 💶 Propuesta de precio (a validar)
| Plan | Precio | Qué incluye |
|---|---|---|
| Gratis | 0 € | Asignaturas ilimitadas, plan de estudio, repetición espaciada, Pomodoro, ~50 páginas/mes de IA |
| Estudiante | ~3,99 €/mes o ~29 €/año | IA sin límite práctico, audio de clase, simulacros, Gmail/Calendar |
| Pase examen | ~6 € pago único | Un mes completo para la semana de exámenes o la EBAU |

## 🛠 Aplicación práctica
- **Primera versión (MVP)** = solo los 🟢: entrar con Google → elegir PDFs de Drive o hacer fotos → asignatura → pasar a limpio → flashcards y test → repetición espaciada → examen con plan automático → Pomodoro y avisos. Todo como app web instalable (igual que [[diario-contrastado]]), que funcione sin conexión para repasar.
- Validar con 5-10 estudiantes reales antes de construir la segunda versión.

## 🔗 Relacionado
- Proyectos: [[app-estudio-flashcards]]
- Ideas: [[conversor-apuntes-flashcards]] · [[preparador-entrevistas]]

---
#research #tema/educacion #tema/microapps
