/* Biblioteca interior: ideas que se descubren, se ponen en un anaquel,
   se "leen" durante varias decisiones y acaban interiorizadas.
   Estados: descubierta → leyendo → interiorizada → (quemada). */
(function (Q) {
  "use strict";

  Q.Biblioteca = {
    descubrir: function (e, id) {
      if (!e.ideas[id]) e.ideas[id] = { estado: "descubierta", progreso: 0 };
    },

    ocupados: function (e) {
      return Object.keys(e.ideas).filter(function (id) {
        var s = e.ideas[id].estado;
        return s === "leyendo" || s === "interiorizada";
      }).length;
    },

    puedeColocar: function (e, id) {
      return !!e.ideas[id] && e.ideas[id].estado === "descubierta" &&
        Q.Biblioteca.ocupados(e) < e.anaqueles;
    },

    colocar: function (e, id) {
      if (!Q.Biblioteca.puedeColocar(e, id)) return false;
      e.ideas[id].estado = "leyendo";
      e.ideas[id].progreso = 0;
      return true;
    },

    retirar: function (e, id) {
      if (!e.ideas[id] || e.ideas[id].estado !== "leyendo") return false;
      e.ideas[id].estado = "descubierta";
      e.ideas[id].progreso = 0;
      return true;
    },

    /** Olvidar una idea interiorizada cuesta ilusión: es quemar un libro propio. */
    quemar: function (e, id) {
      if (!e.ideas[id] || e.ideas[id].estado !== "interiorizada") return false;
      e.ideas[id].estado = "quemada";
      e.ilusion = Q.limitar(e.ilusion - 1, 0, Q.ilusionMaxima(e));
      return true;
    },

    /** Cada decisión avanza la lectura de las ideas en el anaquel. */
    avanzar: function (e, res) {
      res.interiorizadas = res.interiorizadas || [];
      Object.keys(e.ideas).forEach(function (id) {
        var est = e.ideas[id];
        if (est.estado !== "leyendo") return;
        est.progreso += 1;
        var def = Q.DATOS.ideas[id];
        if (est.progreso >= def.coste) {
          est.estado = "interiorizada";
          Q.aplicar(e, def.alInteriorizar || [], res);
          res.interiorizadas.push(id);
        }
      });
    }
  };
})(window.QQQ);
