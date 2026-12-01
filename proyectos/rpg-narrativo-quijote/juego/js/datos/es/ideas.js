/* Biblioteca interior: 15 ideas. "coste" = decisiones que tarda en leerse.
   "leyendo" e "interiorizada" = modificadores a las voces en cada fase.
   "especial" describe efectos que el motor aún no aplica (ver documento de diseño).
   En el prototipo se pueden descubrir: conjeturas, encantador, pluma_ajena y baciyelmo. */
QQQ.DATOS.ideas = {
  razon_sinrazon: {
    nombre: "La razón de la sinrazón",
    fuente: "Feliciano de Silva, citado en Quijote I, 1",
    descripcion: "La prosa enrevesada de los libros que más te gustaban. Entenderla te secó el seso; dominarla te da una lengua que desarma a los pedantes.",
    coste: 5, leyendo: { juicio: -1 }, interiorizada: { caballeria: 2, juicio: -1 },
    especial: "Desbloquea respuestas en prosa caballeresca que confunden a bachilleres y licenciados."
  },
  encantador: {
    nombre: "El encantador que me persigue",
    fuente: "Quijote I, 7 (el sabio Frestón)",
    descripcion: "Todo lo que sale mal tiene un culpable: un sabio enemigo que cambia las cosas de sitio. Es un consuelo. Y una trampa.",
    coste: 4, leyendo: { juicio: -1 }, interiorizada: { juicio: -1, caballeria: 1 },
    alInteriorizar: [{ velo: 1 }],
    textoInteriorizada: "Desde ahora, cuando Caballería falle, no perderás ánimo: recuperarás 1 de Ilusión. Ha sido Frestón.",
    especial: "Implementado en el prototipo: los fallos de Caballería devuelven 1 de Ilusión."
  },
  escrutinio: {
    nombre: "El escrutinio",
    fuente: "Quijote I, 6",
    descripcion: "El método del cura: juzgar cada libro por lo que vale, salvar unos y echar otros al fuego. Útil para examinar papeles y personas. Algo frío.",
    coste: 4, leyendo: { caballeria: -1 }, interiorizada: { juicio: 2, caballeria: -1 }
  },
  conjeturas: {
    nombre: "Conjeturas verosímiles",
    fuente: "Quijote I, 1",
    descripcion: "Ni tu nombre es seguro: solo probable. Si tú eres una conjetura, los demás también. Eso da cierta libertad.",
    coste: 3, leyendo: {}, interiorizada: { cronista: 1 },
    textoInteriorizada: "Cronista +1. Podrás cambiar tu nombre en los momentos clave de la historia.",
    especial: "Permite renombrarse en escenas clave (pendiente)."
  },
  pluma_ajena: {
    nombre: "La pluma ajena",
    fuente: "Quijote I, 9 (el manuscrito de Cide Hamete Benengeli)",
    descripcion: "Alguien escribe tu vida en otra lengua, y otro la traduce, y quizá añade cosas. Ver a la gente como personajes te ayuda a anticiparla y te aleja de ella.",
    coste: 4, leyendo: { piedad: -1 }, interiorizada: { cronista: 2, piedad: -1 },
    textoInteriorizada: "Cronista +2, Piedad −1. Ves las costuras del mundo… y a veces solo las costuras."
  },
  balsamo: {
    nombre: "El bálsamo de Fierabrás",
    fuente: "Quijote I, 10 y I, 17",
    descripcion: "La receta milagrosa que todo lo cura. Funciona, más o menos, si no te importa vomitar el alma.",
    coste: 3, leyendo: {}, interiorizada: { cuerpo: -1 },
    especial: "Una vez por jornada, recupera todo el Aliento (pendiente)."
  },
  dulcinea: {
    nombre: "La sin par",
    fuente: "Quijote I, 1 e I, 13",
    descripcion: "Una dama a quien dedicar cada hazaña. Que exista o no es lo de menos… hasta que la ves.",
    coste: 5, leyendo: { juicio: -1 }, interiorizada: { caballeria: 1, piedad: 1 },
    especial: "+1 a cualquier tirada en la que la invoques. Al ver a Aldonza real, el Velo se mueve 2 puntos (pendiente)."
  },
  edad_dorada: {
    nombre: "La edad dorada",
    fuente: "Quijote I, 11 (discurso a los cabreros)",
    descripcion: "Hubo un tiempo en que nadie decía «tuyo» ni «mío». Pensarlo te acerca a los humildes y te enfrenta a los poderosos.",
    coste: 4, leyendo: {}, interiorizada: { piedad: 2, juicio: -1 }
  },
  penitencia: {
    nombre: "La penitencia de la Peña Pobre",
    fuente: "Quijote I, 25–26",
    descripcion: "Amadís, desdeñado, se retiró a hacer penitencia. Imitarlo duele, pero ordena el alma.",
    coste: 4, leyendo: { cuerpo: -1 }, interiorizada: { cuerpo: -1 },
    especial: "Permite cambiar Aliento por Ilusión (pendiente)."
  },
  yo_se: {
    nombre: "Yo sé quién soy",
    fuente: "Quijote I, 5",
    descripcion: "Lo dijiste molido en el camino y lo sostienes ahora: puedes ser todos los héroes que has leído. Nadie te quita eso a burlas.",
    coste: 5, leyendo: {}, interiorizada: { caballeria: 1 },
    textoInteriorizada: "Tu Ilusión máxima sube en 1.",
    especial: "Inmunidad a perder Ilusión por burlas (pendiente)."
  },
  baciyelmo: {
    nombre: "Baciyelmo",
    fuente: "Quijote I, 25 e I, 44",
    descripcion: "Lo que a uno le parece bacía, a otro yelmo. No eliges: sostienes las dos cosas. Es la idea más difícil del juego, y la que abre su final más raro.",
    coste: 5, leyendo: { juicio: -1, caballeria: -1 }, interiorizada: { juicio: 1, caballeria: 1 },
    textoInteriorizada: "Juicio +1 y Caballería +1. Se abren respuestas de «bacía y yelmo» que no son ni locas ni cuerdas.",
    especial: "Necesaria para el final «Baciyelmo»."
  },
  libertad: {
    nombre: "La libertad, Sancho",
    fuente: "Quijote II, 58",
    descripcion: "De todos los dones del cielo, el más precioso. Te empuja a soltar a quien está atado, aunque la ley diga otra cosa.",
    coste: 4, leyendo: {}, interiorizada: { piedad: 1, juicio: -1 },
    especial: "Desbloquea opciones de liberar (galeotes, Andrés)."
  },
  retablo: {
    nombre: "El retablo",
    fuente: "Quijote II, 25–26",
    descripcion: "Los muñecos parecen moros de verdad. Distinguir el teatro de la vida se vuelve un esfuerzo.",
    coste: 3, leyendo: { juicio: -1 }, interiorizada: { cronista: 2, juicio: -1 },
    especial: "Con el Velo en 3 o más, tirada de Juicio para no atacar el escenario (pendiente)."
  },
  refranes: {
    nombre: "Refranero",
    fuente: "Aprendido de Sancho (toda la obra)",
    descripcion: "Más vale un refrán a tiempo que un libro entero. La sabiduría del pueblo, que no sabe leer pero sabe vivir.",
    coste: 3, leyendo: {}, interiorizada: { cuerpo: 1, juicio: 1, caballeria: -1 }
  },
  nidos: {
    nombre: "Los nidos de antaño",
    fuente: "Quijote II, 74",
    descripcion: "En los nidos de antaño no hay pájaros hogaño. Solo se descubre al final. Interiorizarla fija el Velo en cero.",
    coste: 2, leyendo: {}, interiorizada: {},
    especial: "Abre el final «Alonso Quijano el Bueno» (pendiente)."
  }
};

/* Objetos que se pueden llevar. */
QQQ.DATOS.objetos = {
  yelmo: { nombre: "El yelmo (que es una bacía)", descripcion: "Te lo has puesto. Te queda grande.", mods: { caballeria: 1 } },
  bacia: { nombre: "La bacía de maese Nicolás", descripcion: "Latón, yeso y jabón. Una prueba.", mods: {} },
  baciyelmo: { nombre: "El baciyelmo", descripcion: "Bacía y yelmo a la vez. Depende de quién mire.", mods: { cronista: 1 } },
  amadis: { nombre: "Amadís de Gaula (chamuscado)", descripcion: "El libro que el cura salvó del fuego. Pesa como un ladrillo de tu pared.", mods: { caballeria: 1 } },
  carta: { nombre: "La carta del cura", descripcion: "Seis ducados, una fecha de vuelta y la cruz de Sancho.", mods: {} }
};
