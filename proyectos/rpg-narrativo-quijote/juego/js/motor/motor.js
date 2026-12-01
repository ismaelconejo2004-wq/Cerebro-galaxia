/* Motor de diálogo: recorre el grafo de nodos de una escena.
   No toca la pantalla: devuelve datos que la interfaz pinta. Así se puede
   probar recorriendo todas las ramas de forma automática. */
(function (Q) {
  "use strict";

  var M = Q.Motor = {};

  M.escena = function (e) {
    var esc = Q.DATOS.escenas[e.escena];
    if (!esc) throw new Error("Escena inexistente: " + e.escena);
    return esc;
  };

  M.nodo = function (e, id) {
    var n = M.escena(e).nodos[id || e.nodo];
    if (!n) throw new Error("Nodo inexistente: " + (id || e.nodo));
    return n;
  };

  M.sustituir = function (e, texto) {
    return texto.replace(/\{nombre\}/g, e.nombre || Q.t("nombre.desconocido"));
  };

  M.iniciar = function (e, escenaId) {
    e.escena = escenaId;
    e.nodo = null;
    return M.entrar(e, M.escena(e).inicio);
  };

  /** Entra en un nodo: aplica sus efectos (solo la primera vez) y devuelve sus líneas. */
  M.entrar = function (e, id) {
    var n = M.nodo(e, id);
    var primera = !e.visitados[id];
    e.visitados[id] = (e.visitados[id] || 0) + 1;
    e.nodo = id;
    if (n.vineta) e.vineta = n.vineta;

    var salida = { nodo: id, lineas: [], notas: [], ideas: [], objetos: [], final: !!n.final };
    if (primera && n.efectos) Q.aplicar(e, n.efectos, salida);

    var fuente = primera ? n.lineas : (n.alVolver || []);
    salida.lineas = (fuente || []).filter(function (l) { return Q.cumple(e, l.si); })
      .map(function (l) {
        return { habla: l.habla, texto: M.sustituir(e, l.texto), cita: l.cita || null, pasiva: !!l.pasiva };
      });

    if (n.final) {
      e.terminado = true;
      salida.resumen = M.resumen(e);
    }
    return salida;
  };

  M.visible = function (e, o) {
    if (!Q.cumple(e, o.si)) return false;
    if (o.unaVez && e.elegidas[e.nodo + ":" + o.id]) return false;
    if (o.tirada && e.tiradas[o.tirada.id]) return false; // cada tirada, una sola vez
    return true;
  };

  /** Opciones disponibles ahora. Si el ánimo o el cuerpo llegan a cero, se impone un desvío. */
  M.opciones = function (e) {
    var esc = M.escena(e);
    var n = M.nodo(e);
    if (n.final) return [];
    var esp = esc.especiales || {};
    if (e.ilusion <= 0 && esp.sinIlusion && e.nodo !== esp.sinIlusion) {
      return [{ id: "__sinIlusion", texto: Q.t("op.sinIlusion"), ir: esp.sinIlusion, especial: true }];
    }
    if (e.aliento <= 0 && esp.sinAliento && e.nodo !== esp.sinAliento) {
      return [{ id: "__sinAliento", texto: Q.t("op.sinAliento"), ir: esp.sinAliento, especial: true }];
    }
    return (n.opciones || []).filter(function (o) { return M.visible(e, o); });
  };

  /** Elige una opción. Devuelve la tirada (si la hubo), lo descubierto y el nodo destino. */
  M.elegir = function (e, o, ajustes) {
    var origen = e.nodo;
    e.elegidas[origen + ":" + o.id] = true;
    var res = { opcion: o, tirada: null, notas: [], ideas: [], objetos: [], interiorizadas: [], voces: [] };

    if (o.especial) e.pendiente = origen;
    if (o.efectos) Q.aplicar(e, o.efectos, res);

    var destino = o.ir;
    if (o.tirada) {
      var t = Q.resolverTirada(e, o.tirada, ajustes && ajustes.forzar);
      res.tirada = t;
      e.tiradas[o.tirada.id] = t.exito ? "exito" : "fallo";
      Q.aplicar(e, t.exito ? o.tirada.exitoEfectos : o.tirada.falloEfectos, res);
      destino = t.exito ? o.tirada.exito : o.tirada.fallo;

      // Idea «El encantador que me persigue»: los fallos caballerescos se culpan a Frestón.
      if (!t.exito && o.tirada.habilidad === "caballeria" &&
          e.ideas.encantador && e.ideas.encantador.estado === "interiorizada") {
        Q.aplicar(e, [{ ilusion: 1 }], res);
        res.voces.push({ habla: "caballeria", texto: Q.t("idea.encantador.consuelo") });
      }
    }

    if (destino === "@volver") {
      destino = e.pendiente || M.escena(e).inicio;
      e.pendiente = null;
    }

    if (!o.especial) {
      e.decisiones += 1;
      Q.Biblioteca.avanzar(e, res);
    }
    res.destino = destino;
    return res;
  };

  /** Escena que sigue al final alcanzado (null si la historia se detiene aquí). */
  M.siguiente = function (e) {
    if (!e.terminado) return null;
    return M.nodo(e).siguiente || null;
  };

  /** Pasa a la escena siguiente conservando todo lo decidido hasta ahora. */
  M.continuar = function (e) {
    var sig = M.siguiente(e);
    if (!sig) throw new Error("Este final no tiene escena siguiente");
    e.capitulos = (e.capitulos || []).concat([{ escena: e.escena, final: e.nodo }]);
    e.terminado = false;
    e.pendiente = null;
    return M.iniciar(e, sig);
  };

  /** Consecuencias que se cumplen al terminar la escena. */
  M.resumen = function (e) {
    return (M.escena(e).consecuencias || [])
      .filter(function (c) { return Q.cumple(e, c.si); })
      .map(function (c) { return M.sustituir(e, c.texto); });
  };
})(window.QQQ);
