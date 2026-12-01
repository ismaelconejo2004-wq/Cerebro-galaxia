---
estado: activo
fecha-inicio: 2026-12-02
fecha-objetivo: 
prioridad: media
---
# App de estudio: de los apuntes al examen

## 📝 Descripción
**Qué es:** Una app (web instalable en móvil, tablet y portátil) para estudiantes de 2.º de Bachillerato y primeros años de universidad. Junta en un sitio por asignatura los apuntes, los archivos del profesor (Google Drive, correo, fotos, WhatsApp) y las fechas de examen; la IA pasa los apuntes a limpio y los convierte en flashcards y tests; y un plan de estudio reparte el temario hasta el examen y se reajusta si un día no se cumple.

**Por qué importa:** El estudiante pierde más tiempo buscando y organizando que estudiando, y no hace estudio activo porque crear el material le cuesta demasiado. Generar tarjetas con IA ya lo hacen otros (NotebookLM, Quizlet…); lo diferente es **llevarte hasta el examen**: organización + plan + repetición espaciada + avisos que te ponen a estudiar.

## 🎯 Objetivos
1. Primera versión: de un PDF de Drive o una foto a tarjetas y test en menos de 2 minutos, con repetición espaciada.
2. Plan de estudio automático a partir de la fecha de examen, que se reajusta solo.
3. Plan gratis útil y suscripción de estudiante por debajo de 4 €/mes.

## 📌 Decisiones clave
| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-12-02 | La idea pasa a proyecto, ampliada de "conversor de flashcards" a app de estudio completa | El perfil de usuario pide organización + plan + estudio activo, no solo tarjetas |
| 2026-12-02 | Público: 17-22 años (2.º Bachillerato y universidad), enfoque España (EBAU/PAU, castellano y catalán) | Los rivales son genéricos y en inglés |
| 2026-12-02 | Drive con el selector oficial de Google (el estudiante elige los archivos) | Sin auditorías de Google y más privado |
| 2026-12-02 | Correo del profe por una dirección de reenvío propia, no leyendo Gmail | Leer Gmail obliga a una auditoría de seguridad anual de miles de euros |
| 2026-12-02 | WhatsApp, fuera por ahora | Decisión de Ismael: no es prioritario; WhatsApp además no deja leer grupos desde otras apps |
| 2026-12-02 | Fuera de la primera versión: escritura a mano, bloqueo del móvil, Classroom | Caros de hacer y otras apps ya los cubren |
| 2026-12-02 | Diferencia frente a NotebookLM/Quizlet: "te lleva hasta el examen" (plan + repaso + avisos) y enfoque España | Generar tarjetas con IA ya no diferencia |
| 2026-12-02 | Precio: gratis + ~3,99 €/mes estudiante + pase de exámenes ~6 € | Aprobado por Ismael; a validar con estudiantes |
| 2026-12-02 | Primera versión con 9 pantallas: Primer minuto, Hoy, Asignatura, Añadir material, Apunte limpio + tutor, Tarjetas y test creados, Repaso, Examen y plan, Modo foco | Cubren todos los requisitos 🟢 |

## ✅ Próximos pasos
- [x] Identificar requisitos a partir del perfil de usuario → [[requisitos-app-estudio]] (2026-12-02)
- [x] Revisar la lista de requisitos y marcar si cambia alguna prioridad (2026-12-02)
- [x] Proponer las pantallas de la primera versión (2026-12-02): https://claude.ai/artifact/119TXwmCVyakEx2hEQTmRR
- [ ] Revisar las pantallas y pedir cambios
- [ ] Hablar con 5-10 estudiantes (amigos, hermanos, compañeros) y validar los 3 dolores principales
- [ ] Probar NotebookLM y Quizlet una tarde para ver qué hacen bien y qué falta
- [ ] Ponerle nombre a la app (en las pantallas aparece como [Nombre])
- [ ] Construir la primera versión (solo requisitos 🟢)

## 🔗 Relacionado
- Notas: [[conversor-apuntes-flashcards]] (idea original) · [[inicio]]
- Personas: 
- Research: [[requisitos-app-estudio]]

---
#proyecto #estado/activo #prioridad/media #tema/educacion
