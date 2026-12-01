/* Estado de la partida y cálculo de habilidades efectivas. */
(function (Q) {
  "use strict";

  Q.VERSION_ESTADO = 1;
  Q.VELO_MIN = -5;
  Q.VELO_MAX = 5;
  Q.MAX_REGISTRO = 400;

  Q.crearEstado = function (arquetipoId) {
    var lista = Q.DATOS.arquetipos;
    var arq = lista.filter(function (a) { return a.id === arquetipoId; })[0] || lista[0];
    return {
      version: Q.VERSION_ESTADO,
      arquetipo: arq.id,
      escena: null,
      nodo: null,
      pendiente: null,     // nodo al que volver tras un desaliento o desmayo
      vineta: null,
      nombre: null,
      habilidades: Q.clonar(arq.habilidades),
      velo: 0,             // −5 llano … +5 encantado
      aliento: 2, alientoMax: 4,   // el cuerpo (empieza molido a palos)
      ilusion: 3, ilusionMax: 4,   // el ánimo
      folios: 0,           // experiencia: descubrimientos
      flags: {},
      tiradas: {},         // id → "exito" | "fallo"
      elegidas: {},        // "nodo:opcion" → true
      visitados: {},       // nodo → nº de visitas
      ideas: {},           // id → { estado, progreso }
      anaqueles: 3,
      objetos: [],
      confianza: {},       // personaje → número
      decisiones: 0,
      capitulos: [],       // escenas ya terminadas: [{ escena, final }]
      registro: [],        // lo que se ha mostrado, para restaurar al cargar
      terminado: false
    };
  };

  /** El Velo modifica las voces en sus extremos. */
  Q.modsVelo = function (velo) {
    if (velo >= 3) return { caballeria: 1, juicio: -1 };
    if (velo <= -3) return { juicio: 1, caballeria: -1 };
    return {};
  };

  Q.zonaVelo = function (velo) {
    if (velo >= 3) return "encantado";
    if (velo <= -3) return "llano";
    return "entre";
  };

  /** Lista de aportaciones a una habilidad: [{texto, valor}]. */
  Q.desglose = function (e, hab) {
    var partes = [{ texto: Q.t("desglose.base"), valor: e.habilidades[hab] || 0 }];
    var mv = Q.modsVelo(e.velo)[hab];
    if (mv) partes.push({ texto: Q.t("desglose.velo"), valor: mv });

    Object.keys(e.ideas).forEach(function (id) {
      var est = e.ideas[id].estado;
      var def = Q.DATOS.ideas[id];
      if (!def) return;
      var mods = est === "leyendo" ? def.leyendo : est === "interiorizada" ? def.interiorizada : null;
      if (mods && mods[hab]) {
        partes.push({
          texto: "«" + def.nombre + "»" + (est === "leyendo" ? " " + Q.t("desglose.leyendo") : ""),
          valor: mods[hab]
        });
      }
    });

    e.objetos.forEach(function (id) {
      var obj = Q.DATOS.objetos[id];
      if (obj && obj.mods && obj.mods[hab]) partes.push({ texto: obj.nombre, valor: obj.mods[hab] });
    });
    return partes;
  };

  Q.habilidadEfectiva = function (e, hab) {
    var total = Q.desglose(e, hab).reduce(function (s, p) { return s + p.valor; }, 0);
    return Math.max(0, total);
  };

  Q.ilusionMaxima = function (e) {
    var extra = e.ideas.yo_se && e.ideas.yo_se.estado === "interiorizada" ? 1 : 0;
    return e.ilusionMax + extra;
  };
})(window.QQQ);
