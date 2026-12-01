---
fecha: 2026-12-01
version: 0.1
estado: borrador de diseño + prototipo de la escena 1
---
# Quijada, Quesada o Quejana — Documento de diseño

> Juego de rol narrativo sin combate sobre *Don Quijote de la Mancha*. Toma de [[analisis-disco-elysium|Disco Elysium]] solo la **estructura** (diálogo como forma principal de juego, voces interiores, tiradas cuyos fallos narran, ideas que se interiorizan); todo lo demás —nombres, textos, interfaz, arte y reglas concretas— es propio.

> [!info] Cómo leer las citas
> - Texto entre «comillas latinas» con referencia **(I, 7)** = cita literal de Cervantes (I = Primera parte, 1605; II = Segunda parte, 1615; número = capítulo).
> - **(paráfrasis de I, 25)** = idea de Cervantes contada con otras palabras, porque no garantizo la frase exacta.
> - Todo lo demás es texto original de este proyecto.

**Decisiones tomadas sin consultar** (ninguna cambia radicalmente el proyecto; todas son reversibles):
1. Proyecto **nuevo y separado** del juego anterior (`EL-INGENIOSO-HIDALGO`), dentro de la bóveda: `proyectos/rpg-narrativo-quijote/`.
2. Título provisional: **Quijada, Quesada o Quejana**.
3. Premisa elegida: **B, «El aposento tapiado»** (ver §1.2).
4. Tecnología: HTML + CSS + JavaScript sin librerías, que se abre con doble clic.
5. Tiradas con **baraja española** en lugar de dados.

---

# a) Documento de diseño

## 1. Concepto y premisa

### 1.1 Tono general
Tragicomedia de la lectura. Ternura y burla a partes iguales, como en Cervantes: el juego se ríe del hidalgo **y** se pone de su parte. Nunca se burla de su sufrimiento; se burla de la distancia entre lo que lee y lo que hay. Y deja abierta la pregunta incómoda: ¿quién decide qué es «lo que hay»?

**Ideas clave:** ficción y realidad; la locura como forma de lectura; leer como evasión y como identidad; qué significa vivir «según los libros»… y qué significa saber que vives *dentro* de uno.

### 1.2 Tres premisas

| | Premisa | A favor | En contra |
|---|---|---|---|
| **A. El manuscrito de Toledo** | Un joven morisco traductor del Alcaná de Toledo (I, 9) encuentra el cartapacio de Cide Hamete y, al traducirlo, descubre que el hidalgo sigue vivo y que el texto cambia con lo que él decide. | Metaficción muy rica; protagonista nuevo. | El Quijote queda como personaje secundario; se pierde la mente del hidalgo, que es el corazón del sistema de voces. |
| **B. El aposento tapiado** ✅ | Entre I, 6 e I, 7: el hidalgo despierta tras su primera salida, molido a palos, y la puerta de su biblioteca ha desaparecido. Le dicen que fue un encantador. Su «caso» es averiguar qué pasó con sus libros… y con su nombre, que ni el propio libro sabe (I, 1: Quijada, Quesada o Quejana). | Amnesia y misterio *dentro* del canon; las voces interiores encajan con la locura lectora; cada pista se puede leer de dos maneras (eje realidad/fantasía). | Exige mucho cuidado para no repetir episodios: hay que reinterpretarlos. |
| **C. Avellaneda** | El hidalgo descubre que circula un falso Quijote (el apócrifo de 1614) y sale a desmentirlo. | Tema de autoría e identidad muy actual. | Requiere que el jugador conozca la historia editorial; arranque poco accesible. |

**Elegida: B.** Es la única que convierte la pregunta del juego en el propio sistema: *el caso a investigar es la lectura misma*. La pared encalada es una pista doble —cal fresca y paleta de barbero, o firma de un encantador— y el jugador decide cómo leerla. Además respeta los episodios conocidos pero permite reinterpretarlos, porque el hidalgo los vive con la sospecha de que ya están escritos. De A conserva al traductor morisco como personaje; de C, el final secreto «Avellaneda».

### 1.3 Premisa final
> Un hidalgo de unos cincuenta años despierta tras dos días en cama. La puerta de su aposento de libros es ahora una pared blanca. El ama dice que fue un encantador; la cal está fresca; hay una bacía de barbero en el suelo. El hidalgo no recuerda bien su nombre y empieza a sospechar algo peor: que alguien está escribiendo su vida, y que el final ya existe. Sale a la Mancha a recuperar sus libros, su nombre y la última página de su historia.

## 2. Estructura y mecánicas

### 2.1 Las cinco voces (habilidades)
Cada voz es un personaje dentro de la cabeza del hidalgo: interviene en los diálogos, opina, se equivoca, discute con las demás y se usa para las tiradas. Niveles iniciales de 1 a 5 (13 puntos repartidos según el arquetipo).

| Voz | Lema | Registro | Ve… | Riesgo de tenerla alta |
|---|---|---|---|---|
| **Juicio** | La razón del licenciado | Seco, notarial, frases cortas, enumera. «Anoto.» | Pruebas, contradicciones, cuentas. | Desencanto: puede convencerte de que tu biblioteca nunca existió. |
| **Caballería** | La voz de los libros | Altisonante, generosa, exclamativa; arcaísmos de novela de caballerías. | Gigantes, castillos, doncellas, entuertos. | Ceguera: atacas molinos y prometes rescatar a quien no lo necesita. |
| **Duelos y Quebrantos** | El cuerpo de cincuenta años | Bajo, físico, gruñón; habla de hambre, frío, costillas. Nombre del plato de los sábados (I, 1). | Cansancio, comida, peligro físico. | Pereza y miedo: te recomienda volver a la cama. |
| **Piedad** | La que mira a los ojos | Cálida, segunda persona, preguntas suaves. | Miedo, cariño y cansancio en los demás. | Parálisis: lo entiende todo y no se atreve a nada. |
| **Cronista** | Alguien está escribiendo esto | Irónico, meta, cita capítulos, desconfía del autor. | Que la escena ya está escrita; frases que aún no han pasado. | Inquieta a todos; te aleja de las personas (las ve como personajes). |

**Intervenciones pasivas:** si una voz supera un umbral, habla sola (se marca como *intuición*). **Activas:** aparecen como opción con su tirada.

**Arquetipos iniciales** (implementados): *El lector desvelado* (Caballería 5, Cuerpo 1), *El hidalgo de rocín flaco* (equilibrado), *El vecino bueno* (Piedad 4).

