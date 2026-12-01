/* Escena 1: «El aposento tapiado».
   Situada entre los capítulos 6 y 7 de la Primera parte: tras el escrutinio de la
   biblioteca, el hidalgo despierta y encuentra tapiada la puerta de sus libros.
   Todo lo que va entre QQQ.DATOS.escenas[...] = y el punto y coma final es JSON
   válido y sigue el esquema de esquema/dialogo.schema.json.
   Las citas literales de Cervantes llevan "cita": "I, n"; las paráfrasis, "paráfrasis de …". */
QQQ.DATOS.escenas["aposento"] = {
  "id": "aposento",
  "titulo": "El aposento tapiado",
  "inicio": "despertar",
  "cierre": "Aquí se detiene esta historia: el hidalgo no sale de casa. Empieza de nuevo para leerla de otra manera.",
  "especiales": { "sinIlusion": "desaliento", "sinAliento": "desmayo" },
  "nodos": {

    "despertar": {
      "vineta": "alcoba",
      "lineas": [
        { "habla": "narrador", "texto": "Oscuridad. Huele a sábana vieja, a aceite de candil y a ungüento de romero. Te duele un costado; luego el otro; luego la idea misma de tener costados." },
        { "habla": "cuerpo", "texto": "Dos días. Llevas dos días en esta cama, dicen tus riñones, que llevan la cuenta mejor que tú. Un mozo de mulas te molió a palos en el camino y un vecino te trajo a casa atravesado sobre su jumento." },
        { "habla": "caballeria", "texto": "¡Molido, sí, pero molido en batalla! No hay deshonra en caer, sino en quedarse caído. Arriba: el mundo está lleno de entuertos y nadie los conoce mejor que tú." },
        { "habla": "cronista", "pasiva": true, "si": { "habilidadMin": { "cronista": 3 } }, "texto": "Detente un momento en esa primera frase: «Oscuridad. Huele a sábana vieja…». Alguien la ha escrito. Alguien te está escribiendo." },
        { "habla": "juicio", "texto": "Orden. Antes de los entuertos, lo elemental: ¿cómo te llamas?" }
      ],
      "opciones": [
        { "id": "quijada", "texto": "«Quijada. Me llamo Quijada.»", "efectos": [{ "nombre": "Quijada" }], "ir": "nombre_dicho" },
        { "id": "quesada", "texto": "«Quesada, naturalmente.»", "efectos": [{ "nombre": "Quesada" }], "ir": "nombre_dicho" },
        { "id": "quejana", "texto": "«Quejana… creo.»", "efectos": [{ "nombre": "Quejana" }], "ir": "nombre_dicho" },
        { "id": "recordar", "texto": "Los autores no se ponen de acuerdo. Recordar lo que dicen.",
          "tirada": { "id": "t_nombre", "habilidad": "cronista", "dificultad": 12, "exito": "nombre_cronista_exito", "fallo": "nombre_cronista_fallo" } }
      ]
    },

    "nombre_cronista_exito": {
      "efectos": [{ "nombre": "Quejana" }, { "idea": "conjeturas" }, { "folio": 1 }],
      "lineas": [
        { "habla": "cronista", "texto": "Te acuerdas de lo que dicen. No de tu vida: de lo que dicen de ella." },
        { "habla": "cronista", "cita": "I, 1", "texto": "«Quieren decir que tenía el sobrenombre de Quijada, o Quesada, que en esto hay alguna diferencia en los autores que deste caso escriben, aunque por conjeturas verosímiles se deja entender que se llamaba Quejana.»" },
        { "habla": "juicio", "texto": "«Conjeturas verosímiles». Ni siquiera tu nombre es seguro: es probable. Lo anoto." }
      ],
      "opciones": [
        { "id": "seguir", "texto": "Quedarte con «Quejana», a falta de algo mejor.", "ir": "nombre_dicho" }
      ]
    },

    "nombre_cronista_fallo": {
      "efectos": [{ "poner": "sin_nombre" }, { "ilusion": -1 }],
      "lineas": [
        { "habla": "narrador", "texto": "Abres la boca para decir tu nombre y salen tres a la vez, atropellados, pisándose como mulas en un puente estrecho." },
        { "habla": "cronista", "texto": "Quijada-Quesada-Quejana. Y detrás asoma un cuarto que no reconoces. En esta historia hay más autores que hidalgos." },
        { "habla": "caballeria", "texto": "¡Qué importa el nombre de la cuna! Un caballero se gana el suyo. Ya lo elegiremos cuando lo merezcamos." },
        { "habla": "juicio", "texto": "Anoto: el paciente no sabe cómo se llama. Mala señal para un hombre que pretende enderezar el mundo." }
      ],
      "opciones": [
        { "id": "seguir", "texto": "Dejar el nombre para más tarde.", "ir": "nombre_dicho" }
      ]
    },

    "nombre_dicho": {
      "vineta": "alcoba",
      "lineas": [
        { "habla": "narrador", "si": { "sinFlags": ["sin_nombre"] }, "texto": "«{nombre}», dices en voz alta. El nombre se queda flotando en la alcoba, sin acabar de posarse en nada." },
        { "habla": "narrador", "si": { "flags": ["sin_nombre"] }, "texto": "Te quedas sin nombre, como una carta sin firma. Nadie viene a reclamarla." },
        { "habla": "cuerpo", "cita": "I, 1", "texto": "«Una olla de algo más vaca que carnero, salpicón las más noches, duelos y quebrantos los sábados, lentejas los viernes…»" },
        { "habla": "cuerpo", "texto": "Y hoy es sábado. Lo sabes por el estómago, que tiene mejor memoria que la cabeza." },
        { "habla": "caballeria", "texto": "Y más allá del estómago, señor: tus libros. Al fondo del corredor. Amadís te espera donde lo dejaste." }
      ],
      "opciones": [
        { "id": "levantarse", "texto": "Levantarte e ir a tus libros.", "ir": "pasillo" },
        { "id": "escuchar", "texto": "Quedarte quieto. Escuchar la casa.",
          "tirada": { "id": "t_escuchar", "habilidad": "cuerpo", "dificultad": 10, "exito": "escuchar_exito", "fallo": "escuchar_fallo" } },
        { "id": "manta", "unaVez": true, "texto": "Taparte hasta las orejas y no salir nunca.", "ir": "cama_siempre" }
      ]
    },

    "cama_siempre": {
      "lineas": [
        { "habla": "narrador", "texto": "Te subes la manta hasta la nariz. Fuera de la manta está el mundo; dentro, solo tu aliento y el olor a romero." },
        { "habla": "piedad", "texto": "Al otro lado de la puerta alguien ha pasado dos noches en vela por ti. Se nota en cómo camina: despacio, para no despertarte." },
        { "habla": "caballeria", "texto": "¿Esto eres? ¿Un bulto bajo una manta? Ningún libro empieza así… o, si empieza, no lo lee nadie." },
        { "habla": "cronista", "pasiva": true, "si": { "habilidadMin": { "cronista": 2 } }, "texto": "Falso: muchos libros empiezan así. Pero casi ninguno sigue así." }
      ],
      "opciones": [
        { "id": "levantarse", "texto": "Está bien. Levantarte.", "ir": "pasillo" },
        { "id": "escuchar", "texto": "Quedarte quieto, al menos, y escuchar la casa.",
          "tirada": { "id": "t_escuchar", "habilidad": "cuerpo", "dificultad": 10, "exito": "escuchar_exito", "fallo": "escuchar_fallo" } }
      ]
    },

    "escuchar_exito": {
      "efectos": [{ "poner": "oyo_susurros" }, { "folio": 1 }],
      "lineas": [
        { "habla": "narrador", "texto": "Cierras los ojos. La casa respira: la viga que cruje, el gato en la cocina, el agua que hierve. Y dos voces bajas detrás de la puerta." },
        { "habla": "ama", "texto": "…que no se entere, Antonia. El señor cura lo dijo bien claro: un encantador, y punto." },
        { "habla": "antonia", "texto": "¿Y si pregunta por el yeso? Maese Nicolás se dejó…" },
        { "habla": "ama", "texto": "Calla, que te oye." },
        { "habla": "juicio", "texto": "Un cura, un encantador «y punto» y un barbero que se deja cosas. Esto no es un misterio: es una conspiración de vecinos." },
        { "habla": "caballeria", "texto": "O un encantador muy hábil, que hace hablar a las criadas para confundirte. Los sabios enemigos son así." }
      ],
      "opciones": [
        { "id": "levantarse", "texto": "Levantarte e ir al corredor.", "ir": "pasillo" }
      ]
    },

    "escuchar_fallo": {
      "efectos": [{ "aliento": 1 }, { "poner": "dormido_de_mas" }],
      "lineas": [
        { "habla": "narrador", "texto": "Escuchas la casa con tanta atención que la casa te arrulla. Te duermes." },
        { "habla": "narrador", "texto": "Sueñas con un gigante de cuatro brazos que barre un corredor con mucho cuidado, como quien borra una página." },
        { "habla": "cuerpo", "texto": "Has descansado, eso sí. Las costillas te lo agradecen." },
        { "habla": "juicio", "texto": "Y el gigante del sueño ha tenido toda la mañana para recoger lo que hubiera que recoger. Mal negocio." }
      ],
      "opciones": [
        { "id": "levantarse", "texto": "Despertar de verdad e ir al corredor.", "ir": "pasillo" }
      ]
    },

    "pasillo": {
      "vineta": "pasillo",
      "lineas": [
        { "habla": "narrador", "texto": "Al fondo del corredor, donde estaba la puerta de tu aposento de libros, hay una pared. Lisa, blanca, recién encalada. Como si la casa hubiera cerrado un ojo." },
        { "habla": "caballeria", "texto": "¡Encantamiento! Esto es obra de un sabio enemigo, de esos que borran puertas con un soplo y cambian castillos de sitio." },
        { "habla": "juicio", "texto": "Huele a cal. La cal fresca huele exactamente así." },
        { "habla": "narrador", "si": { "sinFlags": ["dormido_de_mas"] }, "texto": "En el suelo, junto al rodapié, alguien ha olvidado una paleta de albañil y una bacía de latón con restos de yeso." },
        { "habla": "narrador", "si": { "flags": ["dormido_de_mas"] }, "texto": "El suelo está limpio. Recién barrido. Demasiado limpio." },
        { "habla": "cuerpo", "pasiva": true, "si": { "habilidadMin": { "cuerpo": 3 } }, "texto": "Te tiemblan las piernas. Estás de pie por pura terquedad." }
      ],
      "alVolver": [
        { "habla": "narrador", "texto": "La pared sigue ahí, blanca e indiferente." }
      ],
      "opciones": [
        { "id": "examinar", "lectura": "llana", "texto": "Examinar la pared como un escribano examina un testamento.",
          "tirada": { "id": "t_pared", "habilidad": "juicio", "dificultad": 12,
            "modificadores": [{ "si": { "flags": ["oyo_susurros"] }, "valor": 1, "texto": "Oíste hablar de yeso" }],
            "exito": "pared_juicio_exito", "fallo": "pared_juicio_fallo" } },
        { "id": "senal", "lectura": "caballeresca", "texto": "Buscar en la pared la firma del encantador.",
          "tirada": { "id": "t_senal", "habilidad": "caballeria", "dificultad": 12, "exito": "pared_caba_exito", "fallo": "pared_caba_fallo" } },
        { "id": "bacia", "unaVez": true, "si": { "sinFlags": ["dormido_de_mas"] }, "texto": "Recoger la bacía.", "ir": "bacia" },
        { "id": "tocar", "unaVez": true, "texto": "Apoyar la mano en la pared.", "ir": "tocar_pared" },
        { "id": "ama", "texto": "Llamar al ama.", "ir": "ama" }
      ]
    },

    "tocar_pared": {
      "lineas": [
        { "habla": "narrador", "texto": "La pared está fría y todavía un poco blanda, como pan a medio cocer." },
        { "habla": "piedad", "texto": "Quien la levantó lo hizo con cuidado. Las esquinas están bien rematadas. Nadie se esmera tanto para hacerte daño." },
        { "habla": "caballeria", "texto": "¡O para engañarte mejor!" }
      ],
      "opciones": [
        { "id": "volver", "texto": "Apartar la mano.", "ir": "pasillo" }
      ]
    },

    "bacia": {
      "lineas": [
        { "habla": "narrador", "texto": "Levantas la bacía. Es de latón, con una muesca en el borde para el cuello de quien se afeita. Dentro, yeso seco y una costra de jabón." },
        { "habla": "caballeria", "texto": "Mírala bien. El brillo, la curva. Esto no es una bacía: es un yelmo. Un yelmo de oro fino, digno de un rey moro." },
        { "habla": "juicio", "texto": "Es la bacía de un barbero. Y en este lugar solo hay un barbero." },
        { "habla": "cronista", "pasiva": true, "si": { "habilidadMin": { "cronista": 3 } }, "texto": "Este objeto va a dar mucho que hablar. Guárdalo." }
      ],
      "opciones": [
        { "id": "yelmo", "lectura": "caballeresca", "texto": "«Es un yelmo.» Ponértelo.", "efectos": [{ "velo": 1 }, { "objeto": "yelmo" }], "ir": "bacia_yelmo" },
        { "id": "prueba", "lectura": "llana", "texto": "«Es la bacía de maese Nicolás.» Guardarla como prueba.", "efectos": [{ "velo": -1 }, { "objeto": "bacia" }, { "poner": "pista_barbero" }], "ir": "bacia_prueba" },
        { "id": "doble", "lectura": "doble", "texto": "«Es las dos cosas.»",
          "tirada": { "id": "t_baciyelmo", "habilidad": "cronista", "dificultad": 14, "exito": "bacia_doble_exito", "fallo": "bacia_doble_fallo" } }
      ]
    },

    "bacia_yelmo": {
      "lineas": [
        { "habla": "narrador", "texto": "Te la encajas en la cabeza. Te queda grande y huele a jabón de barbero. Te sientes más alto." },
        { "habla": "caballeria", "texto": "¡Así se viste un caballero! Que tiemble ahora quien haya tapiado esta puerta." },
        { "habla": "cuerpo", "texto": "Pesa. Y el yeso se te está metiendo en las orejas." }
      ],
      "opciones": [ { "id": "volver", "texto": "Volver a la pared.", "ir": "pasillo" } ]
    },

    "bacia_prueba": {
      "lineas": [
        { "habla": "narrador", "texto": "Te guardas la bacía bajo el brazo, como un alguacil que se lleva el cuerpo del delito." },
        { "habla": "juicio", "texto": "Una bacía con yeso junto a una pared nueva. Si esto fuera un pleito, ya lo tendrías medio ganado." },
        { "habla": "caballeria", "texto": "Qué manera tan triste de mirar un objeto tan hermoso." }
      ],
      "opciones": [ { "id": "volver", "texto": "Volver a la pared.", "ir": "pasillo" } ]
    },

    "bacia_doble_exito": {
      "efectos": [{ "idea": "baciyelmo" }, { "objeto": "baciyelmo" }, { "folio": 1 }],
      "lineas": [
        { "habla": "narrador", "texto": "La sostienes con las dos manos y, por un instante, la ves de las dos maneras a la vez: latón abollado y oro fino; jabón y gloria." },
        { "habla": "cronista", "cita": "paráfrasis de I, 25", "texto": "Lo que a ti te parece bacía de barbero a otro le parecerá yelmo, y a un tercero, otra cosa. Alguien lo dirá mejor más adelante." },
        { "habla": "juicio", "texto": "No me gusta. Pero no encuentro el error." },
        { "habla": "caballeria", "texto": "Tampoco me gusta a mí. Señal de que es verdad." }
      ],
      "opciones": [ { "id": "volver", "texto": "Volver a la pared con el baciyelmo bajo el brazo.", "ir": "pasillo" } ]
    },

    "bacia_doble_fallo": {
      "efectos": [{ "poner": "cabeza_enyesada" }, { "ilusion": -1 }],
      "lineas": [
        { "habla": "narrador", "texto": "Intentas pensar las dos cosas a la vez y lo único que consigues es ponerte la bacía del revés. Una lluvia de yeso seco te cae por la frente, las cejas y la barba." },
        { "habla": "cuerpo", "texto": "Pareces un difunto recién amortajado. Estornudas." },
        { "habla": "juicio", "texto": "Para pensar dos cosas a la vez, primero hay que pensar bien una." }
      ],
      "opciones": [ { "id": "volver", "texto": "Sacudirte el yeso y volver a la pared.", "ir": "pasillo" } ]
    },

    "pared_juicio_exito": {
      "efectos": [{ "poner": "pista_cal_fresca" }, { "velo": -1 }, { "folio": 1 }],
      "lineas": [
        { "habla": "narrador", "texto": "Pasas la uña por la junta. La cal se desprende húmeda. En la esquina de abajo hay huellas de dedos y, pegado a una, un pelo corto y recio, cortado a navaja." },
        { "habla": "juicio", "texto": "Esta pared tiene dos días: los mismos que tú en la cama. La levantaron mientras dormías, y quien lo hizo sabe manejar una navaja." },
        { "habla": "caballeria", "texto": "¡Los encantadores también se afeitan!" },
        { "habla": "juicio", "texto": "Eso no lo sabes." }
      ],
      "opciones": [
        { "id": "ama", "texto": "Llamar al ama.", "ir": "ama" },
        { "id": "volver", "texto": "Seguir mirando el corredor.", "ir": "pasillo" }
      ]
    },

    "pared_juicio_fallo": {
      "efectos": [{ "poner": "duda_biblioteca" }, { "ilusion": -1 }],
      "lineas": [
        { "habla": "narrador", "texto": "Examinas la pared de arriba abajo. Es una pared perfecta, honrada, sin junta ni grieta. Una pared que parece llevar ahí desde que se fundó el lugar." },
        { "habla": "juicio", "texto": "Considera la posibilidad más sencilla: que aquí nunca hubo puerta. Que tus libros, tu aposento, tus noches de lectura… sean otra cosa que leíste." },
        { "habla": "piedad", "texto": "Eso duele más que los palos del mozo de mulas, ¿verdad?" },
        { "habla": "caballeria", "texto": "¡No le escuches! ¡La razón también tiene sus encantadores!" }
      ],
      "opciones": [
        { "id": "ama", "texto": "Llamar al ama. Ella sabrá si hubo puerta.", "ir": "ama" },
        { "id": "volver", "texto": "Seguir mirando el corredor.", "ir": "pasillo" }
      ]
    },

    "pared_caba_exito": {
      "efectos": [{ "poner": "senal_freston" }, { "idea": "encantador" }, { "velo": 1 }, { "folio": 1 }],
      "lineas": [
        { "habla": "narrador", "texto": "Te acercas tanto a la pared que la nariz casi la toca. Y allí está: un trazo curvo en la cal y otro recto que lo cruza. Una letra. Una efe." },
        { "habla": "caballeria", "texto": "F. De Frestón, el sabio, el que dicen que escribió la historia de don Belianís y que te tiene ojeriza. Te ha robado los libros para que no aprendas a vencerle." },
        { "habla": "juicio", "texto": "O la marca que deja una paleta al alisar la cal. Las paletas no saben escribir." },
        { "habla": "caballeria", "texto": "Las paletas no. Los encantadores, sí." }
      ],
      "opciones": [
        { "id": "ama", "texto": "Llamar al ama.", "ir": "ama" },
        { "id": "volver", "texto": "Seguir mirando el corredor.", "ir": "pasillo" }
      ]
    },

    "pared_caba_fallo": {
      "efectos": [{ "aliento": -1 }, { "poner": "ama_asustada" }],
      "lineas": [
        { "habla": "narrador", "texto": "No ves ninguna señal, así que decides buscarla por el método antiguo: tomas carrerilla por el corredor y embistes la pared con el hombro." },
        { "habla": "narrador", "texto": "La pared no se entera. Tu hombro, sí." },
        { "habla": "cuerpo", "texto": "Eso que ha crujido no era la cal." },
        { "habla": "caballeria", "texto": "Un caballero no mide la fuerza del muro, sino la de su corazón." },
        { "habla": "cuerpo", "texto": "El corazón no se ha dado contra la pared." },
        { "habla": "narrador", "texto": "Desde la cocina llega un grito y el estrépito de un cazo que cae al suelo." }
      ],
      "opciones": [
        { "id": "esperar", "texto": "Esperar a que venga alguien.", "ir": "ama" }
      ]
    },

    "ama": {
      "vineta": "cocina",
      "lineas": [
        { "habla": "narrador", "texto": "Se abre la puerta de la cocina. Sale el ama secándose las manos en el delantal; detrás, tu sobrina Antonia, con ojeras de dos noches." },
        { "habla": "ama", "si": { "flags": ["ama_asustada"] }, "texto": "¡Jesús, señor! ¿Qué ha sido ese golpe? ¡Que os vais a descalabrar otra vez!" },
        { "habla": "ama", "si": { "sinFlags": ["ama_asustada"] }, "texto": "¡Señor! ¿Qué hace vuestra merced levantado? ¿Qué busca?" },
        { "habla": "antonia", "si": { "flags": ["cabeza_enyesada"] }, "texto": "Tío… ¿qué lleváis en la cara?" },
        { "habla": "antonia", "si": { "objeto": "yelmo" }, "texto": "Tío, eso que lleváis en la cabeza es la bacía de…" },
        { "habla": "ama", "si": { "objeto": "yelmo" }, "texto": "¡Calla, niña!" },
        { "habla": "piedad", "texto": "Mira las manos del ama. Le tiemblan. Y no es de frío." }
      ],
      "opciones": [
        { "id": "preguntar", "texto": "«¿Dónde está mi aposento? ¿Dónde están mis libros?»", "ir": "ama_cuenta" },
        { "id": "leido", "texto": "«Ya sé lo que vas a decir. Esto lo he leído.»",
          "tirada": { "id": "t_ya_leido", "habilidad": "cronista", "dificultad": 14, "exito": "cronista_exito", "fallo": "cronista_fallo" } }
      ]
    },

    "ama_cuenta": {
      "lineas": [
        { "habla": "ama", "texto": "Ay, señor, que ya no hay aposento ni hay libros. Que se los llevó el mismo demonio. Una noche, después de que os fuisteis, vino un encantador sobre una nube, se metió en el aposento y salió volando por el tejado. Dejó la casa llena de humo." },
        { "habla": "antonia", "si": { "sinFlags": ["fama_de_loco"] }, "texto": "Dijo que se llamaba el sabio… Muñatón." },
        { "habla": "ama", "si": { "flags": ["fama_de_loco"] }, "texto": "Se llamaba Muñatón, o algo acabado en «-tón». Antonia lo sabrá, que ha ido a por el señor cura." },
        { "habla": "caballeria", "texto": "¡Muñatón no! Frestón. Tiene que ser Frestón." },
        { "habla": "cronista", "pasiva": true, "cita": "paráfrasis de I, 7", "si": { "habilidadMin": { "cronista": 2 } }, "texto": "Lo que acabas de oír está casi palabra por palabra en otro sitio: la nube, el humo, el nombre equivocado. Lo dejo dicho." },
        { "habla": "juicio", "texto": "Un encantador que deja humo. Curioso: el corral también huele a humo. A papel quemado." }
      ],
      "opciones": [
        { "id": "freston", "lectura": "caballeresca", "texto": "«Frestón. Se llamaba Frestón.»",
          "efectos": [{ "velo": 2 }, { "poner": "acepta_freston" }, { "idea": "encantador" }, { "confianza": { "ama": 1 } }, { "nota": "El ama recordará que te tragaste lo del encantador." }],
          "ir": "decision" },
        { "id": "confrontar", "lectura": "llana", "texto": "«Las nubes no traen paletas de albañil. ¿Quién tapió la puerta?»",
          "tirada": { "id": "t_confrontar", "habilidad": "juicio", "dificultad": 14,
            "modificadores": [
              { "si": { "flags": ["pista_cal_fresca"] }, "valor": 2, "texto": "La cal está fresca" },
              { "si": { "objeto": "bacia" }, "valor": 2, "texto": "Tienes la bacía del barbero" },
              { "si": { "flags": ["oyo_susurros"] }, "valor": 1, "texto": "Oíste los susurros" },
              { "si": { "flags": ["duda_biblioteca"] }, "valor": -2, "texto": "Dudas de que hubiera puerta" }
            ],
            "exito": "ama_confiesa", "fallo": "ama_se_cierra" } },
        { "id": "antonia", "si": { "sinFlags": ["fama_de_loco"] }, "texto": "Dejar de escuchar al ama. Mirar a Antonia.",
          "tirada": { "id": "t_antonia", "habilidad": "piedad", "dificultad": 12, "exito": "piedad_exito", "fallo": "piedad_fallo" } }
      ]
    },

    "ama_confiesa": {
      "efectos": [{ "poner": "sabe_cura" }, { "velo": -2 }, { "confianza": { "ama": -1, "antonia": 1 } }, { "folio": 1 }],
      "lineas": [
        { "habla": "narrador", "si": { "sinFlags": ["fama_de_loco"] }, "texto": "El ama abre la boca para insistir en lo de la nube, pero Antonia se le adelanta." },
        { "habla": "narrador", "si": { "flags": ["fama_de_loco"] }, "texto": "El ama aguanta tu mirada un buen rato. Luego se sienta en el poyo de la cocina, como si de pronto pesara el doble." },
        { "habla": "antonia", "si": { "sinFlags": ["fama_de_loco"] }, "texto": "Fue el señor cura, tío. Y maese Nicolás. Tapiaron la puerta mientras dormíais, y el ama quemó los libros en el corral. Lo hicieron por vuestro bien." },
        { "habla": "ama", "si": { "flags": ["fama_de_loco"] }, "texto": "…Está bien. Fue el señor cura. Y maese Nicolás. Y yo quemé los libros en el corral, que alguien tenía que hacerlo. Por vuestro bien, señor." },
        { "habla": "ama", "si": { "sinFlags": ["fama_de_loco"] }, "texto": "¡Antonia!" },
        { "habla": "piedad", "texto": "Míralas. No son carceleras. Son dos mujeres que tuvieron miedo de verte volver muerto la próxima vez." },
        { "habla": "caballeria", "texto": "Quemados. Amadís, Palmerín, Belianís… en un corral, como rastrojo." },
        { "habla": "juicio", "texto": "Ya tienes la verdad. Ahora decide qué haces con ella." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Mirar otra vez la pared.", "ir": "decision" } ]
    },

    "ama_se_cierra": {
      "efectos": [{ "poner": "ama_miente_bien" }, { "ilusion": -1 }],
      "lineas": [
        { "habla": "ama", "texto": "¿Quién va a ser, señor? ¡El encantador! ¿O es que me llama vuestra merced embustera, después de tantos años en esta casa?" },
        { "habla": "narrador", "si": { "sinFlags": ["fama_de_loco"] }, "texto": "Se santigua. Antonia baja los ojos." },
        { "habla": "narrador", "si": { "flags": ["fama_de_loco"] }, "texto": "Se santigua y mira hacia la puerta, como quien cuenta los pasos que le faltan al cura." },
        { "habla": "juicio", "texto": "Miente bien. O dice la verdad. Con un ama que pasa de los cuarenta, a veces es imposible saberlo." },
        { "habla": "caballeria", "texto": "¿Lo ves? Hasta la razón se rinde ante el encantamiento." }
      ],
      "opciones": [
        { "id": "antonia", "si": { "sinFlags": ["fama_de_loco"] }, "texto": "Si la razón no sirve, probar otra cosa: mirar a Antonia.",
          "tirada": { "id": "t_antonia", "habilidad": "piedad", "dificultad": 12, "exito": "piedad_exito", "fallo": "piedad_fallo" } },
        { "id": "dejar", "texto": "Dejarlo estar… por ahora.", "ir": "decision" }
      ]
    },

    "piedad_exito": {
      "efectos": [{ "poner": "sabe_cura_por_amor" }, { "ilusion": 1 }, { "confianza": { "antonia": 1 } }, { "folio": 1 }],
      "lineas": [
        { "habla": "narrador", "texto": "Antonia no mira la pared, ni al ama. Te mira a ti. Tiene los ojos de alguien que ha rezado mucho y dormido poco." },
        { "habla": "antonia", "texto": "(En voz muy baja) Tío… no os vayáis otra vez. Lo que hicimos, lo hicimos porque os queremos. El señor cura dijo que era lo mejor." },
        { "habla": "piedad", "texto": "No hace falta preguntar más. Lo hicieron por amor. El amor también tapia puertas." },
        { "habla": "juicio", "texto": "«El señor cura dijo». Anótalo." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Apretarle la mano a Antonia y mirar otra vez la pared.", "ir": "decision" } ]
    },

    "piedad_fallo": {
      "efectos": [{ "poner": "promesa_rescatar" }, { "velo": 1 }, { "nota": "Antonia recordará tu juramento." }],
      "lineas": [
        { "habla": "narrador", "texto": "Miras a Antonia y ves lágrimas. Y las lágrimas, en tu cabeza, encuentran enseguida su sitio en la historia." },
        { "habla": "caballeria", "texto": "¡Una doncella afligida! Llora porque el encantador la tiene sometida, igual que a tus libros. Prométele liberarla." },
        { "habla": "tu", "texto": "«No lloréis, señora sobrina. Juro por la orden de caballería que recibí que os sacaré de este cautiverio.»" },
        { "habla": "antonia", "texto": "…¿Qué cautiverio, tío? Si estoy en mi casa." },
        { "habla": "piedad", "texto": "Llora por ti, no por un encantador. Lo has leído al revés." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Mirar otra vez la pared.", "ir": "decision" } ]
    },

    "cronista_exito": {
      "efectos": [{ "poner": "sabe_que_es_libro" }, { "idea": "pluma_ajena" }, { "folio": 1 }],
      "lineas": [
        { "habla": "tu", "texto": "«Vas a decirme que vino un encantador sobre una nube. Que salió por el tejado. Que dejó la casa llena de humo. Y Antonia dirá que se llamaba Muñatón.»" },
        { "habla": "narrador", "texto": "El ama se queda con la boca abierta, a media frase. Antonia da un paso atrás." },
        { "habla": "antonia", "texto": "¿Cómo… cómo sabéis…?" },
        { "habla": "cronista", "texto": "Porque está escrito. Primera parte, capítulo siete, más o menos. Alguien ha escrito esta casa, esta pared y este miedo. Y tú acabas de pasar la página antes de tiempo." },
        { "habla": "juicio", "texto": "Esto no me gusta nada. Pero ellas tampoco lo niegan." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Mirar otra vez la pared, que ahora parece una página.", "ir": "decision" } ]
    },

    "cronista_fallo": {
      "efectos": [{ "poner": "fama_de_loco" }, { "confianza": { "ama": -1 } }, { "nota": "El ama ha mandado a buscar al cura." }],
      "lineas": [
        { "habla": "narrador", "texto": "Miras al techo y preguntas, en voz alta y con mucha educación:" },
        { "habla": "tu", "texto": "«Disculpe vuestra merced, señor autor: ¿podría decirme qué capítulo es este?»" },
        { "habla": "narrador", "texto": "El techo no contesta. El ama sí: se santigua dos veces y manda a Antonia a buscar al cura." },
        { "habla": "juicio", "texto": "Ahora sí que van a tapiar algo más que una puerta." }
      ],
      "opciones": [ { "id": "esperar", "texto": "Preguntarle al ama, ya que estáis solos, qué fue de tus libros.", "ir": "ama_cuenta" } ]
    },

    "decision": {
      "vineta": "calle",
      "lineas": [
        { "habla": "narrador", "texto": "La pared sigue ahí. Por el ventanuco del corredor entra la luz de la mañana y, con ella, un silbido: Sancho Panza, tu vecino, baja hacia el campo con su asno." },
        { "habla": "cronista", "cita": "I, 7", "texto": "«…un labrador vecino suyo, hombre de bien —si es que este título se puede dar al que es pobre—, pero de muy poca sal en la mollera.»" },
        { "habla": "cronista", "texto": "Así lo despacharon en el libro. Ya veremos si él está de acuerdo." },
        { "habla": "juicio", "si": { "veloMax": 0 }, "texto": "La cosa está clara: unos vecinos asustados, un cura con buena intención y una paleta. Con ellos se puede hablar." },
        { "habla": "caballeria", "si": { "veloMin": 1 }, "texto": "Un sabio te ha robado y el mundo sigue lleno de entuertos. Ahí fuera hay un escudero esperando, aunque él todavía no lo sepa." },
        { "habla": "piedad", "texto": "Y aquí dentro hay dos mujeres esperando a ver qué clase de hombre sale de esta mañana." }
      ],
      "opciones": [
        { "id": "caballeresca", "lectura": "caballeresca", "texto": "«Fue Frestón. Y a Frestón se le vence saliendo al mundo.» Llamar a Sancho por el ventanuco.",
          "efectos": [{ "velo": 1 }, { "poner": "lectura_caballeresca" }], "ir": "fin_caballeresco" },
        { "id": "llana", "lectura": "llana",
          "si": { "alguna": [{ "flags": ["sabe_cura"] }, { "flags": ["sabe_cura_por_amor"] }, { "flags": ["pista_cal_fresca"] }, { "objeto": "bacia" }, { "flags": ["oyo_susurros"] }] },
          "texto": "«Fue el cura. Y con el cura se habla.» Vestirte para ir a la iglesia.",
          "efectos": [{ "velo": -1 }, { "poner": "lectura_llana" }], "ir": "fin_llano" },
        { "id": "doble", "lectura": "doble",
          "si": { "alguna": [
            { "idea": "baciyelmo" },
            { "flags": ["sabe_que_es_libro"] },
            { "todas": [
              { "alguna": [{ "flags": ["sabe_cura"] }, { "flags": ["sabe_cura_por_amor"] }] },
              { "alguna": [{ "flags": ["senal_freston"] }, { "flags": ["acepta_freston"] }] }
            ] }
          ] },
          "texto": "«Fue el cura. Y aun así, fue un encantamiento.» Llamar a Sancho… y decirle al ama adónde vas.",
          "efectos": [{ "poner": "lectura_doble" }], "ir": "fin_doble" },
        { "id": "cama", "texto": "Volver a la cama.", "efectos": [{ "poner": "lectura_ninguna" }], "ir": "fin_cama" }
      ]
    },

    "fin_caballeresco": {
      "final": true,
      "siguiente": "cura",
      "vineta": "calle",
      "lineas": [
        { "habla": "narrador", "texto": "Abres el ventanuco y gritas el nombre de Sancho tan fuerte que el asno se para antes que él." },
        { "habla": "sancho", "texto": "¿Señor {nombre}? ¿Ya andáis de pie? ¡Pues sí que tenéis los huesos de buen hierro!" },
        { "habla": "sancho", "si": { "objeto": "yelmo" }, "texto": "¿Y eso que lleváis en la cabeza no es la bacía de maese Nicolás?" },
        { "habla": "caballeria", "si": { "objeto": "yelmo" }, "texto": "Es un yelmo. Díselo." },
        { "habla": "sancho", "si": { "flags": ["cabeza_enyesada"] }, "texto": "¡Ave María! ¿Os ha nevado en la barba?" },
        { "habla": "caballeria", "texto": "Háblale de una ínsula. A los escuderos se les habla siempre de una ínsula." },
        { "habla": "narrador", "si": { "flags": ["acepta_freston"] }, "texto": "Detrás de ti, el ama respira aliviada: lo del encantador ha colado. Todavía no sabe lo que acaba de poner en marcha." },
        { "habla": "cronista", "texto": "Fin del capítulo. Has decidido leer el mundo como un libro de caballerías. El mundo, de momento, no ha dicho nada." }
      ]
    },

    "fin_llano": {
      "final": true,
      "siguiente": "cura",
      "vineta": "calle",
      "lineas": [
        { "habla": "narrador", "texto": "Te vistes despacio, con el jubón de los domingos. El ama te sigue por la casa sin atreverse a preguntar." },
        { "habla": "ama", "texto": "¿Adónde va vuestra merced?" },
        { "habla": "tu", "texto": "«A ver al señor cura. Tenemos que hablar de una pared.»" },
        { "habla": "narrador", "si": { "flags": ["sabe_cura_por_amor"] }, "texto": "Antonia sonríe por primera vez en dos días." },
        { "habla": "narrador", "si": { "objeto": "bacia" }, "texto": "Te llevas la bacía bajo el brazo. Maese Nicolás va a tener que explicar muchas cosas." },
        { "habla": "juicio", "texto": "Bien. Una conversación entre adultos. Ningún libro de caballerías empieza así… pero tampoco acaba mal." },
        { "habla": "caballeria", "texto": "(Muy bajito) Esto es una rendición." },
        { "habla": "cronista", "texto": "Fin del capítulo. Has elegido la lectura llana. La historia acaba de volverse mucho más difícil de escribir." }
      ]
    },

    "fin_doble": {
      "final": true,
      "siguiente": "cura",
      "vineta": "calle",
      "lineas": [
        { "habla": "narrador", "texto": "Llamas a Sancho por el ventanuco y, antes de bajar, te vuelves hacia el ama." },
        { "habla": "tu", "texto": "«Fue el señor cura, ya lo sé. Y aun así fue un encantamiento: me quitó los libros para que no me perdiera en ellos. Ahora voy a buscarlos de otra manera. Si pregunta, decídselo.»" },
        { "habla": "ama", "texto": "…No entiendo una palabra, señor. Pero os guardaré la olla caliente." },
        { "habla": "narrador", "texto": "Juicio y Caballería, por primera vez en toda la mañana, callan a la vez." },
        { "habla": "cronista", "texto": "Fin del capítulo. Bacía y yelmo. Has elegido el camino más estrecho: el de quien sabe que está leyendo, y lee igual." }
      ]
    },

    "fin_cama": {
      "final": true,
      "vineta": "alcoba",
      "lineas": [
        { "habla": "narrador", "texto": "Vuelves a la cama. Antonia te trae un caldo; el ama cierra la contraventana. Fuera, el silbido de Sancho se aleja hacia el campo." },
        { "habla": "piedad", "texto": "Ellas están tranquilas. Tú también, casi." },
        { "habla": "caballeria", "texto": "…" },
        { "habla": "cronista", "texto": "Y así el libro se queda sin segunda salida. Hay historias que terminan en la primera página. Esta podría ser una. (Siempre puedes empezarla otra vez.)" }
      ]
    },

    "desaliento": {
      "efectos": [{ "ilusion": 2 }],
      "lineas": [
        { "habla": "narrador", "texto": "De pronto todo pesa: la pared, el nombre que no recuerdas, los cincuenta años. Te sientas en el suelo del corredor." },
        { "habla": "cuerpo", "texto": "Respira. Uno. Dos." },
        { "habla": "piedad", "texto": "Alguien viene. Pasos pequeños. Antonia se sienta a tu lado con un tazón de caldo y no dice nada." },
        { "habla": "caballeria", "texto": "Hasta Amadís lloró en la Peña Pobre. Y luego se levantó." }
      ],
      "alVolver": [
        { "habla": "narrador", "texto": "Otra vez el suelo del corredor. Otra vez el caldo. Antonia ya no pregunta." }
      ],
      "opciones": [ { "id": "levantarse", "texto": "Beberte el caldo y levantarte.", "efectos": [{ "ilusion": 1 }], "ir": "@volver" } ]
    },

    "desmayo": {
      "efectos": [{ "aliento": 2 }],
      "lineas": [
        { "habla": "narrador", "texto": "Las piernas dicen basta antes que tú. Te deslizas pared abajo hasta quedarte sentado, con la bacía del mundo dándote vueltas." },
        { "habla": "cuerpo", "texto": "Te lo dije. Cincuenta años, dos días sin comer y un hombro contra la cal." },
        { "habla": "piedad", "texto": "El ama te sostiene la cabeza. Huele a cebolla y a miedo." }
      ],
      "opciones": [ { "id": "levantarse", "texto": "Levantarte, apoyado en el ama.", "ir": "@volver" } ]
    }
  },

  "consecuencias": [
    { "si": { "flags": ["lectura_caballeresca"] }, "texto": "Sales al mundo con la lectura caballeresca: Sancho te seguirá por una ínsula." },
    { "si": { "flags": ["lectura_llana"] }, "texto": "Vas a hablar con el cura: la segunda salida empezará con una conversación, no con una huida." },
    { "si": { "flags": ["lectura_doble"] }, "texto": "Te vas sabiendo la verdad y eligiendo el encantamiento: el ama sabrá dónde buscarte." },
    { "si": { "flags": ["lectura_ninguna"] }, "texto": "Te has quedado en casa. Esta historia no tendrá segunda salida… salvo que vuelvas a empezar." },
    { "si": { "flags": ["acepta_freston"] }, "texto": "El ama cree que te has tragado lo del encantador y bajará la guardia." },
    { "si": { "flags": ["sabe_cura"] }, "texto": "Sabes que el cura y el barbero tapiaron la puerta. El ama no perdonará fácilmente a Antonia por contártelo." },
    { "si": { "flags": ["sabe_cura_por_amor"] }, "texto": "Antonia te ha confiado la verdad por cariño. Será tu aliada en la aldea." },
    { "si": { "flags": ["ama_miente_bien"] }, "texto": "El ama te ha mentido a la cara y lo ha hecho bien. No olvidarás que sabe hacerlo." },
    { "si": { "flags": ["promesa_rescatar"] }, "texto": "Has jurado liberar a tu sobrina de un cautiverio que no existe. Ella no sabe si reír o llorar." },
    { "si": { "flags": ["fama_de_loco"] }, "texto": "El ama ha mandado llamar al cura: llegará antes de que puedas salir." },
    { "si": { "objeto": "yelmo" }, "texto": "Llevas puesto el «yelmo». Todo el lugar sabrá de quién es la bacía." },
    { "si": { "objeto": "bacia" }, "texto": "Llevas la bacía de maese Nicolás como prueba." },
    { "si": { "objeto": "baciyelmo" }, "texto": "Has visto la bacía y el yelmo a la vez. Algo ha cambiado en tu forma de mirar." },
    { "si": { "flags": ["cabeza_enyesada"] }, "texto": "Sales con la barba blanca de yeso. Sancho se reirá." },
    { "si": { "flags": ["dormido_de_mas"] }, "texto": "Dormiste de más: alguien barrió las pistas del corredor." },
    { "si": { "flags": ["duda_biblioteca"] }, "texto": "Por un momento dudaste de que tu biblioteca existiera. La duda volverá." },
    { "si": { "flags": ["senal_freston"] }, "texto": "Viste una efe en la cal. Para ti, Frestón ya tiene firma." },
    { "si": { "flags": ["sabe_que_es_libro"] }, "texto": "Sabes que alguien está escribiendo tu historia. El ama y Antonia también lo sospechan ahora." },
    { "si": { "flags": ["oyo_susurros"] }, "texto": "Oíste al ama hablar del cura antes de que nadie te lo contara." },
    { "si": { "flags": ["sin_nombre"] }, "texto": "Sigues sin saber cómo te llamas." },
    { "si": { "flags": ["pista_cal_fresca"] }, "texto": "Sabes que la pared se levantó mientras dormías." },
    { "si": { "flags": ["pista_barbero"] }, "texto": "Tienes motivos para sospechar del barbero." }
  ]
};
