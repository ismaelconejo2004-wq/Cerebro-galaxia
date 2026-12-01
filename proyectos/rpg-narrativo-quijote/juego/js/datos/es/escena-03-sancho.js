/* Escena 3: «El escudero que no sabía leer». Cierre del acto I.
   Tarde y primera noche fuera. El hidalgo recluta a Sancho, que acepta demasiado
   deprisa: el cura le ha pagado para acompañarle y traerle de vuelta (arco original
   del juego, ver documento de diseño 3.2). La carta del cura es invención propia.
   Ids con prefijo s_ / ts_. Todo lo que va entre QQQ.DATOS.escenas[...] = y el punto
   y coma final es JSON válido. */
QQQ.DATOS.escenas["sancho"] = {
  "id": "sancho",
  "titulo": "El escudero que no sabía leer",
  "inicio": "s_corral",
  "cierre": "Fin del Acto I. Continuará en el Acto II, «Los caminos de Montiel»: Andrés y su amo, la venta, el manuscrito que cuenta tu vida antes de que ocurra… y los molinos.",
  "especiales": { "sinIlusion": "s_desaliento", "sinAliento": "s_desmayo" },
  "nodos": {

    "s_corral": {
      "vineta": "corral",
      "lineas": [
        { "habla": "narrador", "texto": "Cae la tarde sobre el corral de los Panza. Gallinas, un asno rucio, ropa tendida y una higuera que da más sombra que higos." },
        { "habla": "narrador", "si": { "flags": ["salida_huida"] }, "texto": "Llegas con prisa, mirando atrás. Al doblar la esquina te cruzas con maese Nicolás, que sale de este mismo corral sin aliento y no te saluda." },
        { "habla": "narrador", "si": { "flags": ["salida_con_permiso"] }, "texto": "Llegas despacio. Por primera vez en tu vida de caballero, tienes permiso." },
        { "habla": "narrador", "si": { "flags": ["salida_complice"] }, "texto": "Llegas con el paso ligero de quien comparte un secreto con un cura." },
        { "habla": "narrador", "texto": "Sancho Panza está remendando una albarda. Teresa, su mujer, echa grano a las gallinas y te mira como se mira una nube de granizo." },
        { "habla": "sancho", "texto": "¡Señor {nombre}! ¿Vos por aquí, y a estas horas?" },
        { "habla": "sancho", "si": { "objeto": "yelmo" }, "texto": "¿Todavía con la bacía en la cabeza? Pues os favorece, mirad lo que os digo." },
        { "habla": "sancho", "si": { "flags": ["cabeza_enyesada"] }, "texto": "Y ya se os ha quitado la nieve de la barba. Casi toda." },
        { "habla": "cuerpo", "texto": "Huele a pan de la mañana. Llevas todo el día sin comer." },
        { "habla": "juicio", "pasiva": true, "si": { "habilidadMin": { "juicio": 3 } }, "texto": "Junto a la puerta hay unas alforjas llenas y atadas. ¿Quién hace el equipaje antes de que le propongan el viaje?" }
      ],
      "alVolver": [
        { "habla": "narrador", "texto": "Sancho sigue con la albarda; Teresa, con las gallinas. Los dos te escuchan sin mirarte." }
      ],
      "opciones": [
        { "id": "insula", "lectura": "caballeresca", "si": { "sinFlags": ["s_promesa"] }, "texto": "Prometerle una ínsula para que la gobierne.",
          "tirada": { "id": "ts_insula", "habilidad": "caballeria", "dificultad": 10,
            "modificadores": [{ "si": { "objeto": "amadis" }, "valor": 1, "texto": "Llevas Amadís bajo el jubón" }],
            "exito": "s_insula_exito", "fallo": "s_insula_fallo" } },
        { "id": "salario", "lectura": "llana", "si": { "sinFlags": ["s_promesa"] }, "texto": "Ofrecerle un salario, como a un hombre de bien.",
          "tirada": { "id": "ts_salario", "habilidad": "juicio", "dificultad": 12, "exito": "s_salario_exito", "fallo": "s_salario_fallo" } },
        { "id": "verdad", "lectura": "doble",
          "si": { "sinFlags": ["s_promesa"], "alguna": [{ "flags": ["lectura_doble"] }, { "idea": "baciyelmo" }, { "flags": ["salida_complice"] }] },
          "texto": "Decirle la verdad: no sabes si hay ínsulas, ni gigantes, ni vuelta.", "ir": "s_verdad" },
        { "id": "teresa", "texto": "Mirar a Teresa, no a Sancho.",
          "tirada": { "id": "ts_teresa", "habilidad": "piedad", "dificultad": 12, "exito": "s_teresa_exito", "fallo": "s_teresa_fallo" } },
        { "id": "alforjas", "unaVez": true, "texto": "«¿Ya tienes hechas las alforjas, Sancho?»", "ir": "s_alforjas" },
        { "id": "vienes", "si": { "flags": ["s_promesa"] }, "texto": "«Entonces, ¿vienes?»", "ir": "s_acepta" }
      ]
    },

    "s_insula_exito": {
      "efectos": [{ "poner": ["s_promesa", "promesa_insula"] }, { "velo": 1 }, { "confianza": { "sancho": 1 } }],
      "lineas": [
        { "habla": "tu", "texto": "«Sancho, amigo: a los caballeros les suceden aventuras en las que se ganan ínsulas como quien coge peras. Y la primera que gane será para ti, que la gobernarás.»" },
        { "habla": "cronista", "cita": "paráfrasis de I, 7", "texto": "Le dijo que en cualquier aventura podía ganar, en un abrir y cerrar de ojos, alguna ínsula, y dejarle a él por gobernador de ella." },
        { "habla": "sancho", "texto": "Gobernador… (Lo dice despacio, como quien prueba un vino.) ¿Y un gobernador come caliente todos los días?" },
        { "habla": "caballeria", "texto": "Lo tiene. Ya lo tiene. Mírale los ojos." },
        { "habla": "piedad", "texto": "Mírale también las manos: no han soltado la albarda. Está pensando en otra cosa." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Dejar que la ínsula le haga efecto.", "ir": "s_corral" } ]
    },

    "s_insula_fallo": {
      "efectos": [{ "poner": ["s_promesa", "promesa_insula", "s_teresa_burla"] }, { "ilusion": -1 }],
      "lineas": [
        { "habla": "tu", "texto": "«…una ínsula con torres de alabastro, puerto de mar, cien caballeros a tu servicio y un dragón domesticado para los días de fiesta…»" },
        { "habla": "sancho", "texto": "¿Y tiene pozo? Que sin pozo no hay huerta." },
        { "habla": "teresa", "texto": "¡Gobernador! ¡Si no sabe gobernar ni el asno, que se le para en cada esquina!" },
        { "habla": "juicio", "texto": "El dragón sobraba. Siempre sobra el dragón." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Recoger la ínsula con la poca dignidad que queda.", "ir": "s_corral" } ]
    },

    "s_salario_exito": {
      "efectos": [{ "poner": ["s_promesa", "promesa_salario"] }, { "velo": -1 }, { "confianza": { "teresa": 1, "sancho": 1 } }, { "folio": 1 }],
      "lineas": [
        { "habla": "tu", "texto": "«Te pagaré un salario, Sancho. Tanto al mes, contado y pagado, y si hay ínsula, mejor; y si no, que no te falte el pan.»" },
        { "habla": "narrador", "texto": "Haces la cuenta en voz alta, con los dedos, y te sale bien. Teresa deja de echar grano." },
        { "habla": "teresa", "texto": "Eso ya es hablar como un cristiano." },
        { "habla": "sancho", "texto": "Y como un hidalgo con cabeza, que hoy la tenéis en su sitio." },
        { "habla": "caballeria", "texto": "Ningún escudero de Amadís cobró jamás un maravedí." },
        { "habla": "juicio", "texto": "Y así les fue a los escuderos de Amadís, que nadie se acuerda de su nombre." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Darle la mano para cerrar el trato.", "ir": "s_corral" } ]
    },

    "s_salario_fallo": {
      "efectos": [{ "poner": ["s_promesa", "promesa_salario", "deuda_sancho"] }, { "ilusion": -1 }],
      "lineas": [
        { "habla": "narrador", "texto": "Empiezas a contar con los dedos. A la tercera mano te pierdes. A la cuarta, has ofrecido más ducados de los que valen tu casa y tu rocín juntos." },
        { "habla": "sancho", "texto": "¡Hecho! ¡Hecho, señor, que me lo apunte Teresa!" },
        { "habla": "teresa", "texto": "Yo no sé apuntar, Sancho." },
        { "habla": "juicio", "texto": "Le debes a tu escudero una fortuna que no tienes. La aventura empieza con una deuda. Como casi todas." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Fingir que lo tenías todo calculado.", "ir": "s_corral" } ]
    },

    "s_verdad": {
      "efectos": [{ "poner": ["s_promesa", "trato_honesto"] }, { "confianza": { "sancho": 2 } }, { "folio": 1 }],
      "lineas": [
        { "habla": "tu", "texto": "«No sé si hay ínsulas, Sancho. No sé si hay gigantes. No sé siquiera si volveremos. Sé que tengo que salir, y que no quiero salir solo.»" },
        { "habla": "narrador", "texto": "Sancho deja la albarda. Te mira un rato largo, sin parpadear, como mira el cielo antes de segar." },
        { "habla": "sancho", "texto": "Pues mirad: eso es lo primero que me decís en mi vida que me creo." },
        { "habla": "teresa", "texto": "(Muy bajo.) Ay, Sancho." },
        { "habla": "piedad", "texto": "Algo se le ha movido por dentro. Algo que no tiene que ver contigo. O sí." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Esperar su respuesta.", "ir": "s_corral" } ]
    },

    "s_teresa_exito": {
      "efectos": [{ "poner": "sospecha_monedas" }, { "confianza": { "teresa": 1 } }, { "folio": 1 }],
      "lineas": [
        { "habla": "narrador", "texto": "Teresa no tiene miedo de ti. Tiene miedo por Sancho. Y algo más: cada vez que te mira, se lleva la mano al delantal, donde abulta una bolsa pequeña." },
        { "habla": "narrador", "texto": "Al agacharse a por el grano, la bolsa suena. Monedas. Nuevas, por el sonido." },
        { "habla": "teresa", "texto": "Señor {nombre}: os lo llevéis o no, traédmelo entero. Que tengo hijos y una sola albarda." },
        { "habla": "juicio", "texto": "Una familia de labradores con monedas nuevas el mismo día en que tú decides salir. Coincidencia es una palabra muy cómoda." },
        { "habla": "piedad", "texto": "No te acusa de nada. Te pide un favor. Escúchalo." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Prometerle que se lo devolverás entero.", "efectos": [{ "poner": "promesa_teresa" }], "ir": "s_corral" } ]
    },

    "s_teresa_fallo": {
      "efectos": [{ "poner": "promesa_condado" }, { "confianza": { "teresa": -1 } }],
      "lineas": [
        { "habla": "narrador", "texto": "Ves que Teresa te mira con intensidad. Y en tu cabeza, esa mirada encuentra enseguida su sitio en la historia." },
        { "habla": "tu", "texto": "«No temáis, señora Teresa. Si Sancho gobierna una ínsula, vos seréis condesa, y vuestras hijas casarán con duques.»" },
        { "habla": "teresa", "texto": "Mi hija casará con quien la quiera, y yo con condesas no me trato. Llevaos a Sancho si queréis, pero a mí no me hagáis señora, que no sé andar con chapines." },
        { "habla": "piedad", "texto": "No quería títulos. Quería que volviera. Lo has leído al revés, otra vez." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Toser y volver a Sancho.", "ir": "s_corral" } ]
    },

    "s_alforjas": {
      "efectos": [{ "poner": "sospecha_alforjas" }],
      "lineas": [
        { "habla": "sancho", "texto": "¿Las alforjas? Ah, ¿esas? No, esas… esas son para… para ir a por leña. Al monte. Mañana. O pasado." },
        { "habla": "teresa", "texto": "(Tose.)" },
        { "habla": "juicio", "texto": "Para ir a por leña se lleva un hacha, no queso, pan, una bota de vino y una muda limpia." },
        { "habla": "caballeria", "texto": "¡Un escudero que adivina la llamada de su señor! Es una señal." },
        { "habla": "piedad", "texto": "Le ha dado vergüenza que le preguntes. Mucha. Más de la que da una mentira sobre leña." }
      ],
      "opciones": [ { "id": "seguir", "texto": "No insistir. De momento.", "ir": "s_corral" } ]
    },

    "s_acepta": {
      "efectos": [{ "idea": "refranes" }],
      "lineas": [
        { "habla": "sancho", "texto": "Voy. Claro que voy. Si ya lo decía mi abuelo: al buen pagador no le duelen prendas, y donde una puerta se cierra, otra se abre." },
        { "habla": "juicio", "texto": "Ha dicho que sí antes de que terminaras la pregunta. Los hombres prudentes no aceptan así. Los hombres pagados, sí." },
        { "habla": "caballeria", "texto": "Los escuderos leales aceptan así." },
        { "habla": "cuerpo", "texto": "Lleva queso en las alforjas. Eso es lo importante." },
        { "habla": "cronista", "pasiva": true, "si": { "habilidadMin": { "cronista": 2 } }, "texto": "Él no sabe leer. Tú no sabes no leer. Va a ser un viaje interesante." }
      ],
      "opciones": [
        { "id": "noche", "lectura": "caballeresca", "texto": "Partir esta misma noche, a escondidas, como en el libro.",
          "efectos": [{ "poner": "salida_nocturna" }], "ir": "s_partida" },
        { "id": "despedida", "texto": "Despedirte antes del ama y de Antonia.", "ir": "s_despedida" }
      ]
    },

    "s_partida": {
      "lineas": [
        { "habla": "narrador", "texto": "Esperáis a que se duerma el lugar. Sancho sale por la puerta del corral con el rucio de la rienda; tú, por la tuya, con Rocinante y sin hacer ruido." },
        { "habla": "cronista", "cita": "paráfrasis de I, 7", "texto": "Sin despedirse Sancho de sus hijos y mujer, ni el hidalgo de su ama y sobrina, salieron una noche del lugar sin que persona los viese." },
        { "habla": "piedad", "texto": "Antonia dejará la vela encendida toda la noche. Lo sabes." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Cabalgar hasta que no se vea el campanario.", "ir": "s_noche" } ]
    },

    "s_despedida": {
      "efectos": [{ "poner": "s_despedido" }, { "ilusion": 1 }],
      "lineas": [
        { "habla": "narrador", "texto": "En la cocina, el ama finge que no llora y Antonia finge que no la ve." },
        { "habla": "antonia", "si": { "flags": ["promesa_rescatar"] }, "texto": "Tío… lo del cautiverio. No hace falta que me rescatéis. Solo volved." },
        { "habla": "antonia", "si": { "alguna": [{ "flags": ["sabe_cura_por_amor"] }, { "confianzaMin": { "antonia": 1 } }] }, "texto": "Tomad: pan, una vela y yesca. Para que leáis de noche lo que sea que leáis ahora." },
        { "habla": "ama", "si": { "flags": ["lectura_doble"] }, "texto": "La olla estará caliente. Os lo dije y lo cumplo." },
        { "habla": "ama", "si": { "flags": ["salida_huida"] }, "texto": "El señor cura ha estado aquí. No ha dicho nada. Eso es lo que más miedo me da." },
        { "habla": "piedad", "texto": "Despedirse es la mitad de volver." },
        { "habla": "caballeria", "texto": "Ningún caballero se despidió jamás de su ama." },
        { "habla": "juicio", "texto": "Ningún caballero tuvo un ama que le guardara la olla. Anoto la diferencia." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Salir al camino, donde espera Sancho.", "ir": "s_noche" } ]
    },

    "s_noche": {
      "vineta": "noche",
      "lineas": [
        { "habla": "narrador", "texto": "Primera noche fuera. Una encina, una hoguera pequeña, el Campo de Montiel negro hasta donde alcanza la vista. Sancho ronca con la cabeza sobre las alforjas." },
        { "habla": "narrador", "texto": "De una de ellas asoma un papel doblado en cuatro, con un sello de cera roja." },
        { "habla": "cuerpo", "texto": "Hace frío. Y el suelo tiene piedras que no salen en ningún libro." },
        { "habla": "caballeria", "texto": "Mira las estrellas. Cada una es una aventura que todavía no has tenido." },
        { "habla": "juicio", "si": { "alguna": [{ "flags": ["sospecha_alforjas"] }, { "flags": ["sospecha_monedas"] }] }, "texto": "Las alforjas hechas. Las monedas nuevas. Y ahora un papel sellado. Esto ya no es una coincidencia: es un expediente." },
        { "habla": "cronista", "pasiva": true, "si": { "habilidadMin": { "cronista": 2 } }, "texto": "Un papel doblado en una historia nunca es solo un papel." }
      ],
      "opciones": [
        { "id": "leer", "lectura": "llana", "texto": "Coger el papel y leerlo a la luz de la hoguera.",
          "tirada": { "id": "ts_leer", "habilidad": "juicio", "dificultad": 10,
            "modificadores": [{ "si": { "flags": ["s_despedido"], "alguna": [{ "flags": ["sabe_cura_por_amor"] }, { "confianzaMin": { "antonia": 1 } }] }, "valor": 2, "texto": "Antonia te dio una vela" }],
            "exito": "s_carta_leida", "fallo": "s_carta_oscura" } },
        { "id": "freston", "lectura": "caballeresca", "texto": "Ese sello es de Frestón. Romperlo como se rompe un encantamiento.",
          "tirada": { "id": "ts_freston", "habilidad": "caballeria", "dificultad": 12, "exito": "s_carta_freston", "fallo": "s_carta_quemada" } },
        { "id": "respetar", "texto": "Dejarlo donde está. Las cartas ajenas no se leen.",
          "efectos": [{ "confianza": { "sancho": 1 } }], "ir": "s_carta_respetada" }
      ]
    },

    "s_carta_leida": {
      "efectos": [{ "poner": "sabe_trato" }, { "velo": -1 }, { "folio": 1 }],
      "lineas": [
        { "habla": "narrador", "texto": "La letra es la del cura: la conoces de los sermones que te pasaba para corregir. Dice así:" },
        { "habla": "narrador", "texto": "«Recibí del licenciado Pero Pérez seis ducados, a cuenta, por acompañar al señor {nombre} adonde se le antoje y traerlo de vuelta a su casa, sano y entero, antes de San Juan. Y porque no sé escribir, lo firma por mí maese Nicolás. +»" },
        { "habla": "narrador", "texto": "Debajo, una cruz torcida. La de Sancho." },
        { "habla": "juicio", "texto": "Ahí lo tienes. Tu escudero es tu alguacil. El cura no te encerró en casa: te ha puesto una casa con patas." },
        { "habla": "caballeria", "texto": "¡Traición! ¡Vendido por seis ducados, como un…!" },
        { "habla": "piedad", "texto": "Seis ducados es mucho dinero para una casa con hijos. Y ha firmado con una cruz: no ha podido leer lo que firmaba." },
        { "habla": "cronista", "texto": "Él no sabe leer. Tú no sabes no leer. Ya estáis empatados en algo." }
      ],
      "opciones": [
        { "id": "cuentas", "lectura": "llana", "texto": "Despertarle y pedirle cuentas.", "ir": "s_fin_cuentas" },
        { "id": "callar", "texto": "Guardarte la carta y callar.", "efectos": [{ "objeto": "carta" }], "ir": "s_fin_callar" },
        { "id": "devolver", "texto": "Volver a meterla en las alforjas, como si no la hubieras leído.", "ir": "s_fin_devolver" },
        { "id": "escribir", "lectura": "doble", "si": { "alguna": [{ "idea": "baciyelmo" }, { "flags": ["trato_honesto"] }, { "habilidadMin": { "cronista": 3 } }] },
          "texto": "Escribir debajo, con un tizón de la hoguera: «Leído. Y aun así, vamos».", "ir": "s_fin_escrito" }
      ]
    },

    "s_carta_oscura": {
      "efectos": [{ "poner": "carta_a_medias" }, { "ilusion": -1 }],
      "lineas": [
        { "habla": "narrador", "texto": "La hoguera baila más de lo que alumbra. Entre sombras alcanzas a leer tres cosas: «seis ducados», «Pero Pérez» y «de vuelta». El resto es humo." },
        { "habla": "juicio", "texto": "Con tres palabras se puede montar un pleito o una calumnia. No sé cuál de las dos estoy montando." },
        { "habla": "caballeria", "texto": "¡Ducados! ¡Un tesoro encantado!" }
      ],
      "opciones": [
        { "id": "guardar", "texto": "Guardarla para leerla de día.", "efectos": [{ "objeto": "carta" }], "ir": "s_fin_dudas" },
        { "id": "devolver", "texto": "Devolverla a su sitio. No es tuya.", "ir": "s_fin_respeto" }
      ]
    },

    "s_carta_freston": {
      "efectos": [{ "poner": ["sabe_trato", "carta_freston"] }, { "velo": 1 }],
      "lineas": [
        { "habla": "narrador", "texto": "Rompes el sello con la punta de la daga y lees. Lo lees todo, y lo entiendes todo: seis ducados, el cura, volver antes de San Juan, la cruz de Sancho." },
        { "habla": "caballeria", "texto": "Y sin embargo es evidente: Frestón ha imitado la letra del cura para sembrar la discordia entre caballero y escudero. Es su manera. Los libros están llenos de cartas falsas." },
        { "habla": "juicio", "texto": "Está escrito con la letra del cura, en papel del cura y con la cera del cura." },
        { "habla": "caballeria", "texto": "Precisamente. Demasiado perfecto." },
        { "habla": "piedad", "texto": "Prefieres un mago a un amigo que ha cobrado por cuidarte. Lo entiendo. Duele menos." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Vigilar el sueño de Sancho, por si Frestón vuelve.", "ir": "s_fin_freston" } ]
    },

    "s_carta_quemada": {
      "efectos": [{ "poner": "carta_quemada" }, { "ilusion": -1 }],
      "lineas": [
        { "habla": "narrador", "texto": "Para romper el encantamiento, como se hace en los libros, arrojas el papel a la hoguera sin abrirlo. Arde en un momento: primero el sello, luego las letras." },
        { "habla": "cronista", "texto": "Acabas de quemar un papel sin leerlo. Ahora ya sabes cómo se sintió tu biblioteca." },
        { "habla": "juicio", "texto": "Y ahora nunca sabrás qué decía. Felicidades: has hecho exactamente lo que el ama." },
        { "habla": "cuerpo", "texto": "Al menos ha dado un poco de calor." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Mirar las cenizas hasta que se apaguen.", "ir": "s_fin_quemada" } ]
    },

    "s_carta_respetada": {
      "efectos": [{ "poner": "carta_sin_leer" }],
      "lineas": [
        { "habla": "narrador", "texto": "Empujas el papel con un dedo hasta que vuelve a desaparecer dentro de las alforjas." },
        { "habla": "piedad", "texto": "Hay cosas que tiene que contarte él. Cuando pueda. Cuando se atreva." },
        { "habla": "juicio", "texto": "O cuando ya no importe. Que es lo que suele pasar." }
      ],
      "opciones": [ { "id": "seguir", "texto": "Echarte junto al fuego.", "ir": "s_fin_respeto" } ]
    },

    "s_fin_cuentas": {
      "final": true,
      "vineta": "noche",
      "efectos": [{ "poner": "encaro_sancho" }, { "confianza": { "sancho": -1 } }],
      "lineas": [
        { "habla": "narrador", "texto": "Le sacudes del hombro. Sancho abre un ojo, ve el papel en tu mano y abre el otro." },
        { "habla": "sancho", "texto": "…Seis ducados, señor. Seis. Que es lo que gano en medio año doblando el lomo. Y tengo hijos." },
        { "habla": "sancho", "texto": "Pero os voy a decir una cosa, y luego hacéis lo que queráis: por seis ducados se va uno hasta la venta. Hasta aquí he venido por otra cosa. Todavía no sé por cuál." },
        { "habla": "juicio", "texto": "Confiesa y no se disculpa. O es muy listo o es muy honrado. Con Sancho, nunca se sabe." },
        { "habla": "cronista", "texto": "Fin del Acto I. Sabéis los dos lo que hay. A partir de aquí, cada paso que dé tu escudero será una decisión, no un encargo." }
      ]
    },

    "s_fin_callar": {
      "final": true,
      "vineta": "noche",
      "efectos": [{ "poner": "guarda_carta" }],
      "lineas": [
        { "habla": "narrador", "texto": "Doblas la carta en cuatro y te la guardas en el jubón, junto al pecho." },
        { "habla": "narrador", "texto": "Sancho se da la vuelta en sueños y murmura algo de quesos." },
        { "habla": "juicio", "texto": "Ahora tú también tienes un secreto. Y una prueba. Úsala bien." },
        { "habla": "piedad", "texto": "O no la uses nunca. También es una manera de usarla." },
        { "habla": "cronista", "texto": "Fin del Acto I. Lleváis cada uno un papel que el otro no sabe que existe. Así empiezan las grandes amistades. Y los grandes pleitos." }
      ]
    },

    "s_fin_devolver": {
      "final": true,
      "vineta": "noche",
      "efectos": [{ "poner": "perdona_en_silencio" }, { "confianza": { "sancho": 1 } }],
      "lineas": [
        { "habla": "narrador", "texto": "Doblas la carta por sus mismos pliegues y la devuelves a las alforjas, entre el pan y el queso. Nadie sabrá nunca que la has leído." },
        { "habla": "piedad", "texto": "Le has perdonado antes de que te pida perdón. No sé si eso es bondad o soberbia." },
        { "habla": "caballeria", "texto": "Es magnanimidad. Lo hacía Amadís." },
        { "habla": "juicio", "texto": "Amadís no sabía lo que tú sabes ahora." },
        { "habla": "cronista", "texto": "Fin del Acto I. Sabes, y finges no saber. Él sabe, y finge no saber que tú no sabes. Alguien tendrá que hablar primero." }
      ]
    },

    "s_fin_escrito": {
      "final": true,
      "vineta": "noche",
      "efectos": [{ "poner": "nota_escrita" }, { "confianza": { "sancho": 2 } }, { "folio": 1 }],
      "lineas": [
        { "habla": "narrador", "texto": "Coges un tizón de la hoguera y escribes debajo de la cruz de Sancho, con letra grande y torcida: «Leído. Y aun así, vamos.»" },
        { "habla": "narrador", "texto": "Devuelves la carta a las alforjas." },
        { "habla": "juicio", "texto": "Él no sabe leer. Lo has escrito para nadie." },
        { "habla": "cronista", "texto": "No. Lo has escrito para el día en que alguien se lo lea. Ese día llegará, y será mejor que cualquier ínsula." },
        { "habla": "cronista", "texto": "Fin del Acto I. Has hecho lo único que sabes hacer con un papel: añadirle una página." }
      ]
    },

    "s_fin_dudas": {
      "final": true,
      "vineta": "noche",
      "efectos": [{ "poner": "guarda_carta" }],
      "lineas": [
        { "habla": "narrador", "texto": "Te guardas la carta sin acabar de leerla. «Seis ducados», «Pero Pérez», «de vuelta». Las tres palabras te dan vueltas toda la noche." },
        { "habla": "juicio", "texto": "Mañana, con luz, sabrás. O no querrás saber. Ya veremos." },
        { "habla": "cronista", "texto": "Fin del Acto I. Una carta a medio leer es la forma más peligrosa de carta." }
      ]
    },

    "s_fin_freston": {
      "final": true,
      "vineta": "noche",
      "efectos": [{ "objeto": "carta" }],
      "lineas": [
        { "habla": "narrador", "texto": "Pasas la noche en vela, con la lanza cruzada sobre las rodillas, vigilando a tu escudero de un encantador que no viene." },
        { "habla": "narrador", "texto": "Al amanecer, Sancho se despierta, te ve ojeroso y armado, y se asusta." },
        { "habla": "sancho", "texto": "¿Qué ha pasado, señor? ¿Ladrones?" },
        { "habla": "tu", "texto": "«Peor, Sancho. Un sabio. Pero no temas: no ha podido contigo.»" },
        { "habla": "cronista", "texto": "Fin del Acto I. Sabes la verdad y has elegido no creerla. Es una forma de leer. Tiene un precio, y todavía no lo has pagado." }
      ]
    },

    "s_fin_quemada": {
      "final": true,
      "vineta": "noche",
      "lineas": [
        { "habla": "narrador", "texto": "Al amanecer, Sancho rebusca en las alforjas, cada vez más deprisa. No dice qué busca. Tú no preguntas." },
        { "habla": "sancho", "texto": "Nada, señor. Nada. Se me habrá caído en el corral." },
        { "habla": "piedad", "texto": "Tiene miedo de haber perdido algo importante. Y tú sabes que lo ha perdido." },
        { "habla": "cronista", "texto": "Fin del Acto I. Los dos guardáis el mismo silencio por razones distintas. En la segunda parte, alguien preguntará por esa carta." }
      ]
    },

    "s_fin_respeto": {
      "final": true,
      "vineta": "noche",
      "lineas": [
        { "habla": "narrador", "si": { "flags": ["carta_a_medias"] }, "texto": "Devuelves la carta a su sitio, con sus tres palabras a medio leer. «Seis ducados.» «Pero Pérez.» «De vuelta.»" },
        { "habla": "narrador", "texto": "Te echas junto al fuego. Sancho ronca. Las estrellas, sobre el Campo de Montiel, no se parecen a ningún grabado." },
        { "habla": "piedad", "texto": "Has elegido confiar en él sin saber. Es la clase de confianza que más cuesta." },
        { "habla": "juicio", "texto": "Y la que más caro sale cuando falla. Lo anoto, por si acaso." },
        { "habla": "cronista", "texto": "Fin del Acto I. La carta sigue en las alforjas, sin leer. Las cartas sin leer siempre acaban leyéndose." }
      ]
    },

    "s_desaliento": {
      "efectos": [{ "ilusion": 2 }],
      "lineas": [
        { "habla": "narrador", "texto": "De pronto te pesa todo: los cincuenta años, el camino, la idea de no volver. Te sientas en una piedra." },
        { "habla": "piedad", "texto": "Sancho se sienta a tu lado y te pasa un pedazo de queso sin decir nada." },
        { "habla": "sancho", "texto": "Todos los duelos con pan son menos, señor." },
        { "habla": "caballeria", "texto": "Hasta Amadís lloró en la Peña Pobre. Y luego se levantó." }
      ],
      "alVolver": [
        { "habla": "narrador", "texto": "Otra vez la piedra. Otra vez el queso. Sancho ya no dice el refrán: solo te da el queso." }
      ],
      "opciones": [ { "id": "levantarse", "texto": "Comer el queso y levantarte.", "efectos": [{ "ilusion": 1 }], "ir": "@volver" } ]
    },

    "s_desmayo": {
      "efectos": [{ "aliento": 2 }],
      "lineas": [
        { "habla": "narrador", "texto": "Las piernas te fallan. Sancho te coge antes de que llegues al suelo." },
        { "habla": "cuerpo", "texto": "Te lo dije. Cincuenta años y un día sin comer." },
        { "habla": "sancho", "texto": "Pesáis menos que un costal de trigo, señor. Eso no puede ser bueno." }
      ],
      "opciones": [ { "id": "levantarse", "texto": "Apoyarte en Sancho y seguir.", "ir": "@volver" } ]
    }
  },

  "consecuencias": [
    { "si": { "flags": ["promesa_insula"] }, "texto": "Le has prometido a Sancho una ínsula. Lo recordará en cada venta." },
    { "si": { "flags": ["promesa_salario"] }, "texto": "Le pagarás a Sancho un salario. Teresa está de tu parte." },
    { "si": { "flags": ["deuda_sancho"] }, "texto": "Le has prometido a Sancho más dinero del que tienes." },
    { "si": { "flags": ["trato_honesto"] }, "texto": "Le dijiste a Sancho la verdad: que no sabes si hay ínsulas. Es lo primero tuyo que se ha creído." },
    { "si": { "flags": ["promesa_teresa"] }, "texto": "Le prometiste a Teresa devolverle a Sancho entero." },
    { "si": { "flags": ["promesa_condado"] }, "texto": "Le ofreciste a Teresa un condado que no quería." },
    { "si": { "flags": ["s_teresa_burla"] }, "texto": "Teresa se burló de tu ínsula con dragón." },
    { "si": { "flags": ["salida_nocturna"] }, "texto": "Saliste de noche y sin despedirte, como en el libro." },
    { "si": { "flags": ["s_despedido"] }, "texto": "Te despediste del ama y de Antonia antes de salir." },
    { "si": { "flags": ["sabe_trato"], "sinFlags": ["carta_freston"] }, "texto": "Sabes que el cura le pagó a Sancho seis ducados por cuidarte y traerte de vuelta." },
    { "si": { "flags": ["carta_freston"] }, "texto": "Leíste la carta del cura y decidiste que era una falsificación de Frestón." },
    { "si": { "flags": ["encaro_sancho"] }, "texto": "Le pediste cuentas a Sancho. Ya no hay secretos entre vosotros, solo una herida." },
    { "si": { "flags": ["guarda_carta"] }, "texto": "Llevas la carta del cura guardada en el jubón." },
    { "si": { "flags": ["perdona_en_silencio"] }, "texto": "Leíste la carta y la devolviste sin decir nada." },
    { "si": { "flags": ["nota_escrita"] }, "texto": "Escribiste «Leído. Y aun así, vamos» debajo de la cruz de Sancho." },
    { "si": { "flags": ["carta_quemada"] }, "texto": "Quemaste la carta sin leerla. Sancho la echa de menos." },
    { "si": { "flags": ["carta_sin_leer"] }, "texto": "Dejaste la carta sin leer." },
    { "si": { "flags": ["carta_a_medias"] }, "texto": "Solo leíste tres palabras de la carta: «seis ducados», «Pero Pérez», «de vuelta»." },
    { "si": { "veloMin": 3 }, "texto": "Terminas el acto I viendo el mundo como en los libros: en el acto II, la venta te parecerá un castillo." },
    { "si": { "veloMax": -3 }, "texto": "Terminas el acto I viendo el mundo tal cual es: en el acto II, la venta será solo una venta." },
    { "si": { "veloMin": -2, "veloMax": 2 }, "texto": "Terminas el acto I viendo el mundo de las dos maneras." }
  ]
};