### 2.2 Tiradas con baraja española
- Se roban **dos cartas** de una baraja española de 40 (As = 1 … 7, Sota = 8, Caballo = 9, Rey = 10).
- **Éxito si:** cartas + nivel de la voz + modificadores ≥ dificultad.
- **Dificultades:** Trivial 8 · Fácil 10 · Media 12 · Difícil 14 · Heroica 16 · Imposible para un cuerdo 18.
- **Fortuna:** dos ases fallan siempre («Fortuna adversa»); dos reyes aciertan siempre («Fortuna próspera»). Es un guiño a la Fortuna, tan presente en la obra, y evita el 0 % y el 100 %.
- **Antes de elegir**, el jugador ve la voz, la dificultad y el **porcentaje exacto** (calculado sobre las 1.560 combinaciones de dos cartas); al pasar el ratón, los modificadores («La cal está fresca +2»).
- **Después**, el registro muestra las cartas: *«Juicio (Media 12): Caballo de espadas y 4 de copas = 13, +3 de la voz → 16. Éxito.»*
- **Cada tirada se hace una sola vez.** No se repite con la misma voz: **se reintenta cambiando de lectura**. Si el Juicio fracasa ante el ama, aparece la opción de Piedad («Si la razón no sirve, probar otra cosa: mirar a Antonia»). Es la regla que más refuerza el tema: cuando una forma de leer el mundo falla, hay que probar otra.
- **Los fallos siempre generan contenido nuevo**: escena propia, consecuencia y, a menudo, humor. Ejemplos de la escena 1: fallar Caballería ante la pared = embestirla con el hombro (pierdes Aliento, el ama se asusta y cambia su primera frase); fallar Juicio = dudar de que la biblioteca existiera (pierdes Ilusión y la duda penaliza el careo posterior); fallar Piedad = confundir las lágrimas de tu sobrina con las de una doncella cautiva y jurar liberarla (lo recordará).

### 2.3 Biblioteca interior
Ideas que se **descubren** hablando, examinando o fallando; se **ponen en un anaquel** (3 en el prototipo; más al avanzar), se **leen** durante varias decisiones con un efecto temporal y, al terminar, se **interiorizan** con un efecto permanente. Olvidar una idea interiorizada es **quemarla**, y cuesta 1 de Ilusión: lo mismo que el ama hizo con los libros en el corral.

| # | Idea | Fuente | Mientras se lee | Interiorizada | Relación con el tema |
|---|---|---|---|---|---|
| 1 | La razón de la sinrazón | Feliciano de Silva, citado en I, 1 | Juicio −1 | Caballería +2, Juicio −1; respuestas en prosa caballeresca que desarman a pedantes | La prosa que secó el seso del hidalgo, convertida en arma |
| 2 | El encantador que me persigue | I, 7 (Frestón) | Juicio −1 | Juicio −1, Caballería +1, Velo +1; **cada fallo de Caballería devuelve 1 de Ilusión** ✅ | El consuelo de culpar a un mago: protege el ánimo y ciega |
| 3 | El escrutinio | I, 6 | Caballería −1 | Juicio +2, Caballería −1 | El método del cura: juzgar libros (y personas) |
| 4 | Conjeturas verosímiles | I, 1 | — | Cronista +1; renombrarse en escenas clave | Ni tu nombre es seguro |
| 5 | La pluma ajena | I, 9 (Cide Hamete) | Piedad −1 | Cronista +2, Piedad −1 | Saberse escrito acerca a la verdad y aleja de la gente |
| 6 | El bálsamo de Fierabrás | I, 10; I, 17 | — | Duelos −1; una vez por jornada, Aliento al máximo | La receta de los libros funciona… con vómitos |
| 7 | La sin par | I, 1; I, 13 | Juicio −1 | Caballería +1, Piedad +1; +1 al invocarla; ver a Aldonza mueve el Velo 2 | Amar una idea en lugar de una persona |
| 8 | La edad dorada | I, 11 | — | Piedad +2, Juicio −1 | La utopía como forma de mirar a los humildes |
| 9 | La penitencia de la Peña Pobre | I, 25–26 | Duelos −1 | Duelos −1; cambiar Aliento por Ilusión | Imitar el sufrimiento leído |
| 10 | Yo sé quién soy | I, 5 | — | Caballería +1, Ilusión máx. +1 ✅; inmune a perder Ilusión por burlas | La identidad elegida frente a la impuesta |
| 11 | Baciyelmo | I, 25; I, 44 | Juicio −1, Caballería −1 | Juicio +1, Caballería +1; opciones de «bacía y yelmo»; necesaria para el final Baciyelmo | Sostener dos lecturas a la vez |
| 12 | La libertad, Sancho | II, 58 | — | Piedad +1, Juicio −1; opciones de liberar | La libertad por encima de la ley |
| 13 | El retablo | II, 25–26 | Juicio −1 | Cronista +2, Juicio −1; riesgo de atacar el escenario | No distinguir el teatro de la vida |
| 14 | Refranero | Sancho, toda la obra | — | Duelos +1, Juicio +1, Caballería −1 | La sabiduría de quien no lee |
| 15 | Los nidos de antaño | II, 74 | — | Fija el Velo en 0; abre el final «Alonso Quijano el Bueno» | Renunciar a la ficción |

✅ = ya implementado en el prototipo. En la escena 1 se pueden descubrir 4: *Conjeturas verosímiles*, *El encantador que me persigue*, *La pluma ajena* y *Baciyelmo*.

### 2.4 El Velo: realidad frente a fantasía (eje central)
Una barra de **−5 (Llano)** a **+5 (Encantado)** que mide cómo está leyendo el mundo el hidalgo. No es un medidor de cordura: **ningún extremo es «el bueno»**.

- **Se mueve** con las respuestas marcadas: ✠ *lectura caballeresca* (sube), ⚖ *lectura llana* (baja), ◐ *bacía y yelmo* (no mueve o centra, y suele exigir una tirada difícil de Cronista).
- **Efectos mecánicos:** con +3 o más, Caballería +1 y Juicio −1; con −3 o menos, al revés.
- **Efectos narrativos:** líneas y opciones que solo existen en cada zona del Velo (en la escena 1, la reflexión final de Juicio o de Caballería depende de él); en el juego completo, los personajes se presentan distinto (Maritornes como princesa o como moza agotada; la venta como castillo o como negocio).
- **Efectos visuales:** la página se dora, aparecen capitulares y los dibujos muestran su capa fantástica (la «F» del encantador en la pared, el molino con cara de gigante). En Llano, el grabado pierde color.
- **Consecuencias sociales:** Sancho, el ama, el cura… reaccionan a cómo lees. Encantado: Sancho te sigue por la ínsula pero desconfía; Llano: el cura te trata como a un adulto, pero la aventura se apaga.

### 2.5 Progresión sin combate
- **Folios** (experiencia) por descubrir, comprender o convencer. Cada 4 folios, un «capítulo»: +1 punto de voz o +1 anaquel *(pendiente)*.
- **Confianza** de los personajes (ama, Antonia, Sancho, cura…), que abre o cierra conversaciones.
- **Aliento** (cuerpo) e **Ilusión** (ánimo). Si llegan a cero no hay muerte: hay **desmayo** o **desaliento**, escenas propias en las que alguien te cuida, y se vuelve al punto donde estabas. El castigo es social y narrativo, nunca «fin de partida».
- **Identidad:** el nombre del protagonista, sus ideas interiorizadas y su posición en el Velo son la «build».

### 2.6 La Mancha explorable (7 zonas)

