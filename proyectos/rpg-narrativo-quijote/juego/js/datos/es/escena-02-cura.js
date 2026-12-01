/* Escena 2: «El cura y el barbero».
   Mismo día que la escena 1, a media mañana. El hidalgo se enfrenta a quienes
   tapiaron su biblioteca. El secreto del cura (salvó el Amadís por gusto, no por
   criterio: paráfrasis de I, 6) es reinterpretación propia del juego.
   Los ids de nodo y de tirada llevan el prefijo c_ / tc_ para no chocar con otras escenas.
   Todo lo que va entre QQQ.DATOS.escenas[...] = y el punto y coma final es JSON válido. */
QQQ.DATOS.escenas["cura"] = {
  "id": "cura",
  "titulo": "El cura y el barbero",
  "inicio": "c_sacristia",
  "cierre": "Aquí se detiene esta historia: el hidalgo pasa el invierno en casa. Empieza de nuevo para leerla de otra manera.",
  "especiales": { "sinIlusion": "c_desaliento", "sinAliento": "c_desmayo" },
  "nodos": {

    "c_sacristia": {
      "vineta": "sacristia",
      "lineas": [
        { "habla": "narrador", "si": { "flags": ["lectura_llana"] }, "texto": "La iglesia está fresca y huele a cera vieja. En la sacristía, el licenciado Pero Pérez y maese Nicolás, el barbero, hablan en voz baja. Al verte, callan a la vez, como dos niños sorprendidos con la mano en la alacena." },
        { "habla": "narrador", "si": { "flags": ["lectura_caballeresca"] }, "texto": "No llegas a la calle. En el portal te cortan el paso el cura y el barbero, sonrientes y sudados, y entre ruegos y codazos te llevan a la sacristía «a hablar un momento, que aquí hay mucha oreja». Sancho se queda fuera, con el asno, mirando al suelo." },
        { "habla": "narrador", "si": { "flags": ["lectura_doble"] }, "texto": "Dejas a Sancho a la puerta de la iglesia y entras solo. En la sacristía te esperan el cura y el barbero: el ama ha corrido más que tú." },
        { "habla": "cura", "si": { "flags": ["fama_de_loco"] }, "texto": "El ama me ha mandado llamar a toda prisa, señor. Dice que le preguntáis al techo por capítulos." },
        { "habla": "cura", "texto": "¡Señor {nombre}! ¡Qué alegría veros en pie! ¿Cómo va ese costado?" },
        { "habla": "barbero", "si": { "alguna": [{ "objeto": "yelmo" }, { "objeto": "bacia" }, { "objeto": "baciyelmo" }] }, "texto": "(No te mira a la cara. Mira lo que llevas encima: su bacía.)" },
        { "habla": "juicio", "texto": "Fíjate en las uñas del barbero: blancas de cal. Ni el agua bendita quita eso en dos días." },
        { "habla": "caballeria", "si": { "alguna": [{ "flags": ["sabe_cura"] }, { "flags": ["sabe_cura_por_amor"] }] }, "texto": "Ahí los tienes: los que tapiaron tu puerta. Jueces y verdugos de Amadís, con sotana y con navaja." },
        { "habla": "caballeria", "si": { "sinFlags": ["sabe_cura", "sabe_cura_por_amor"] }, "texto": "¿Por qué callan al verte? Los inocentes no callan así." },
        { "habla": "cronista", "pasiva": true, "si": { "habilidadMin": { "cronista": 3 } }, "texto": "Capítulo seis: estos dos juzgaron tus libros uno a uno mientras dormías. Ahora el libro eres tú." }
      ],
      "alVolver": [
        { "habla": "narrador", "texto": "La sacristía huele a cera. El cura se retuerce las manos; el barbero, el bonete." }
      ],
      "opciones": [
        { "id": "quien", "lectura": "llana", "si": { "todas": [{ "sinFlags": ["sabe_cura", "sabe_cura_por_amor"] }, { "sinFlags": ["c_hablado_pared"] }] },
          "texto": "«¿Quién tapió la puerta de mis libros?»",
          "tirada": { "id": "tc_quien", "habilidad": "juicio", "dificultad": 12,
            "modificadores": [
              { "si": { "objeto": "bacia" }, "valor": 2, "texto": "Llevas la bacía con yeso" },
              { "si": { "flags": ["pista_barbero"] }, "valor": 1, "texto": "Sospechabas del barbero" },
              { "si": { "flags": ["pista_cal_fresca"] }, "valor": 1, "texto": "Sabes que la cal es de hace dos días" },
              { "si": { "flags": ["oyo_susurros"] }, "valor": 1, "texto": "Oíste al ama nombrar al cura" },
              { "si": { "flags": ["duda_biblioteca"] }, "valor": -2, "texto": "Dudas de que hubiera biblioteca" }
            ],
            "exito": "c_confiesan", "fallo": "c_niegan" } },
        { "id": "sabes", "si": { "todas": [{ "alguna": [{ "flags": ["sabe_cura"] }, { "flags": ["sabe_cura_por_amor"] }] }, { "sinFlags": ["c_hablado_pared"] }] },
          "texto": "«Sé que fuisteis vosotros. Antonia no sabe mentir.»", "ir": "c_confiesan" },
        { "id": "bacia", "unaVez": true, "si": { "alguna": [{ "objeto": "yelmo" }, { "objeto": "bacia" }, { "objeto": "baciyelmo" }] },
          "texto": "Dejar que el barbero mire su bacía a gusto.", "ir": "c_bacia" },
        { "id": "piedad", "si": { "flags": ["c_hablado_pared"], "sinFlags": ["c_amadis_salvado"] }, "texto": "Mirar al cura cuando dice «libros». Algo le pasa en la voz.",
          "tirada": { "id": "tc_secreto", "habilidad": "piedad", "dificultad": 12,
            "modificadores": [{ "si": { "flags": ["c_cura_de_memoria"] }, "valor": 2, "texto": "Le has oído recitar Amadís de memoria" }],
            "exito": "c_amadis", "fallo": "c_secreto_fallo" } },
        { "id": "cronista", "si": { "flags": ["c_hablado_pared"], "sinFlags": ["c_amadis_salvado"] }, "texto": "Recordar qué libros se salvaron del fuego en el escrutinio.",
          "tirada": { "id": "tc_escrutinio", "habilidad": "cronista", "dificultad": 14,
            "modificadores": [
              { "si": { "flags": ["c_cura_de_memoria"] }, "valor": 2, "texto": "Le has oído recitar Amadís de memoria" },
              { "si": { "flags": ["sabe_que_es_libro"] }, "valor": 1, "texto": "Ya sabes que esto está escrito" }
            ],
            "exito": "c_amadis", "fallo": "c_cronista_fallo" } },
        { "id": "desafio", "lectura": "caballeresca", "si": { "flags": ["c_hablado_pared"] }, "unaVez": true,
          "texto": "Desafiar al cura por el escrutinio, como a un caballero.",
          "tirada": { "id": "tc_desafio", "habilidad": "caballeria", "dificultad": 12,
            "modificadores": [{ "si": { "objeto": "yelmo" }, "valor": 1, "texto": "Llevas yelmo" }],
            "exito": "c_desafio_exito", "fallo": "c_desafio_fallo" } },
        { "id": "salir", "si": { "flags": ["c_hablado_pared"] }, "texto": "Basta de pared. Hablar de lo que viene ahora.", "ir": "c_decision" }
      ]
    },

    "c_confiesan": {
      "efectos": [{ "poner": ["c_hablado_pared", "c_sabe_todo"] }, { "velo": -1 }, { "folio": 1 }],
      "lineas": [
        { "habla": "narrador", "texto": "El cura y el barbero se miran. Es la mirada de dos hombres que llevan dos días ensayando una mentira y acaban de descubrir que no hará falta." },
        { "habla": "cura", "texto": "Fuimos nosotros, señor {nombre}. Yo mandé y maese Nicolás puso los ladrillos. Los libros los quemó el ama en el corral, que para eso los quiso Dios de papel." },
        { "habla": "barbero", "texto": "Con perdón. Hice la pared lo más derecha que supe." },
        { "habla": "cura", "si": { "flags": ["acepta_freston"] }, "texto": "Lo del encantador fue idea mía. Me pareció que una mentira de las vuestras os dolería menos que una verdad de las nuestras. Dios me perdone, me equivoqué de género." },
        { "habla": "piedad", "texto": "No te piden perdón por lo que hicieron. Te lo piden por haberte mentido. Es distinto." },
        { "habla": "caballeria", "texto": "¡Confiesan sin tormento! Ni en el castillo de Arcaláus se vio villanía tan bien educada." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Dejar que el silencio les pese un poco más.", "ir": "c_sacristia" } ]
    },

    "c_niegan": {
      "efectos": [{ "poner": ["c_hablado_pared", "c_cura_miente"] }, { "ilusion": -1 }],
      "lineas": [
        { "habla": "cura", "texto": "¿Tapiar? ¿Nosotros? Señor, eso fue cosa de encantamiento, según tengo entendido. Un sabio, una nube, mucho humo…" },
        { "habla": "barbero", "texto": "¡Muchísimo humo! Yo lo vi. Bueno: me lo contaron. Bueno…" },
        { "habla": "juicio", "texto": "Mienten mal. Pero mienten juntos, y dos mentiras juntas pesan como una verdad." },
        { "habla": "cuerpo", "texto": "El barbero suda. En una sacristía. En marzo." }
      ],
      "opciones": [
        { "id": "barbero", "texto": "Si la razón no sirve, probar otra cosa: mirar a maese Nicolás, que suda.",
          "tirada": { "id": "tc_barbero", "habilidad": "piedad", "dificultad": 10, "exito": "c_barbero_cede", "fallo": "c_barbero_calla" } },
        { "id": "dejar", "texto": "Dejarlo estar. De momento.", "ir": "c_sacristia" }
      ]
    },

    "c_barbero_cede": {
      "efectos": [{ "poner": "c_sabe_todo" }, { "quitar": "c_cura_miente" }, { "confianza": { "barbero": 1 } }, { "folio": 1 }],
      "lineas": [
        { "habla": "narrador", "texto": "Le miras como se mira a un vecino, no a un sospechoso. Maese Nicolás aguanta tres segundos." },
        { "habla": "barbero", "texto": "Fui yo, señor. Yo puse los ladrillos. El señor cura mandó y yo obedecí, que para eso es el cura. Y me dejé la bacía, que es lo peor que le puede pasar a un barbero." },
        { "habla": "cura", "texto": "(Suspira.) Nicolás, hijo, nunca te pediré que guardes un secreto de confesión." },
        { "habla": "piedad", "texto": "No ha confesado por miedo. Ha confesado porque le daba vergüenza mentirte a la cara." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Agradecerle la franqueza con un gesto.", "ir": "c_sacristia" } ]
    },

    "c_barbero_calla": {
      "efectos": [{ "velo": 1 }],
      "lineas": [
        { "habla": "narrador", "texto": "Le miras con tanta compasión que el pobre hombre se asusta y se santigua." },
        { "habla": "barbero", "texto": "¿Qué me miráis así, señor? ¿Tengo algo en la cara?" },
        { "habla": "caballeria", "texto": "Tiene el miedo de los que sirven a un encantador. Pobre hombre. No es culpa suya." },
        { "habla": "juicio", "texto": "O tiene cal en la cara. Que también." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Dejarlo estar.", "ir": "c_sacristia" } ]
    },

    "c_bacia": {
      "lineas": [
        { "habla": "barbero", "texto": "Señor… eso que lleváis… ¿no será por casualidad mi bacía? La de afeitar. La buena." },
        { "habla": "barbero", "si": { "objeto": "yelmo" }, "texto": "¿Y la lleváis… en la cabeza?" },
        { "habla": "caballeria", "si": { "objeto": "yelmo" }, "texto": "Un yelmo encantado parece bacía a los ojos del vulgo. Lo dicen todos los libros. Bueno: lo dirá alguno." },
        { "habla": "juicio", "si": { "objeto": "bacia" }, "texto": "La prueba del delito, y el delincuente pidiéndola de vuelta. Esto es mejor que un pleito." },
        { "habla": "cronista", "si": { "objeto": "baciyelmo" }, "texto": "Ten cuidado con lo que dices de ese objeto. Dentro de muchos capítulos se discutirá en una venta, y saldrá gente herida." }
      ],
      "opciones": [
        { "id": "prueba", "lectura": "llana", "si": { "objeto": "bacia" }, "texto": "«Estaba junto a mi pared. Llena de yeso. Explicadme eso, maese Nicolás.»", "ir": "c_bacia_prueba" },
        { "id": "yelmo", "lectura": "caballeresca", "si": { "objeto": "yelmo" }, "texto": "«No es una bacía. Es un yelmo, y lo gané en buena lid contra una pared.»", "efectos": [{ "velo": 1 }], "ir": "c_bacia_yelmo" },
        { "id": "doble", "lectura": "doble", "si": { "objeto": "baciyelmo" }, "texto": "«Es las dos cosas. Os la devolveré el día que deje de ser yelmo.»", "ir": "c_bacia_doble" },
        { "id": "devolver_bacia", "si": { "objeto": "bacia" }, "texto": "Devolvérsela sin más.", "efectos": [{ "quitarObjeto": "bacia" }], "ir": "c_bacia_devuelta" },
        { "id": "devolver_yelmo", "si": { "objeto": "yelmo" }, "texto": "Quitártela de la cabeza y devolvérsela.", "efectos": [{ "quitarObjeto": "yelmo" }, { "velo": -1 }], "ir": "c_bacia_devuelta" },
        { "id": "devolver_doble", "si": { "objeto": "baciyelmo" }, "texto": "Devolvérsela. Que siga siendo lo que él quiera.", "efectos": [{ "quitarObjeto": "baciyelmo" }], "ir": "c_bacia_devuelta" }
      ]
    },

    "c_bacia_prueba": {
      "efectos": [{ "poner": ["c_hablado_pared", "c_sabe_todo"] }, { "quitar": "c_cura_miente" }, { "velo": -1 }, { "folio": 1 }],
      "lineas": [
        { "habla": "narrador", "texto": "Le pones la bacía delante, con su costra de yeso, como un alguacil pone el puñal sobre la mesa." },
        { "habla": "barbero", "texto": "…Pues eso tiene una explicación muy sencilla, señor, y es que fui yo. Ea. Ya está dicho." },
        { "habla": "cura", "texto": "Y yo quien se lo mandó. No le culpéis a él: los ladrillos no piensan, y Nicolás, en esto, tampoco." },
        { "habla": "juicio", "texto": "Caso cerrado. No ha hecho falta ni un gigante." },
        { "habla": "caballeria", "texto": "Precisamente. Qué tristeza." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Guardarte la bacía un rato más, por si acaso.", "ir": "c_sacristia" } ]
    },

    "c_bacia_yelmo": {
      "efectos": [{ "poner": "c_deuda_barbero" }],
      "lineas": [
        { "habla": "barbero", "texto": "¿Un yelmo? Bueno, bueno. Pues si es yelmo, vale más que una bacía, y me debéis la diferencia. Seis reales." },
        { "habla": "cura", "texto": "(Tose para no reírse.)" },
        { "habla": "juicio", "texto": "Te acaba de cobrar tu propia locura. Es el hombre más sensato de esta sacristía." },
        { "habla": "caballeria", "texto": "Pagaremos con gloria, que es moneda de más ley." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Prometerle los seis reales para cuando haya botín.", "ir": "c_sacristia" } ]
    },

    "c_bacia_doble": {
      "efectos": [{ "poner": "c_cura_rie" }, { "confianza": { "cura": 1 } }, { "folio": 1 }],
      "lineas": [
        { "habla": "barbero", "texto": "¿Y entretanto con qué afeito yo a medio lugar, señor? ¿Con el yelmo?" },
        { "habla": "narrador", "texto": "El cura suelta una carcajada que rebota en las bóvedas. Se tapa la boca, mira al Cristo de la pared y se ríe más." },
        { "habla": "cura", "texto": "Nicolás, déjasela. Hacía años que no oía nada tan bien dicho en esta sacristía, y eso que aquí predico yo." },
        { "habla": "piedad", "texto": "Se ha reído contigo, no de ti. Hace dos días que nadie lo hacía." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Inclinar la cabeza, con el baciyelmo bajo el brazo.", "ir": "c_sacristia" } ]
    },

    "c_bacia_devuelta": {
      "efectos": [{ "poner": "c_bacia_devuelta" }, { "confianza": { "barbero": 1 } }],
      "lineas": [
        { "habla": "barbero", "texto": "¡Bendito sea Dios! Con esto afeito yo a medio lugar. Gracias, señor. Y… lo de la pared…" },
        { "habla": "barbero", "si": { "sinFlags": ["c_hablado_pared"] }, "texto": "(Se calla de golpe, como quien ha pisado una tabla suelta.)" },
        { "habla": "juicio", "si": { "sinFlags": ["c_hablado_pared"] }, "texto": "«Lo de la pared». No le has preguntado por ninguna pared." },
        { "habla": "caballeria", "texto": "Has entregado un yelmo a un villano. Amadís no lo habría hecho." },
        { "habla": "piedad", "texto": "Amadís no tenía vecinos." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Volver a lo importante.", "ir": "c_sacristia" } ]
    },

    "c_amadis": {
      "efectos": [{ "poner": "c_amadis_salvado" }, { "idea": "escrutinio" }, { "folio": 1 }],
      "lineas": [
        { "habla": "narrador", "si": { "tiradaExito": "tc_secreto" }, "texto": "Cuando el cura dice «libros», le tiembla la voz de una manera que conoces bien: es como temblaba la tuya a las tres de la mañana, con la vela consumida y el capítulo sin acabar." },
        { "habla": "narrador", "si": { "tiradaExito": "tc_escrutinio" }, "texto": "Lo recuerdas como si lo hubieras leído: el primer libro que el barbero le pasó al cura fue Amadís de Gaula. Y el cura no lo echó al fuego." },
        { "habla": "cronista", "si": { "tiradaExito": "tc_escrutinio" }, "cita": "paráfrasis de I, 6", "texto": "Dijeron que era el mejor de todos los de su género y que, por ser único en su arte, merecía perdón. Lo perdonaron por bueno. O porque les gustaba." },
        { "habla": "narrador", "texto": "El cura cierra la puerta de la sacristía. Abre un arcón de ornamentos, aparta una casulla y saca un libro grueso, con una esquina chamuscada." },
        { "habla": "cura", "texto": "Amadís de Gaula. No lo salvé por criterio, señor {nombre}. Lo salvé porque cuando era seminarista lo leía debajo de la manta. Ya está. Ya lo sabéis. Ahora podéis quemarme a mí." },
        { "habla": "juicio", "texto": "El juez lee lo mismo que el reo. Anoto." },
        { "habla": "caballeria", "texto": "¡Un lector! ¡Un hermano de orden, disfrazado de cura!" }
      ],
      "opciones": [
        { "id": "pedir", "lectura": "caballeresca", "texto": "«Prestádmelo, padre. Os lo devolveré con una aventura dentro.»",
          "efectos": [{ "objeto": "amadis" }, { "velo": 1 }, { "confianza": { "cura": 1 } }, { "poner": "c_cura_complice" }], "ir": "c_amadis_pedir" },
        { "id": "dejar", "texto": "«Quedáoslo. Leedlo vos, que os hace falta más que a mí.»",
          "efectos": [{ "confianza": { "cura": 2 } }, { "ilusion": 1 }, { "poner": "c_cura_complice" }], "ir": "c_amadis_dejar" },
        { "id": "reproche", "lectura": "llana", "texto": "«Quemasteis los míos y guardáis el vuestro.»",
          "efectos": [{ "confianza": { "cura": -1 } }, { "velo": -1 }, { "poner": "c_cura_avergonzado" }], "ir": "c_amadis_reproche" }
      ]
    },

    "c_amadis_pedir": {
      "lineas": [
        { "habla": "cura", "texto": "(Lo duda mucho rato. Luego te lo pone en las manos como quien entrega un niño.) Con una condición: que no se entere el ama. Ni el obispo." },
        { "habla": "cuerpo", "texto": "Pesa como un ladrillo. Uno de los de tu pared, quizá." },
        { "habla": "cronista", "texto": "Un hombre que salió de su casa por culpa de los libros vuelve a salir con uno bajo el brazo. Alguien dirá que no aprendiste nada. Alguien se equivocará." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Guardarlo bajo el jubón.", "ir": "c_sacristia" } ]
    },

    "c_amadis_dejar": {
      "lineas": [
        { "habla": "narrador", "texto": "El cura se queda mirando el libro, luego a ti. Lo vuelve a guardar en el arcón, pero esta vez encima de la casulla, no debajo." },
        { "habla": "cura", "texto": "Sois mejor lector que yo, señor {nombre}. Yo nunca he sabido dejar un libro a medias." },
        { "habla": "piedad", "texto": "Le has devuelto algo que no sabía que había perdido: el permiso para que le guste." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Cerrar tú mismo el arcón.", "ir": "c_sacristia" } ]
    },

    "c_amadis_reproche": {
      "lineas": [
        { "habla": "narrador", "texto": "El cura se pone colorado hasta la tonsura. Guarda el libro sin decir nada." },
        { "habla": "barbero", "texto": "Hombre, señor, eso no ha estado bien." },
        { "habla": "juicio", "texto": "Ha estado justo. Que no es lo mismo que bien, eso te lo concedo." },
        { "habla": "piedad", "texto": "Tenías razón y le has hecho daño. Las dos cosas a la vez. Ya sabes cómo es eso." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Sostenerle la mirada.", "ir": "c_sacristia" } ]
    },

    "c_secreto_fallo": {
      "efectos": [{ "poner": "c_cura_ofendido" }, { "confianza": { "cura": -1 } }],
      "lineas": [
        { "habla": "narrador", "texto": "Ves en la cara del cura un temblor, una culpa antigua. Y la culpa, en tu cabeza, encuentra enseguida su sitio en la historia." },
        { "habla": "tu", "texto": "«Padre, veo que algo os pesa en el alma. Arrodillaos, que yo os escucho.»" },
        { "habla": "cura", "texto": "¿Que me arrodille… yo… ante vos… en mi sacristía?" },
        { "habla": "piedad", "texto": "No era culpa. Era vergüenza. Y ahora, además, es enfado." },
        { "habla": "cronista", "texto": "Se puede leer a una persona al revés, como un libro puesto boca abajo. Acabas de hacerlo." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Toser y cambiar de tema.", "ir": "c_sacristia" } ]
    },

    "c_cronista_fallo": {
      "efectos": [{ "poner": "c_citas_futuras" }, { "ilusion": -1 }],
      "lineas": [
        { "habla": "tu", "texto": "«Bien sé yo, padre, lo que pasó en el escrutinio, como se cuenta en el capítulo cincuenta y dos de la segunda parte…»" },
        { "habla": "cura", "texto": "¿Segunda parte? ¿De qué?" },
        { "habla": "cronista", "texto": "Te has adelantado demasiado. Esa parte aún no está escrita. Ni siquiera la primera está terminada: estás dentro de ella." },
        { "habla": "barbero", "texto": "(Al cura, en voz baja.) Os lo dije. Le ha vuelto." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Callarte antes de citar el capítulo setenta y cuatro.", "ir": "c_sacristia" } ]
    },

    "c_desafio_exito": {
      "efectos": [{ "poner": "c_cura_de_memoria" }, { "velo": 1 }, { "confianza": { "cura": 1 } }, { "folio": 1 }],
      "lineas": [
        { "habla": "tu", "texto": "«Licenciado Pero Pérez: juzgasteis a mis libros sin oírlos. Os reto a sostener vuestra sentencia aquí mismo, a fuerza de razones, como se hace entre caballeros.»" },
        { "habla": "narrador", "texto": "El cura parpadea. Y luego, contra todo pronóstico, se le iluminan los ojos." },
        { "habla": "cura", "texto": "¿A razones? Sea. Pero vos citáis y yo respondo." },
        { "habla": "narrador", "texto": "Le recitas el principio de una batalla de Amadís y el cura, sin darse cuenta, termina la frase por ti. Palabra por palabra. Se queda blanco." },
        { "habla": "juicio", "texto": "Se sabe Amadís de memoria. Nadie se sabe de memoria un libro que desprecia." },
        { "habla": "barbero", "texto": "Esto lo ha ganado el señor {nombre}, padre. Con perdón." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Hacerle una reverencia de torneo.", "ir": "c_sacristia" } ]
    },

    "c_desafio_fallo": {
      "efectos": [{ "poner": "c_escandalo" }, { "aliento": -1 }, { "velo": 1 }, { "confianza": { "cura": -1 } }],
      "lineas": [
        { "habla": "narrador", "texto": "Echas mano a la espada que no llevas y encuentras un candelero. Lo blandes. La pila del agua bendita, que estaba detrás, opina distinto: vuelca, y tú con ella." },
        { "habla": "cuerpo", "texto": "El suelo de una sacristía es de piedra, y la piedra no ha leído a nadie." },
        { "habla": "barbero", "texto": "¡Quieto, señor, quieto, que es el candelero bueno!" },
        { "habla": "caballeria", "texto": "Ha sido un encantamiento del suelo. Muy común en iglesias." },
        { "habla": "juicio", "texto": "Mojado, magullado y en deuda con un candelero. Anoto." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Levantarte con toda la dignidad que permite el agua bendita.", "ir": "c_sacristia" } ]
    },

    "c_decision": {
      "vineta": "sacristia",
      "lineas": [
        { "habla": "cura", "texto": "Y bien, señor {nombre}. Ya sabéis lo que hay que saber. Os pido una cosa: quedaos en casa este invierno. Comed. Dormid. Dejad que se os cure el costado." },
        { "habla": "cura", "si": { "flags": ["c_cura_complice"] }, "texto": "(Más bajo.) Y si os aburrís, ya buscaremos algo que leer. Con moderación." },
        { "habla": "cura", "si": { "flags": ["c_cura_ofendido"] }, "texto": "(Seco.) Y procurad no confesar a nadie más por el camino." },
        { "habla": "cura", "si": { "flags": ["c_escandalo"] }, "texto": "(Mirando el charco de agua bendita.) Os lo pido por la salud de mis candeleros." },
        { "habla": "juicio", "pasiva": true, "si": { "habilidadMin": { "juicio": 3 } }, "texto": "Mientras habla, el cura mira dos veces por el ventanuco. Hacia la calle de abajo. Hacia la casa de Sancho Panza." },
        { "habla": "caballeria", "texto": "Un invierno en casa es un libro con las páginas en blanco." },
        { "habla": "cuerpo", "texto": "Un invierno en casa es olla caliente todos los días. Lo digo por decir." }
      ],
      "opciones": [
        { "id": "permiso", "lectura": "llana", "texto": "«Saldré, padre. Pero no huyendo: con vuestra bendición, y volveré cuando digáis.»",
          "tirada": { "id": "tc_permiso", "habilidad": "juicio", "dificultad": 12,
            "modificadores": [
              { "si": { "flags": ["c_cura_complice"] }, "valor": 2, "texto": "Compartís un secreto" },
              { "si": { "flags": ["c_bacia_devuelta"] }, "valor": 1, "texto": "Devolviste la bacía" },
              { "si": { "flags": ["c_sabe_todo"] }, "valor": 1, "texto": "Ya no hay mentiras entre vosotros" },
              { "si": { "flags": ["c_cura_ofendido"] }, "valor": -2, "texto": "Le has ofendido" },
              { "si": { "flags": ["c_escandalo"] }, "valor": -2, "texto": "El agua bendita sigue en el suelo" }
            ],
            "exito": "c_fin_permiso", "fallo": "c_permiso_fallo" } },
        { "id": "complice", "lectura": "doble", "si": { "flags": ["c_cura_complice"] },
          "texto": "«Venid conmigo a leer el mundo, padre. A escondidas, como leéis vos.»", "ir": "c_fin_complice" },
        { "id": "huida", "lectura": "caballeresca", "texto": "«Nadie encierra a un caballero.» Salir por la puerta grande.",
          "efectos": [{ "velo": 1 }], "ir": "c_fin_huida" },
        { "id": "casa", "texto": "«Tenéis razón. Me quedo.»", "ir": "c_fin_casa" }
      ]
    },

    "c_permiso_fallo": {
      "efectos": [{ "ilusion": -1 }],
      "lineas": [
        { "habla": "cura", "texto": "No, señor. Con mi bendición, no. La última vez volvisteis atravesado en un jumento. No pienso bendecir el siguiente jumento." },
        { "habla": "juicio", "texto": "Argumento sólido. Lo detesto." }
      ],
      "opciones": [
        { "id": "amigo", "texto": "Si la razón no sirve, probar otra cosa: hablarle como a un amigo, no como a un cura.",
          "tirada": { "id": "tc_amigo", "habilidad": "piedad", "dificultad": 12,
            "modificadores": [{ "si": { "flags": ["c_cura_rie"] }, "valor": 2, "texto": "Hoy os habéis reído juntos" }],
            "exito": "c_fin_permiso", "fallo": "c_amigo_fallo" } },
        { "id": "huida", "lectura": "caballeresca", "texto": "Irte igualmente, sin bendición.", "efectos": [{ "velo": 1 }], "ir": "c_fin_huida" },
        { "id": "casa", "texto": "Rendirte. Quedarte en casa.", "ir": "c_fin_casa" }
      ]
    },

    "c_amigo_fallo": {
      "lineas": [
        { "habla": "tu", "texto": "«Pero Pérez. Nos conocemos desde que éramos así de altos. Déjame ir.»" },
        { "habla": "cura", "texto": "Precisamente porque te conozco desde que eras así de alto, no." },
        { "habla": "piedad", "texto": "Tiene miedo por ti. Y el miedo de un amigo no se convence: se acompaña." }
      ],
      "opciones": [
        { "id": "huida", "lectura": "caballeresca", "texto": "Irte igualmente, sin bendición.", "efectos": [{ "velo": 1 }], "ir": "c_fin_huida" },
        { "id": "casa", "texto": "Quedarte en casa.", "ir": "c_fin_casa" }
      ]
    },

    "c_fin_permiso": {
      "final": true,
      "siguiente": "sancho",
      "vineta": "sacristia",
      "efectos": [{ "poner": "salida_con_permiso" }, { "confianza": { "cura": 1 } }],
      "lineas": [
        { "habla": "narrador", "texto": "El cura suspira como quien firma algo que no quiere firmar. Luego levanta la mano y te bendice, despacio, con la cruz bien hecha." },
        { "habla": "cura", "texto": "Antes de San Juan, en casa. Y no salgáis solo. Llevad a alguien que os quiera… o que, al menos, sepa volver." },
        { "habla": "juicio", "texto": "«Que sepa volver». Lo dice como quien ya tiene a alguien pensado." },
        { "habla": "narrador", "texto": "Cuando sales, el cura se queda en la puerta de la iglesia, mirando calle abajo. Hacia la casa de Sancho Panza." },
        { "habla": "cronista", "texto": "Fin del capítulo. Sales con permiso. Es la primera vez que un caballero andante lleva bendición y fecha de vuelta." }
      ]
    },

    "c_fin_complice": {
      "final": true,
      "siguiente": "sancho",
      "vineta": "sacristia",
      "efectos": [{ "poner": "salida_complice" }, { "folio": 1 }],
      "lineas": [
        { "habla": "cura", "texto": "¿Yo? ¿A mis años? ¿Con la misa de doce?" },
        { "habla": "narrador", "texto": "Pero se ríe, y en la risa hay un sí que no puede decir. Te acompaña hasta la puerta con la mano en tu hombro." },
        { "habla": "cura", "texto": "No puedo ir, señor {nombre}. Pero escribidme. Contádmelo todo. Lo leeré debajo de la manta." },
        { "habla": "cura", "texto": "Y no vayáis solo. Ya me encargo yo de eso." },
        { "habla": "juicio", "texto": "«Ya me encargo yo». Anota esa frase. Va a importar." },
        { "habla": "cronista", "texto": "Fin del capítulo. Has convertido a tu carcelero en tu primer lector. Bacía y yelmo, también para él." }
      ]
    },

    "c_fin_huida": {
      "final": true,
      "siguiente": "sancho",
      "vineta": "sacristia",
      "efectos": [{ "poner": "salida_huida" }, { "confianza": { "cura": -1 } }],
      "lineas": [
        { "habla": "narrador", "texto": "Das media vuelta y sales. La puerta de la iglesia, que pesa como una losa, se abre a la primera: hasta las puertas se apartan de un hombre decidido." },
        { "habla": "cura", "texto": "(A tu espalda.) ¡Señor {nombre}! ¡Señor…! Nicolás, corre. Ya sabes adónde." },
        { "habla": "barbero", "texto": "¿A casa de…?" },
        { "habla": "cura", "texto": "¡Corre!" },
        { "habla": "caballeria", "texto": "¡Así se sale de una mazmorra! Sin mirar atrás." },
        { "habla": "piedad", "texto": "Has mirado atrás. Un poco. El cura tenía cara de padre." },
        { "habla": "cronista", "texto": "Fin del capítulo. Huyes de los que te quieren. En los libros esto siempre sale bien. En los libros." }
      ]
    },

    "c_fin_casa": {
      "final": true,
      "vineta": "alcoba",
      "efectos": [{ "poner": "salida_ninguna" }],
      "lineas": [
        { "habla": "narrador", "texto": "Vuelves a casa del brazo del cura. El ama llora de alivio; Antonia te prepara la cama." },
        { "habla": "narrador", "texto": "Esa noche, por la ventana, ves pasar a Sancho Panza con las alforjas hechas. Se para delante de tu puerta. Espera un rato. Se va." },
        { "habla": "cuerpo", "texto": "Olla caliente. Sábanas limpias. No está tan mal." },
        { "habla": "caballeria", "texto": "…" },
        { "habla": "cronista", "texto": "Y así el libro se queda sin segunda salida. Alguien tenía unas alforjas hechas para ti. Nunca sabrás por qué." }
      ]
    },

    "c_desaliento": {
      "efectos": [{ "ilusion": 2 }],
      "lineas": [
        { "habla": "narrador", "texto": "De pronto la sacristía se vuelve muy grande y tú muy pequeño. Te sientas en un banco, entre una casulla y un cirio." },
        { "habla": "piedad", "texto": "El barbero te pone una mano en el hombro. Huele a jabón. No dice nada, y lo agradeces." },
        { "habla": "caballeria", "texto": "Hasta Amadís lloró en la Peña Pobre. Y luego se levantó." }
      ],
      "alVolver": [
        { "habla": "narrador", "texto": "Otra vez el banco. Otra vez la mano del barbero. Ya no hace falta decir nada." }
      ],
      "opciones": [ { "id": "levantarse", "texto": "Respirar hondo y levantarte.", "efectos": [{ "ilusion": 1 }], "ir": "@volver" } ]
    },

    "c_desmayo": {
      "efectos": [{ "aliento": 2 }],
      "lineas": [
        { "habla": "narrador", "texto": "El costado dice basta. Te apoyas en la cajonera de los ornamentos y se te nubla la vista." },
        { "habla": "cuerpo", "texto": "Dos días en cama y ya estás otra vez dando guerra. Siéntate." },
        { "habla": "cura", "texto": "Nicolás, el vino de consagrar. No: el otro. El bueno." }
      ],
      "opciones": [ { "id": "levantarse", "texto": "Beber un sorbo y levantarte.", "ir": "@volver" } ]
    }
  },

  "consecuencias": [
    { "si": { "flags": ["salida_con_permiso"] }, "texto": "Sales con la bendición del cura y la promesa de volver antes de San Juan." },
    { "si": { "flags": ["salida_complice"] }, "texto": "El cura será tu lector secreto. Ha dicho que «se encarga» de que no vayas solo." },
    { "si": { "flags": ["salida_huida"] }, "texto": "Has huido de la sacristía. El cura ha mandado al barbero a casa de alguien, corriendo." },
    { "si": { "flags": ["salida_ninguna"] }, "texto": "Te has quedado en casa. Esta historia no tendrá segunda salida… salvo que vuelvas a empezar." },
    { "si": { "flags": ["c_sabe_todo"] }, "texto": "Sabes toda la verdad de la pared: la mandó el cura y la levantó el barbero." },
    { "si": { "flags": ["c_cura_miente"] }, "texto": "El cura te ha mentido a la cara. No le ha salido bien, pero lo ha intentado." },
    { "si": { "flags": ["c_amadis_salvado"] }, "texto": "Sabes que el cura salvó Amadís de Gaula del fuego, y por qué." },
    { "si": { "objeto": "amadis" }, "texto": "Llevas Amadís de Gaula bajo el jubón. Ni el ama ni el obispo deben saberlo." },
    { "si": { "flags": ["c_cura_avergonzado"] }, "texto": "Le echaste en cara al cura su libro escondido. Tenías razón; él no lo olvidará." },
    { "si": { "flags": ["c_cura_ofendido"] }, "texto": "Quisiste confesar al cura en su propia sacristía. Está ofendido." },
    { "si": { "flags": ["c_cura_de_memoria"] }, "texto": "Ganaste un duelo de citas: el cura se sabe Amadís de memoria." },
    { "si": { "flags": ["c_escandalo"] }, "texto": "Volcaste el agua bendita con un candelero. Lo sabrá todo el lugar antes de la noche." },
    { "si": { "flags": ["c_bacia_devuelta"] }, "texto": "Devolviste la bacía a maese Nicolás. Te debe un favor." },
    { "si": { "flags": ["c_deuda_barbero"] }, "texto": "Le debes seis reales al barbero por la diferencia entre una bacía y un yelmo." },
    { "si": { "flags": ["c_cura_rie"] }, "texto": "Hiciste reír al cura con el baciyelmo." },
    { "si": { "flags": ["c_citas_futuras"] }, "texto": "Citaste un capítulo que aún no se ha escrito. El barbero cree que te ha vuelto la locura." }
  ]
};
