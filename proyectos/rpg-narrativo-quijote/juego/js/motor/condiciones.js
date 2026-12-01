/* Condiciones ("si") y efectos de los datos de diálogo.
   Todas las claves de una condición deben cumplirse a la vez (Y).
   Para O se usa "alguna": [...]; para anidar, "todas": [...]; para negar, "no": {...}. */
(function (Q) {
  "use strict";

  Q.CLAVES_CONDICION = [
    "flags", "sinFlags", "veloMin", "veloMax", "habilidadMin", "tiradaExito",
    "tiradaFallo", "tiradaNoHecha", "idea", "ideaInteriorizada", "objeto", "sinObjeto",
    "ilusionMax", "confianzaMin", "todas", "alguna", "no"
  ];

  Q.CLAVES_EFECTO = [
    "poner", "quitar", "velo", "aliento", "ilusion", "folio", "idea",
    "objeto", "quitarObjeto", "confianza", "nombre", "nota"
  ];

  function lista(v) { return Array.isArray(v) ? v : [v]; }

  Q.cumple = function (e, c) {
    if (!c) return true;
    if (c.flags && !lista(c.flags).every(function (f) { return e.flags[f]; })) return false;
    if (c.sinFlags && lista(c.sinFlags).some(function (f) { return e.flags[f]; })) return false;
    if (c.veloMin !== undefined && e.velo < c.veloMin) return false;
    if (c.veloMax !== undefined && e.velo > c.veloMax) return false;
    if (c.habilidadMin) {
      for (var h in c.habilidadMin) {
        if (Q.habilidadEfectiva(e, h) < c.habilidadMin[h]) return false;
      }
    }
    if (c.tiradaExito && e.tiradas[c.tiradaExito] !== "exito") return false;
    if (c.tiradaFallo && e.tiradas[c.tiradaFallo] !== "fallo") return false;
    if (c.tiradaNoHecha && e.tiradas[c.tiradaNoHecha]) return false;
    if (c.idea && !e.ideas[c.idea]) return false;
    if (c.ideaInteriorizada && !(e.ideas[c.ideaInteriorizada] &&
        e.ideas[c.ideaInteriorizada].estado === "interiorizada")) return false;
    if (c.objeto && e.objetos.indexOf(c.objeto) < 0) return false;
    if (c.sinObjeto && e.objetos.indexOf(c.sinObjeto) >= 0) return false;
    if (c.ilusionMax !== undefined && e.ilusion > c.ilusionMax) return false;
    if (c.confianzaMin) {
      for (var p in c.confianzaMin) {
        if ((e.confianza[p] || 0) < c.confianzaMin[p]) return false;
      }
    }
    if (c.todas && !c.todas.every(function (x) { return Q.cumple(e, x); })) return false;
    if (c.alguna && !c.alguna.some(function (x) { return Q.cumple(e, x); })) return false;
    if (c.no && Q.cumple(e, c.no)) return false;
    return true;
  };

  /** Aplica una lista de efectos. Anota en "salida" lo que la interfaz debe contar. */
  Q.aplicar = function (e, efectos, salida) {
    salida = salida || {};
    salida.notas = salida.notas || [];
    salida.ideas = salida.ideas || [];
    salida.objetos = salida.objetos || [];
    (efectos || []).forEach(function (ef) {
      if (ef.poner) lista(ef.poner).forEach(function (f) { e.flags[f] = true; });
      if (ef.quitar) lista(ef.quitar).forEach(function (f) { delete e.flags[f]; });
      if (ef.velo) e.velo = Q.limitar(e.velo + ef.velo, Q.VELO_MIN, Q.VELO_MAX);
      if (ef.aliento) e.aliento = Q.limitar(e.aliento + ef.aliento, 0, e.alientoMax);
      if (ef.ilusion) e.ilusion = Q.limitar(e.ilusion + ef.ilusion, 0, Q.ilusionMaxima(e));
      if (ef.folio) e.folios += ef.folio;
      if (ef.idea && !e.ideas[ef.idea]) {
        Q.Biblioteca.descubrir(e, ef.idea);
        salida.ideas.push(ef.idea);
      }
      if (ef.objeto && e.objetos.indexOf(ef.objeto) < 0) {
        e.objetos.push(ef.objeto);
        salida.objetos.push(ef.objeto);
      }
      if (ef.quitarObjeto) e.objetos = e.objetos.filter(function (o) { return o !== ef.quitarObjeto; });
      if (ef.confianza) {
        for (var p in ef.confianza) e.confianza[p] = (e.confianza[p] || 0) + ef.confianza[p];
      }
      if (ef.nombre) e.nombre = ef.nombre;
      if (ef.nota) salida.notas.push(ef.nota);
    });
    return salida;
  };
})(window.QQQ);