| Zona | Tono | Personajes | Pistas / función | Se abre |
|---|---|---|---|---|
| **1. La aldea** (casa, iglesia, barbería, corral) | Doméstico, asfixiante, cariñoso | Ama, Antonia, cura, maese Nicolás, Teresa Panza | Ceniza de los libros; la bacía; la carta del cura a Sancho | Desde el inicio |
| **2. El Campo de Montiel** (camino) | Abierto, sol, polvo | Andrés y su amo (I, 4), mercaderes, cabreros | Encuentros que se recuerdan; la edad dorada | Al salir de la aldea |
| **3. La venta** (centro de operaciones) | Ruidoso, picaresco, nocturno | Ventero, Maritornes, el traductor morisco, arrieros | El manuscrito que narra tu vida; libros del ventero | Primera noche fuera |
| **4. Los molinos** | Viento, vértigo, épica | Sancho (escena clave) | Prueba central del Velo | Segundo día |
| **5. Sierra Morena** | Salvaje, melancólico | Galeotes, Ginés de Pasamonte, Cardenio | Robo de las últimas páginas; penitencia | Tras los galeotes |
| **6. El Toboso** | Nocturno, silencioso, incómodo | Aldonza Lorenzo, vecinos | Dulcinea frente a Aldonza | Al pedir a Sancho la carta |
| **7. La Cueva de Montesinos** (y el retablo) | Onírico, introspectivo | Las voces encarnadas, maese Pedro | Ver tu propio final; elección final | Acto IV |

Los molinos se asocian popularmente a Campo de Criptana, pero **la novela no nombra el lugar**; el juego tampoco lo hará.

## 3. Narrativa y personajes

### 3.1 Protagonista
- **Nombre:** incierto. Quijada, Quesada o Quejana (I, 1); el jugador elige, o deja que el Cronista lo recuerde. En el final cuerdo será «Alonso Quijano el Bueno» (II, 74).
- **Pasado:** hidalgo pobre que vendió tierras para comprar libros de caballerías (I, 1); unos cincuenta años; amó en silencio a Aldonza Lorenzo (I, 25, paráfrasis).
- **Motivación:** recuperar sus libros y su nombre; después, la última página.
- **Defectos:** orgullo, soledad, incapacidad para distinguir el cariño del cautiverio.
- **Secreto (se revela en el acto IV):** el manuscrito de Cide Hamete existe *y ya contiene su muerte*. El hidalgo lo intuye desde el principio (el Cronista) y la verdadera razón de su salida no es deshacer entuertos, sino **escapar del final escrito**. La pregunta final no es «¿estoy loco?», sino «¿leo la última página o no?».

### 3.2 Compañero: Sancho Panza (reinterpretado)
- **Voz propia:** concreto, refranero, hambriento, desconfiado y tierno. Habla de dinero y de comida; piensa en su familia.
- **Contraste:** donde el hidalgo lee, Sancho escucha; donde el hidalgo ve signos, Sancho ve cosas.
- **Arco propio (nuevo):** el cura le **paga para acompañar al hidalgo y devolverlo a casa** (perdón de una deuda). Sancho es, al principio, un informante. A lo largo del juego descubre que la aventura le cambia más a él que a su amo. Mecánica: dos medidores, *tu confianza en Sancho* y *la de Sancho en ti*. En el acto III, en Sierra Morena, se revela la carta del cura. El jugador decide si lo perdona; Sancho decide si te sigue. Su «ínsula» es la pregunta de qué gobierna de verdad: su vida.
- **Por qué no es una copia:** conserva el papel de contrapunto, pero su motivación (doble agente) y su decisión final son originales.

### 3.3 Personajes secundarios

| Personaje | Motivación | Secreto | Arco | Cambio respecto a la novela |
|---|---|---|---|---|
| **El cura (Pero Pérez)** | Salvar a su amigo | Lee caballerías a escondidas; salvó *Amadís* de la quema por gusto, no por criterio (I, 6) | De carcelero a lector cómplice | Se le da culpa y deseo propio |
| **Maese Nicolás, barbero** | Lealtad al cura | La «bacía/yelmo» es la suya, olvidada al tapiar la puerta | De albañil avergonzado a testigo del baciyelmo | En la novela la bacía es de otro barbero (I, 21); aquí se une al misterio de la pared |
| **El ama** | Cuidar de la casa | Quemó los libros con alivio (I, 7) | Del miedo al permiso | Más voz y contradicción |
| **Antonia Quijana, sobrina** | Que su tío viva | Lee novelas por la noche; teme la cláusula del testamento que la desheredaría si se casa con un lector de caballerías (paráfrasis de II, 74) | De guardiana a heredera que decide qué hacer con las historias | Protagonismo nuevo |
| **Sansón Carrasco** (II, 3) | Curar al hidalgo… y salir en el libro | Ha leído la primera parte y quiere aparecer en la segunda | Manipulador vencido o amigo sincero | Su vanidad es de lector |
| **Maritornes** (I, 16) | Ahorrar para irse | Cuida los libros del ventero (I, 32) y los lee | De figura cómica a lectora con historia propia | Dignidad y deseo |
| **El ventero** (I, 2–3) | Que paguen | Pícaro retirado (I, 3) | Primer personaje que *juega* a sabiendas la ficción del hidalgo | Cómplice consciente |
| **Ginés de Pasamonte / maese Pedro** (I, 22; II, 25–27) | Libertad y autoría | Escribe su vida, inacabada porque su vida no ha acabado (I, 22); roba las últimas páginas del hidalgo | Autor rival: representa tu final en un retablo | Une los dos episodios en un arco |
| **Aldonza Lorenzo / Dulcinea** | Ser vista como es | Sabe desde hace años que el hidalgo la mira | Rechaza o acepta ser personaje | Habla por sí misma |
| **Andrés** (I, 4; I, 31) | Cobrar y no ser azotado | Tu ayuda empeoró las cosas | Te pide cuentas en el acto II | Consecuencia diferida del acto I |
| **Yusuf, el traductor morisco** (original) | Vender su traducción | Añade cosas al manuscrito: es un narrador poco fiable de carne y hueso | Aliado o adversario del Cronista | Personaje nuevo inspirado en I, 9; trato cuidadoso del contexto morisco |
| **Teresa Panza** | Que Sancho vuelva con dinero | Sabe lo del trato con el cura | Juez final de Sancho | Más presencia |

### 3.4 Estructura por actos

**Acto I — El aposento tapiado (la aldea). ✅ Jugable completo (2026-12-01).** Tres escenas encadenadas:
1. **«El aposento tapiado»** (`escena-01-aposento.js`, 33 nodos): la pared, la bacía, el ama. 4 finales; quedarse en la cama detiene la historia.
2. **«El cura y el barbero»** (`escena-02-cura.js`, 27 nodos): confesión o mentira de la pared, la bacía devuelta o convertida en «yelmo» (el barbero cobra la diferencia), el secreto del cura (salvó *Amadís* por gusto; se descubre con Piedad o con Cronista) y un duelo de citas. 4 finales: salir con permiso, como cómplice del cura, huyendo, o quedarse en casa (la historia se detiene).
3. **«El escudero que no sabía leer»** (`escena-03-sancho.js`, 28 nodos): prometer ínsula, salario o la verdad; Teresa Panza y sus monedas nuevas; las alforjas hechas de antemano; la primera noche y **la carta del cura**: el recibo de seis ducados firmado con la cruz de Sancho. 8 finales según qué haces con la carta (pedir cuentas, callar, devolverla, escribir debajo «Leído. Y aun así, vamos», no leerla, quemarla, creerla obra de Frestón…).
*Decisiones:* cómo lees la pared; cómo sales de la sacristía; qué le prometes a Sancho; si lees la carta y qué haces con ella.
*Cambio respecto al diseño (2026-12-01):* la carta **se puede encontrar ya en el acto I**. El acto III conserva el peso: si no la leíste, se revela allí; si la leíste, allí se decide el perdón. Así el jugador elige entre saber y confiar desde la primera noche.

**Acto II — Los caminos de Montiel (camino, venta, molinos).** Andrés y su amo → la venta: Maritornes, el ventero y Yusuf con el manuscrito que narra tu vida *antes* de que ocurra → los molinos (escena de muestra 2).
*Decisiones:* intervenir o no con Andrés (vuelve en el acto II con la cuenta); comprar, robar o dejar el manuscrito; cómo afrontas los molinos.

**Acto III — Sierra Morena y El Toboso.** Galeotes: liberarlos o no; Ginés roba las últimas páginas → penitencia y Cardenio → revelación de la carta del cura → El Toboso: Aldonza.
*Decisiones:* perdonar a Sancho; qué le dices a Aldonza; si persigues a Ginés.

**Acto IV — La cueva y el retablo.** La Cueva de Montesinos: las cinco voces se encarnan y discuten tu vida → el retablo de maese Pedro (escena de muestra 3): Ginés representa tu final → Sansón Carrasco como Caballero de la Blanca Luna (II, 64) → la última página.

### 3.5 Finales

| Final | Condición | Qué pasa |
|---|---|---|
| **Alonso Quijano el Bueno** | Velo ≤ −3, idea *Los nidos de antaño*, lees la última página | Vuelves a casa y renuncias a los libros. Final sereno y triste. Cita final: «Yo fui loco, y ya soy cuerdo» (II, 74). |
| **El caballero que no vuelve** | Velo ≥ +3, no lees la última página | Sales del mapa. El manuscrito sigue en blanco. Si la confianza de Sancho es alta, él escribe el resto; si no, te vas solo. |
| **Baciyelmo** | Velo entre −2 y +2, *Baciyelmo* interiorizada, confianza mutua con Sancho | Lees la última página **y la reescribes**. Reabres tu biblioteca para el pueblo; Antonia lee en voz alta, como en la venta (I, 32). El hidalgo pasa de personaje a lector. |
| **La jaula** | Ilusión agotada varias veces o confianza de Sancho muy baja | El cura y el barbero te devuelven a casa en un carro de bueyes (reinterpretación de I, 46–47). |
| **Avellaneda** (secreto) | Ginés conserva las páginas y Yusuf las vende | Otro escribe un falso tú. El juego termina con la portada del apócrifo (1614). |

El prototipo ya tiene cuatro desenlaces de escena (caballeresco, llano, doble y quedarse en cama), que alimentan estas rutas.

### 3.6 Escenas de muestra

#### Escena 1 — «El aposento tapiado» (jugable)
Completa en `juego/js/datos/es/escena-01-aposento.js`: 33 nodos, 8 tiradas, 4 finales de escena y 22 consecuencias visibles. Recorrido típico:

> **Narrador** — Oscuridad. Huele a sábana vieja, a aceite de candil y a ungüento de romero. Te duele un costado; luego el otro; luego la idea misma de tener costados.
> **Duelos y Quebrantos** — Dos días. Llevas dos días en esta cama, dicen tus riñones…
> **Cronista** *(intuición)* — Detente un momento en esa primera frase. Alguien la ha escrito. Alguien te está escribiendo.
> **Juicio** — Orden. Antes de los entuertos, lo elemental: ¿cómo te llamas?
> 1. «Quijada. Me llamo Quijada.»  2. «Quesada, naturalmente.»  3. «Quejana… creo.»
> 4. [Cronista · Media · %] Los autores no se ponen de acuerdo. Recordar lo que dicen.
>    → *Éxito:* el Cronista recita «Quieren decir que tenía el sobrenombre de Quijada, o Quesada… se llamaba Quejana» (I, 1) y descubres la idea *Conjeturas verosímiles*.
>    → *Fallo:* te salen tres nombres a la vez «como mulas en un puente estrecho»; te quedas sin nombre (y el final lo recuerda).

Después: el corredor y la pared; la bacía (yelmo / prueba / las dos cosas); el ama y su encantador «Muñatón» (paráfrasis de I, 7); el careo, mirar a Antonia o adelantarte a sus frases porque «ya lo has leído»; y la decisión final mientras Sancho silba bajo el ventanuco.

#### Escena 2 — «Los molinos» (acto II, diseño)
*Mañana del segundo día. Velo actual del jugador: variable. Sancho va detrás, en su asno.*

> **Narrador** — El viento llega antes que la vista. Luego, al remontar la loma, aparecen: treinta o cuarenta formas blancas en la llanura, girando despacio.
> **Caballería** — Ahí están. Desaforados gigantes. Míralos mover los brazos, como quien se despereza antes de una batalla.
> **Juicio** — Molinos de viento. Velas de lona sobre aspas de madera. Muelen trigo. Uno de ellos lleva un remiendo azul.
> **Duelos y Quebrantos** — El viento te mete el polvo en los ojos. Y el hombro de ayer aún duele.
> **Cronista** *(intuición)* — Esta escena es famosa. Demasiado famosa. Todo el mundo sabe cómo termina. ¿Tú también?
> *Si Velo ≥ +3, la ilustración muestra caras en los molinos y la línea de Caballería cambia:* **Caballería** — No te lo pregunto: te lo ordeno. Cada brazo, dos leguas.
>
> **Sancho** — ¿Qué gigantes, señor? Aquello son molinos, que los conozco yo de llevar el trigo.
> *(La pregunta de Sancho evoca I, 8: «—¿Qué gigantes? —dijo Sancho Panza.»)*
>
> 1. ✠ «Aquellos que allí ves, de los brazos largos.» Espolear a Rocinante. *(Velo +1; si el Velo es ≥ 3, se ataca sin tirada.)*
> 2. ⚖ [Juicio · Fácil] «Son molinos, Sancho. Ya lo sé.» *(Velo −1. Éxito: el hidalgo describe el remiendo azul y Sancho le mira con un respeto nuevo, confianza de Sancho +1. Fallo: lo dice, pero la mano sigue apretando la lanza; Caballería protesta y pierdes 1 de Ilusión.)*
> 3. ◐ [Cronista · Heroica] «Son molinos. Y también gigantes. Y voy a cargar igual, porque esta escena hay que hacerla.» *(Requiere la idea Baciyelmo en el anaquel. Éxito: cargas sabiendo lo que haces; la caída duele igual, pero ganas un folio y Sancho entiende algo de ti. Fallo: dudas a mitad de carga, Rocinante se para y caes de forma ridícula, sin épica.)*
> 4. [Piedad · Media] Mirar a Sancho, no a los molinos. *(Éxito: notas que Sancho tiene miedo **por ti**, y que hay algo que no te cuenta; se abre la pista de la carta del cura. Fallo: crees que tiene miedo de los gigantes y le ordenas que se aparte a rezar.)*
>
> **Si cargas (opciones 1 o 3):**
> **Narrador** — El aspa te recoge con la lanza y todo, te levanta como a un muñeco y te deja caer. Rocinante rueda contigo.
> **Duelos y Quebrantos** — Algo se ha roto. Quizá la lanza. Ojalá la lanza.
> **Sancho** — ¡Válame Dios! ¿No le dije yo a vuestra merced que mirase bien lo que hacía?
> *Si la idea «El encantador que me persigue» está interiorizada:* **Caballería** — Frestón los ha convertido en molinos en el último instante. Para robarme la gloria. *(Recuperas 1 de Ilusión.)*
> *Si no:* **Juicio** — Ahora ya sabes lo que pesa un aspa. Anótalo.
> 1. [Duelos y Quebrantos · Media] Levantarte solo. *(Éxito: orgullo intacto. Fallo: Sancho te levanta; confianza +1, Aliento −1.)*
> 2. «Sancho, ¿lo has visto? ¿Has visto cómo se transformaban?» *(Sancho miente o no según su confianza: primera grieta en su papel de informante.)*

#### Escena 3 — «El retablo de maese Pedro» (acto IV, diseño)
*Una venta. Maese Pedro —que es Ginés de Pasamonte con un parche en el ojo— presenta su retablo. Un muchacho narra. El hidalgo reconoce la historia: es la suya, sacada de las páginas robadas.*

> **Narrador** — Las candelas iluminan un castillo de cartón. Sale un muñeco flaco, con lanza y una bacía por yelmo. El público se ríe. Tú no.
> **Muchacho (trujamán)** — Veis aquí, señores, al famoso hidalgo de la Mancha, que de tanto leer perdió el juicio, y que ahora va a encontrar, en esta misma venta, el fin de sus días…
> **Cronista** — Son tus últimas páginas. Las que Ginés robó en Sierra Morena. Está a punto de representar tu muerte delante de veinte arrieros.
> **Caballería** — ¡Es un encantamiento! ¡Te están matando en efigie! ¡Desenvaina!
> **Juicio** — Son muñecos de pasta. Y él es Ginés. Lo sé por la forma en que cuenta el dinero.
> **Piedad** — Mira al muchacho. Lee de memoria y le tiembla la voz. No sabe lo que está contando.
>
> 1. ✠ Desenvainar y destrozar el retablo. *(Si la idea «El retablo» está interiorizada y el Velo ≥ 3, esta opción se impone salvo que superes [Juicio · Difícil]. Consecuencia: el final escrito queda roto en pedazos de pasta; maese Pedro exige pago (como en II, 26, paráfrasis); se cierra el final «Alonso Quijano el Bueno» y se abre «El caballero que no vuelve».)*
> 2. [Cronista · Media] Corregir al muchacho: «Llaneza, muchacho; no te encumbres, que toda afectación es mala» (II, 26). *(Éxito: el muchacho se calla y el público te mira a ti; puedes contar tú el final, que es tanto como reescribirlo (requisito del final Baciyelmo). Fallo: el público se ríe del viejo que discute con un títere; Ilusión −1.)*
> 3. ⚖ [Juicio · Media] «Ginés de Pasamonte. Esas páginas son mías.» *(Éxito: Ginés, desenmascarado, negocia; recuperas las páginas a cambio de dinero o de su libertad. Fallo: Ginés te acusa de loco ante la venta y huye; las páginas acaban en manos de Yusuf → camino al final Avellaneda.)*
> 4. [Piedad · Difícil] Hablarle a Ginés de **su** libro inacabado. *(Recuerda I, 22: escribe una vida que aún no ha terminado. Éxito: Ginés entiende que ambos sois autores sin final; te devuelve las páginas sin pedir nada y se convierte en aliado. Fallo: le hieres el orgullo; triplica el precio.)*
> 5. Salir de la venta sin mirar. *(Sancho se queda dentro y te cuenta después el final… o no.)*

## 4. Dirección de arte y estilo

### 4.1 Estilo visual: «el pliego y el códice»
Un estilo original que alterna dos tratamientos según el Velo:
- **Realidad = pliego de cordel / grabado.** Línea de tinta, sombreado con rayado paralelo, papel crema, sin degradados. Evoca los impresos populares de los siglos XVI y XVII y la tipografía de la primera edición, **sin copiar ninguna estampa concreta**.
- **Fantasía = códice iluminado.** Oro, capitulares, orlas, aureolas y figuras heráldicas que aparecen **encima** del grabado, como si alguien estuviera iluminando el pliego a mano mientras lees.
- **Por qué refuerza el tema:** la locura no se dibuja como deformación, sino como una **segunda capa de lectura** sobre la misma imagen. El molino sigue ahí; el gigante está pintado encima. El jugador ve las dos cosas, que es exactamente lo que el juego le pide.

### 4.2 Paleta

| Color | Hex | Uso |
|---|---|---|
| Papel de pliego | `#f1e6cf` | Fondo |
| Tinta de agallas | `#261c14` | Texto y línea |
| Almagre | `#8f3420` | Duelos y Quebrantos, avisos |
| Añil | `#2c4777` | Juicio |
| Oro de códice | `#7a5208` (texto) / `#d9b45a` (brillo) | Caballería, capa fantástica |
| Salvia | `#3f5f3c` | Piedad |
| Morado de imprenta | `#5a3f6e` | Cronista |

Todas cumplen contraste AA (4,5:1) sobre el papel; el modo de alto contraste cumple AAA (7:1). Comprobado automáticamente.

**Referencias de época** (como ambiente, no para imitar): portadas de imprenta de Juan de la Cuesta (1605), pliegos de cordel, cartografía manchega antigua, códices iluminados medievales que el hidalgo idealiza, la luz cenital de la Mancha.

### 4.3 Personajes principales
- **El hidalgo:** silueta vertical, alargada, casi una letra «I»; armadura de piezas que no casan; la bacía. En capa fantástica: armadura completa dorada y un estandarte.
- **Sancho:** silueta redonda y baja, horizontal, pegada al asno; colores tierra. Nunca tiene capa fantástica… salvo en el final Baciyelmo.
- **Aldonza / Dulcinea:** la única figura cuya capa fantástica es **más pobre** que la real: en el Toboso, el oro no le sienta bien.
- **Retratos:** busto en grabado dentro de un marco ovalado; el marco se dora con el Velo.

### 4.4 Interfaz y tipografía
- **Dos columnas:** a la izquierda, el panel (viñeta, nombre, Velo, Aliento, Ilusión, Folios, voces, biblioteca); a la derecha, el **relato** como una página impresa que crece hacia abajo, con las respuestas numeradas debajo.
- **Voces:** nombre en versalitas con su color y una franja vertical, como una nota al margen.
- **Citas de Cervantes:** en cursiva, sobre fondo dorado muy suave, con la referencia «— Cervantes, I, 1».
- **Tiradas:** en letra de máquina, discretas, como una anotación de contable.
- **Tipografía:** serif humanista de imprenta (Palatino, Book Antiqua, Iowan; en el futuro, una fuente libre como EB Garamond incluida en el proyecto). Opción de letra sin adornos (Verdana / Atkinson Hyperlegible) para quien lo necesite.

### 4.5 Transiciones entre realidad y fantasía
- Al subir el Velo, la capa de oro aparece **por opacidad** en 1,2 s, como tinta que se seca; al bajar, se apaga y el grabado pasa a escala de grises.
- En momentos clave (molinos, retablo), transición de **página que se pasa**: el mismo encuadre en grabado y luego iluminado.
- Con «Reducir animaciones», los cambios son instantáneos.

## 5. Tono y escritura

### 5.1 Guía de estilo
- **Registro:** castellano actual, claro, con **sabor áureo** en el vocabulario, no en la sintaxis. Frases cortas y medias. Nada de «fermosa» en boca del narrador: ese arcaísmo es exclusivo de **Caballería**, que parodia la prosa de los libros.
- **Tratamientos:** «vuestra merced» (respeto), «señor», «tío» (Antonia); el narrador habla de «tú».
- **Humor:** de contraste (lo sublime contra lo físico), nunca de humillación. La voz del cuerpo es el gran recurso cómico.
- **Ironía:** la pone el Cronista y la situación, no el narrador. El narrador es compasivo.
- **Ritmo:** cada nodo, de 3 a 6 líneas. Una voz no habla dos veces seguidas salvo para replicar. Las discusiones entre voces, de dos o tres turnos y con remate.
- **Citas:** máximo una literal por escena importante; siempre marcadas. Si hay duda sobre la letra exacta, se parafrasea y se marca.

### 5.2 Registro por voz (ejemplos propios)
- **Juicio:** «Anoto: el paciente no sabe cómo se llama.»
- **Caballería:** «¡Molido, sí, pero molido en batalla!»
- **Duelos y Quebrantos:** «Eso que ha crujido no era la cal.»
- **Piedad:** «El amor también tapia puertas.»
- **Cronista:** «Acabas de pasar la página antes de tiempo.»

### 5.3 Glosario

| Término | Significado en el juego |
|---|---|
| Aposento | La biblioteca tapiada; símbolo de la mente del hidalgo |
| Bacía / yelmo / baciyelmo | Objeto que acepta dos lecturas; Baciyelmo es también la idea y el final de equilibrio |
| El Velo | Barra Llano–Encantado |
| Lectura caballeresca ✠ / llana ⚖ / bacía y yelmo ◐ | Tipos de respuesta |
| Folio | Unidad de experiencia |
| Anaquel | Hueco para una idea en la biblioteca interior |
| Interiorizar / quemar | Fijar una idea / olvidarla con coste |
| Fortuna próspera / adversa | Dos reyes / dos ases |
| Entuerto | Injusticia que la Caballería quiere enderezar |
| Encantador | Explicación fantástica de lo que sale mal (Frestón) |
| Ínsula | La promesa a Sancho; lo que cada uno quiere gobernar |
| Hidalgo | El protagonista cuando no tiene nombre |
| Trujamán | Narrador del retablo |

### 5.4 Frases clave (para mantener la coherencia)
- «Alguien te está escribiendo.» (Cronista; motivo recurrente)
- «Anoto.» (muletilla de Juicio)
- «¡Encantamiento!» (Caballería ante lo inexplicable)
- «Lo has leído al revés.» (Piedad cuando la Caballería malinterpreta un sentimiento)
- «Fin del capítulo.» (cierre de cada escena, siempre del Cronista)
- «Hoy es sábado. Lo sabes por el estómago.» (Duelos y Quebrantos; vuelve cada sábado de juego)
- «Bacía y yelmo.» (fórmula de la tercera vía)

## 6. Desarrollo técnico

### 6.1 Arquitectura y por qué
**HTML + CSS + JavaScript sin librerías ni compilación.**
- Se abre con **doble clic** en `index.html`, sin servidor ni instalación: ideal para alguien que no programa y para probar en cualquier ordenador.
- Sin dependencias que se queden obsoletas; el código dura años.
- Los scripts son «clásicos» (no módulos) porque los navegadores bloquean los módulos y `fetch` al abrir archivos con doble clic. Por eso los datos JSON van dentro de archivos `.js` como `QQQ.DATOS.escenas["aposento"] = { …JSON… };`: el contenido sigue siendo JSON válido, validable con el esquema.
- Si el proyecto crece, se puede pasar a módulos y a un servidor local sin cambiar los datos.

### 6.2 Separación datos / motor
- **Datos** (`js/datos/es/`): voces, arquetipos, ideas, objetos y escenas. Escribir una escena nueva = escribir un archivo de datos; no hay que tocar el motor.
- **Motor** (`js/motor/`): no sabe nada de la pantalla. Recibe un estado y una elección, y devuelve qué líneas mostrar y adónde ir. Por eso se puede **probar recorriendo todas las ramas** automáticamente.
- **Interfaz** (`js/interfaz/`): solo pinta y recoge clics y teclas. Inserta el texto como texto, nunca como HTML.

### 6.3 Diálogo como grafo JSON
Nodos con `lineas` (condicionables con `si`), `efectos` (la primera vez que se entra), `alVolver` y `opciones`. Cada opción puede llevar `si`, `efectos`, `lectura`, `unaVez` e `ir`, o una `tirada` con `exito`/`fallo` y `modificadores` condicionales. Esquema completo en la sección c).

### 6.4 Guardado
- **Automático** tras cada decisión, en `localStorage` (clave `qqq.partida`), envuelto como `{ version, fecha, estado }`.
- **Versionado:** `Guardado.migrar` aplica migraciones paso a paso (v0 → v1 ya escrita y probada). Una partida de una versión futura se rechaza con aviso.
- **Errores:** si el navegador bloquea el almacenamiento o está lleno, el juego sigue funcionando y avisa; la partida dañada se aparta en `qqq.partida.danada` para no perderla.
- **Plan B:** «Copiar partida como texto» y «Cargar partida desde texto» en Ajustes (formato `QQQ1:` + base64, con tildes y comillas intactas).

### 6.5 Accesibilidad (implementada)
- Texto: 5 tamaños (90–150 %), letra legible sin adornos, fondo liso, alto contraste AAA.
- Ritmo del texto: instantáneo, rápido o pausado; Espacio o clic muestran todo.
- Teclado completo: 1–9 respuestas, B biblioteca, A ajustes, Esc cierra; el foco salta a la primera respuesta (desactivable).
- Lector de pantalla: el relato es una región `role="log"` que se anuncia sola; el Velo es un `meter` con texto («+2: ves el mundo de las dos maneras»); las ilustraciones son decorativas (`aria-hidden`); los errores de guardado usan `role="alert"`.
- Respeta «reducir movimiento» del sistema.
- **«Subtítulos»:** el juego aún no tiene audio; todo el contenido es texto configurable. Si se añade voz, se usarán los mismos ajustes.

### 6.6 Idiomas
Textos de interfaz en `js/i18n/es.js` (función `QQQ.t`); contenido en `js/datos/es/`. Para otro idioma: copiar ambos a `en/`, traducir y cambiar `QQQ.idioma`. Si falta una clave, se usa el castellano.

---

# b) Estructura de archivos

```
proyectos/rpg-narrativo-quijote/
├── documento-de-diseno.md        ← este documento
└── juego/
    ├── index.html                ← abrir con doble clic para jugar
    ├── pruebas.html              ← abrir con doble clic para ejecutar las pruebas
    ├── css/estilos.css           ← aspecto, paleta, modos de accesibilidad
    ├── esquema/dialogo.schema.json   ← formato oficial de una escena
    └── js/
        ├── main.js               ← arranque
        ├── i18n/es.js            ← textos de la interfaz
        ├── datos/es/
        │   ├── voces.js          ← voces, personajes, arquetipos
        │   ├── ideas.js          ← 15 ideas + objetos
        │   ├── escena-01-aposento.js ← acto I, escena 1 (JSON)
        │   ├── escena-02-cura.js     ← acto I, escena 2 (JSON)
        │   └── escena-03-sancho.js   ← acto I, escena 3 (JSON)
        ├── motor/
        │   ├── nucleo.js         ← espacio de nombres, traducción
        │   ├── estado.js         ← partida y voces efectivas
        │   ├── condiciones.js    ← "si" y efectos
        │   ├── tiradas.js        ← baraja española y probabilidades
        │   ├── biblioteca.js     ← biblioteca interior
        │   ├── motor.js          ← recorrido del grafo de diálogo
        │   └── guardado.js       ← localStorage, versiones, exportar
        ├── interfaz/
        │   ├── vinetas.js        ← ilustraciones SVG (grabado + oro)
        │   ├── ajustes.js        ← accesibilidad
        │   └── interfaz.js       ← pantalla, teclado, ventanas
        └── pruebas/pruebas.js    ← 74 pruebas automáticas
```

# c) Esquema JSON del árbol de diálogos (escena 1)

El esquema formal está en `juego/esquema/dialogo.schema.json` (JSON Schema 2020-12). Resumen:

```json
{
  "id": "aposento", "titulo": "El aposento tapiado", "inicio": "despertar",
  "especiales": { "sinIlusion": "desaliento", "sinAliento": "desmayo" },
  "nodos": {
    "pasillo": {
      "vineta": "pasillo",
      "lineas": [
        { "habla": "narrador", "texto": "Al fondo del corredor… hay una pared." },
        { "habla": "narrador", "si": { "flags": ["dormido_de_mas"] }, "texto": "El suelo está limpio. Demasiado limpio." },
        { "habla": "cuerpo", "pasiva": true, "si": { "habilidadMin": { "cuerpo": 3 } }, "texto": "Te tiemblan las piernas." }
      ],
      "alVolver": [ { "habla": "narrador", "texto": "La pared sigue ahí, blanca e indiferente." } ],
      "opciones": [
        { "id": "examinar", "lectura": "llana", "texto": "Examinar la pared…",
          "tirada": { "id": "t_pared", "habilidad": "juicio", "dificultad": 12,
            "modificadores": [ { "si": { "flags": ["oyo_susurros"] }, "valor": 1, "texto": "Oíste hablar de yeso" } ],
            "exito": "pared_juicio_exito", "fallo": "pared_juicio_fallo" } },
        { "id": "bacia", "unaVez": true, "si": { "sinFlags": ["dormido_de_mas"] }, "texto": "Recoger la bacía.", "ir": "bacia" },
        { "id": "ama", "texto": "Llamar al ama.", "ir": "ama" }
      ]
    },
    "fin_doble": { "final": true, "lineas": [ "…" ] }
  },
  "consecuencias": [ { "si": { "objeto": "yelmo" }, "texto": "Llevas puesto el «yelmo»…" } ]
}
```

**Mapa de la escena 1** (simplificado; Obsidian lo dibuja):

```mermaid
flowchart TD
  D[despertar: ¿cómo te llamas?] -->|Quijada / Quesada / Quejana| N[nombre_dicho]
  D -->|Cronista| NE[recuerda: Quejana I,1] --> N
  D -->|Cronista falla| NF[sin nombre] --> N
  N -->|escuchar: Duelos| EX[oye susurros] --> P
  N -->|escuchar falla| EF[duerme de más: pistas barridas] --> P
  N --> C[cama] --> P
  N --> P[pasillo: la pared]
  P -->|Juicio| PJ[cal fresca / duda de la biblioteca]
  P -->|Caballería| PC[la F de Frestón / embiste la pared]
  P --> B[bacía: yelmo / prueba / baciyelmo]
  PJ --> A[ama]
  PC --> A
  P --> A
  A --> AC[el encantador Muñatón]
  A -->|Cronista| CR[«esto ya lo he leído» / pregunta al techo]
  AC -->|Juicio| AJ[confiesa / se cierra]
  AC -->|Piedad| AP[Antonia: por amor / juramento absurdo]
  AC -->|Frestón| DEC
  AJ --> DEC[decisión: Sancho silba fuera]
  AP --> DEC
  CR --> DEC
  DEC --> F1[fin caballeresco]
  DEC --> F2[fin llano]
  DEC --> F3[fin bacía y yelmo]
  DEC --> F4[volver a la cama]
```

# d) Prototipo jugable
En `juego/`. Abrir `index.html` con doble clic. **Acto I completo: 3 escenas encadenadas, 88 nodos, 20 tiradas, 16 finales.** Cada final que continúa muestra el botón «Seguir: «título»»; todo lo decidido (flags, objetos, ideas, Velo, confianza) pasa a la escena siguiente. Un final puede llevar `"siguiente": "<escena>"`; una escena puede llevar `"cierre"` para los finales que detienen la historia. Ids de nodo y de tirada con prefijo por escena (`c_`, `s_`). Incluye además: motor de diálogo, 5 voces con intervenciones pasivas y activas, tiradas con baraja española y probabilidad visible, Velo con efectos visuales y mecánicos, biblioteca interior funcional (4 ideas descubribles), objetos, desmayo/desaliento, guardado automático con versiones y exportación, ajustes de accesibilidad y 4 finales de escena con resumen de consecuencias.

# e) Plan de pruebas

Automatizadas en `juego/pruebas.html` (**74 comprobaciones, todas en verde a 2026-12-01**; antes del acto I completo eran 46).

**Acto encadenado.** Explorar el acto entero de golpe son millones de estados (las escenas se multiplican entre sí). Por eso la escena 1 se explora entera (~220.000 estados por arquetipo) y cada escena siguiente se explora entera desde **semillas**: estados finales de la escena anterior elegidos para que cada condición heredada (flag, objeto, idea, confianza, zona del Velo) aparezca activada y desactivada al menos una vez, más una muestra fija. Hoy: 17 semillas y ~121.000 estados en la escena del cura; 17 y ~34.000 en la de Sancho. Además: ids únicos entre escenas, cadena de escenas coherente, paso de capítulo que conserva lo decidido, e invariantes propios por escena (una sola salida de la sacristía; una sola promesa a Sancho; no se puede «saber el trato» sin haber leído la carta). Se ejecutan con doble clic o sin pantalla (Edge `--headless --dump-dom`).

| Grupo | Qué se comprueba | Cómo |
|---|---|---|
| **Datos** | Inicio y nodos especiales existen; todos los destinos existen; ids de opción únicos; quien habla existe; voces y dificultades válidas; tiradas con el mismo id idénticas; claves de condición y efecto conocidas; ideas y objetos existen; finales sin opciones y no finales con opciones; ningún nodo inalcanzable | Recorrido estático del JSON |
| **Ramificaciones** | **Todas las combinaciones** de decisiones y resultados de tirada (éxito y fallo forzados), para los 3 arquetipos, con y sin ideas en el anaquel: ~220.000 estados por recorrido; sin callejones sin salida, sin errores, sin bucles; se alcanzan los 4 finales; se visitan todos los nodos | Exploración exhaustiva del grafo |
| **Coherencia de flags** | Toda flag consultada se activa en algún sitio; aviso si alguna se activa y nada la lee; al final hay exactamente una «lectura»; no conviven flags contradictorias (el ama confiesa y miente); todos los finales muestran consecuencias | Análisis + invariantes en cada final |
| **Reglas** | Desaliento y desmayo desvían y devuelven al punto exacto; una tirada fallida no se repite con la misma voz pero sí con otra lectura; las pistas cambian la probabilidad del careo (55 % → 85 %); ideas: lectura, interiorización, Velo, quema y límite de anaqueles; extremos del Velo | Pruebas unitarias |
| **Cartas** | Probabilidad decreciente y dentro de [0,1]; dos ases y dos reyes; 20.000 robos reales coinciden con el cálculo (±2 %); nunca se roba dos veces la misma carta | Cálculo + simulación |
| **Guardado** | Guardar/cargar idéntico; migración v0→v1; partida dañada apartada; versión futura rechazada; almacenamiento lleno o bloqueado no rompe nada; exportar/importar con tildes y «» | Almacén simulado |
| **Interfaz** | Partida completa solo con teclado (primera opción y última opción); «Continuar» restaura el relato; colocar una idea desde la ventana | Juego real montado en la página |
| **Accesibilidad** | Contraste AA en modo normal y AAA en alto contraste (todas las voces sobre ambos fondos); `role=log`, botones con nombre accesible, Velo con texto; teclas B/A/Esc; foco en la primera respuesta; tamaño, contraste, letra y animaciones se aplican | Cálculo WCAG + DOM |

**Pruebas manuales pendientes** (no automatizables del todo):
- Lector de pantalla real (NVDA en Windows): que el relato se lea en orden y sin repeticiones.
- Navegadores: Edge y Chrome probados; falta Firefox y Safari (atención a `<dialog>`).
- Móvil: maqueta en una columna (por debajo de 760 px) sin probar en dispositivo real.
- Lectura en voz alta de todas las líneas para revisar ritmo y erratas.
- Revisión filológica de las 5 citas por alguien con una edición crítica delante (p. ej. la de Francisco Rico).

# f) Siguientes pasos (priorizados)

1. **Probar la escena 1 con 3–5 personas** y anotar dónde se pierden y qué ramas no ven. Ajustar dificultades.
2. **Revisión filológica** de las citas y de dos datos marcados como dudosos: que el sabio Frestón (o Fristón) es el supuesto autor de *Don Belianís de Grecia*, y la lectura exacta «Quejana» / «verosímiles» de I, 1 según la edición de referencia.
3. **Progresión por folios**: subir de capítulo cada 4 folios (+1 voz o +1 anaquel), con pantalla propia.
4. ~~Escena 2: el cura y el barbero, y escena 3: reclutar a Sancho~~ ✅ hechas (2026-12-01). Pendiente de ellas: mostrar la **confianza** (hoy solo se ve en las consecuencias) y el medidor doble con Sancho.
4b. **Acto II**: Andrés, la venta (Maritornes, ventero, Yusuf y el manuscrito) y los molinos (escena de muestra 2, ya diseñada).
5. **Validación del esquema** dentro de las pruebas (hoy se validan claves y referencias, no el esquema completo).
6. **Mapa de la Mancha** con las 7 zonas y desbloqueos por información y confianza.
7. **Aplicar los efectos «especiales» pendientes** de las ideas (bálsamo, penitencia, la sin par, retablo, conjeturas).
8. **Arte definitivo:** retratos en grabado con marco que se dora; tipografía libre incluida (EB Garamond); transición de «página que se pasa».
9. **Escenas de muestra 2 y 3 (molinos y retablo)** pasadas a datos jugables.
10. **Sonido y voz** opcionales, con subtítulos usando los ajustes actuales.
11. **Segundo idioma** (inglés) para validar la separación de textos.
12. **Publicar en GitHub Pages** para jugar desde el móvil sin descargar nada.

## Coherencia mecánica ↔ tema

| Mecánica | Cómo refuerza el tema | Riesgo | Alternativa si falla |
|---|---|---|---|
| Voces | La locura como conversación interior, no como estado | Ruido: demasiadas voces | Limitar a 2 intervenciones de voz por nodo |
| Tiradas con baraja | La Fortuna cervantina; cartas = juego de venta | Que parezca casino | Cartas en blanco y negro, sin efectos de apuesta |
| Reintento cambiando de lectura | Cuando una forma de leer falla, se prueba otra | Que el jugador repita siempre con Piedad | Cada lectura alternativa solo existe donde tiene sentido narrativo |
| Biblioteca interior | Lo que lees te cambia; olvidar cuesta (quemar libros) | Efectos pequeños que no se notan | Cada idea abre al menos una opción de diálogo exclusiva |
| El Velo | Ver el mundo de dos maneras; ningún extremo es bueno | Que se convierta en «barra de cordura» | Recompensas exclusivas en los tres tramos y finales para todos |
| Desmayo/desaliento | La fragilidad del hidalgo; alguien le cuida | Que no tenga consecuencias | Contar las veces: alimentan el final «La jaula» |
| Folios | Vivir para ser escrito | Que motive a «farmear» | Solo se ganan con descubrimientos únicos |

## 🔗 Relacionado
- Proyecto: [[rpg-narrativo-quijote]]
- Research: [[analisis-disco-elysium]]
- Juego anterior: [[proyecto-dq]]
- Idea de origen: [[rpg-quijote]]

---
#proyecto #tema/videojuegos #tema/diseno-narrativo #tema/quijote
