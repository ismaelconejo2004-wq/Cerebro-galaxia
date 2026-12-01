/* Pruebas automáticas. Se abren con pruebas.html (doble clic) o sin pantalla:
   msedge --headless --dump-dom file:///…/pruebas.html
   El resultado queda en <pre id="informe"> y en el título de la página. */
(function (Q) {
  "use strict";

  var resultados = [];
  var ESC = Q.DATOS.escenas.aposento;

  function prueba(grupo, nombre, fn) {
    try {
      var r = fn();
      resultados.push({ grupo: grupo, nombre: nombre, ok: true, detalle: typeof r === "string" ? r : "" });
    } catch (err) {
      resultados.push({ grupo: grupo, nombre: nombre, ok: false, detalle: err.message });
    }
  }
  function aviso(grupo, texto) { resultados.push({ grupo: grupo, nombre: texto, ok: true, aviso: true }); }
  function afirmar(cond, msg) { if (!cond) throw new Error(msg); }

  function almacenFalso() {
    var d = {};
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(d, k) ? d[k] : null; },
      setItem: function (k, v) { d[k] = String(v); },
      removeItem: function (k) { delete d[k]; },
      datos: d
    };
  }

  /* ---------- recolectores ---------- */
  function cadaOpcion(fn) {
    Object.keys(ESC.nodos).forEach(function (id) {
      (ESC.nodos[id].opciones || []).forEach(function (o) { fn(o, id); });
    });
  }
  function destinos(o) { return o.tirada ? [o.tirada.exito, o.tirada.fallo] : [o.ir]; }

  function condiciones() {
    var lista = [];
    Object.keys(ESC.nodos).forEach(function (id) {
      var n = ESC.nodos[id];
      (n.lineas || []).concat(n.alVolver || []).forEach(function (l) { if (l.si) lista.push(l.si); });
      (n.opciones || []).forEach(function (o) {
        if (o.si) lista.push(o.si);
        if (o.tirada) (o.tirada.modificadores || []).forEach(function (m) { if (m.si) lista.push(m.si); });
      });
    });
    (ESC.consecuencias || []).forEach(function (c) { lista.push(c.si); });
    var planas = [];
    (function aplanar(cs) {
      cs.forEach(function (c) {
        planas.push(c);
        if (c.todas) aplanar(c.todas);
        if (c.alguna) aplanar(c.alguna);
        if (c.no) aplanar([c.no]);
      });
    })(lista);
    return planas;
  }

  function efectos() {
    var lista = [];
    Object.keys(ESC.nodos).forEach(function (id) {
      var n = ESC.nodos[id];
      lista = lista.concat(n.efectos || []);
      (n.opciones || []).forEach(function (o) {
        lista = lista.concat(o.efectos || []);
        if (o.tirada) lista = lista.concat(o.tirada.exitoEfectos || [], o.tirada.falloEfectos || []);
      });
    });
    return lista;
  }

  /* ---------- 1. Integridad de los datos (escena por escena) ---------- */
  var ESCENAS = Object.keys(Q.DATOS.escenas).map(function (k) { return Q.DATOS.escenas[k]; });
  ESCENAS.forEach(function (esc) {
  ESC = esc;
  var en = " · " + esc.titulo;

  prueba("Datos", "El nodo inicial y los especiales existen" + en, function () {
    afirmar(ESC.nodos[ESC.inicio], "Falta el nodo inicial");
    Object.keys(ESC.especiales || {}).forEach(function (k) {
      afirmar(ESC.nodos[ESC.especiales[k]], "Falta el nodo especial " + k);
    });
  });

  prueba("Datos", "Todos los destinos de las opciones existen" + en, function () {
    cadaOpcion(function (o, id) {
      destinos(o).forEach(function (d) {
        afirmar(d === "@volver" || ESC.nodos[d], id + ":" + o.id + " apunta a «" + d + "», que no existe");
      });
    });
  });

  prueba("Datos", "Cada opción tiene un id único dentro de su nodo" + en, function () {
    Object.keys(ESC.nodos).forEach(function (id) {
      var vistos = {};
      (ESC.nodos[id].opciones || []).forEach(function (o) {
        afirmar(o.id, "Opción sin id en " + id);
        afirmar(!vistos[o.id], "Id repetido «" + o.id + "» en " + id);
        vistos[o.id] = true;
      });
    });
  });

  prueba("Datos", "Quien habla existe (voz o personaje)" + en, function () {
    Object.keys(ESC.nodos).forEach(function (id) {
      var n = ESC.nodos[id];
      (n.lineas || []).concat(n.alVolver || []).forEach(function (l) {
        afirmar(Q.DATOS.habilidades[l.habla] || Q.DATOS.personajes[l.habla], "Hablante desconocido «" + l.habla + "» en " + id);
        afirmar(typeof l.texto === "string" && l.texto.length, "Línea vacía en " + id);
      });
    });
  });

  prueba("Datos", "Las tiradas usan voces existentes y dificultades válidas" + en, function () {
    var porId = {};
    cadaOpcion(function (o, id) {
      if (!o.tirada) return;
      var t = o.tirada;
      afirmar(Q.DATOS.habilidades[t.habilidad], "Voz desconocida en " + id + ":" + o.id);
      afirmar(t.dificultad >= 8 && t.dificultad <= 20, "Dificultad fuera de rango en " + id);
      if (porId[t.id]) {
        afirmar(porId[t.id].habilidad === t.habilidad && porId[t.id].dificultad === t.dificultad,
          "La tirada «" + t.id + "» aparece con datos distintos");
      }
      porId[t.id] = t;
    });
    return Object.keys(porId).length + " tiradas distintas";
  });

  prueba("Datos", "Las condiciones solo usan claves conocidas" + en, function () {
    condiciones().forEach(function (c) {
      Object.keys(c).forEach(function (k) {
        afirmar(Q.CLAVES_CONDICION.indexOf(k) >= 0, "Clave de condición desconocida: " + k);
      });
      if (c.habilidadMin) Object.keys(c.habilidadMin).forEach(function (h) { afirmar(Q.DATOS.habilidades[h], "Voz desconocida: " + h); });
    });
  });

  prueba("Datos", "Los efectos solo usan claves conocidas" + en, function () {
    efectos().forEach(function (ef) {
      Object.keys(ef).forEach(function (k) { afirmar(Q.CLAVES_EFECTO.indexOf(k) >= 0, "Clave de efecto desconocida: " + k); });
    });
  });

  prueba("Datos", "Las ideas y objetos mencionados existen" + en, function () {
    efectos().forEach(function (ef) {
      if (ef.idea) afirmar(Q.DATOS.ideas[ef.idea], "Idea inexistente: " + ef.idea);
      if (ef.objeto) afirmar(Q.DATOS.objetos[ef.objeto], "Objeto inexistente: " + ef.objeto);
    });
    condiciones().forEach(function (c) {
      if (c.idea) afirmar(Q.DATOS.ideas[c.idea], "Idea inexistente: " + c.idea);
      if (c.objeto) afirmar(Q.DATOS.objetos[c.objeto], "Objeto inexistente: " + c.objeto);
    });
  });

  prueba("Datos", "Los finales no tienen opciones; los demás nodos sí" + en, function () {
    Object.keys(ESC.nodos).forEach(function (id) {
      var n = ESC.nodos[id];
      if (n.final) afirmar(!(n.opciones && n.opciones.length), id + " es final pero tiene opciones");
      else afirmar(n.opciones && n.opciones.length, id + " no es final y no tiene opciones");
    });
  });

  prueba("Datos", "Todos los nodos son alcanzables en el grafo" + en, function () {
    var vistos = {}, pila = [ESC.inicio].concat(Object.keys(ESC.especiales || {}).map(function (k) { return ESC.especiales[k]; }));
    while (pila.length) {
      var id = pila.pop();
      if (vistos[id] || id === "@volver") continue;
      vistos[id] = true;
      (ESC.nodos[id].opciones || []).forEach(function (o) { pila = pila.concat(destinos(o)); });
    }
    var sueltos = Object.keys(ESC.nodos).filter(function (id) { return !vistos[id]; });
    afirmar(!sueltos.length, "Nodos inalcanzables: " + sueltos.join(", "));
  });
  });
  ESC = Q.DATOS.escenas.aposento;

  /* Une lo recogido en todas las escenas (una flag puede ponerse en una y leerse en otra). */
  function deTodas(recolector) {
    var lista = [];
    ESCENAS.forEach(function (esc) { ESC = esc; lista = lista.concat(recolector()); });
    ESC = Q.DATOS.escenas.aposento;
    return lista;
  }

  prueba("Flags", "Toda flag que se consulta se activa en algún sitio (en esta escena o en una anterior)", function () {
    var puestas = {};
    deTodas(efectos).forEach(function (ef) {
      if (ef.poner) [].concat(ef.poner).forEach(function (f) { puestas[f] = true; });
    });
    var leidas = {};
    deTodas(condiciones).forEach(function (c) {
      [].concat(c.flags || [], c.sinFlags || []).forEach(function (f) { leidas[f] = true; });
    });
    var huerfanas = Object.keys(leidas).filter(function (f) { return !puestas[f]; });
    afirmar(!huerfanas.length, "Se consultan pero nunca se activan: " + huerfanas.join(", "));
    var mudas = Object.keys(puestas).filter(function (f) { return !leidas[f]; });
    if (mudas.length) aviso("Flags", "Se activan pero nada las lee todavía (quedan para escenas futuras): " + mudas.join(", "));
    return Object.keys(puestas).length + " flags";
  });

  prueba("Citas", "Toda cita lleva parte y capítulo («I, 7» o «paráfrasis de I, 25»)", function () {
    var n = 0;
    ESCENAS.forEach(function (esc) { Object.keys(esc.nodos).forEach(function (id) {
      (esc.nodos[id].lineas || []).forEach(function (l) {
        if (!l.cita) return;
        n++;
        afirmar(/^(paráfrasis de )?(I|II), \d+(–\d+)?$/.test(l.cita), "Referencia mal formada en " + id + ": " + l.cita);
        if (l.cita.indexOf("paráfrasis") !== 0) afirmar(/^«.*»$/.test(l.texto), "Cita literal sin comillas en " + id);
      });
    }); });
    return n + " citas marcadas";
  });

  prueba("Escenas", "Ids de nodo y de tirada únicos en todo el juego", function () {
    var nodos = {}, tiradas = {};
    ESCENAS.forEach(function (esc) {
      Object.keys(esc.nodos).forEach(function (id) {
        afirmar(!nodos[id], "El nodo «" + id + "» está en " + nodos[id] + " y en " + esc.id);
        nodos[id] = esc.id;
        (esc.nodos[id].opciones || []).forEach(function (o) {
          if (!o.tirada) return;
          afirmar(!tiradas[o.tirada.id] || tiradas[o.tirada.id] === esc.id, "La tirada «" + o.tirada.id + "» se repite en otra escena");
          tiradas[o.tirada.id] = esc.id;
        });
      });
    });
    return Object.keys(nodos).length + " nodos, " + Object.keys(tiradas).length + " tiradas";
  });

  prueba("Escenas", "La cadena de escenas es coherente: cada «siguiente» existe y toda escena se alcanza", function () {
    afirmar(Q.DATOS.escenas[Q.DATOS.primeraEscena], "Falta la primera escena");
    var alcanzadas = {}, pila = [Q.DATOS.primeraEscena];
    while (pila.length) {
      var id = pila.pop();
      if (alcanzadas[id]) continue;
      alcanzadas[id] = true;
      var esc = Q.DATOS.escenas[id];
      Object.keys(esc.nodos).forEach(function (n) {
        var sig = esc.nodos[n].siguiente;
        if (!sig) return;
        afirmar(esc.nodos[n].final, n + " tiene «siguiente» pero no es final");
        afirmar(Q.DATOS.escenas[sig], n + " lleva a una escena inexistente: " + sig);
        pila.push(sig);
      });
    }
    var sueltas = ESCENAS.filter(function (e) { return !alcanzadas[e.id]; }).map(function (e) { return e.id; });
    afirmar(!sueltas.length, "Escenas a las que no se llega: " + sueltas.join(", "));
    ESCENAS.forEach(function (esc) {
      var conSalida = Object.keys(esc.nodos).some(function (n) { return esc.nodos[n].final && !esc.nodos[n].siguiente; });
      if (conSalida) afirmar(esc.cierre, esc.id + " tiene finales sin continuación pero no tiene texto de cierre");
    });
    return Object.keys(alcanzadas).join(" → ");
  });

  prueba("Datos", "Voces, arquetipos e ideas completos", function () {
    Q.DATOS.arquetipos.forEach(function (a) {
      var suma = 0;
      Q.DATOS.ordenVoces.forEach(function (v) {
        afirmar(typeof a.habilidades[v] === "number", a.id + " sin valor para " + v);
        suma += a.habilidades[v];
      });
      afirmar(suma === 13, a.id + " suma " + suma + " (deben ser 13 puntos)");
    });
    var ideas = Object.keys(Q.DATOS.ideas);
    afirmar(ideas.length >= 12, "Hay menos de 12 ideas");
    ideas.forEach(function (id) {
      var d = Q.DATOS.ideas[id];
      afirmar(d.nombre && d.fuente && d.descripcion && d.coste > 0, "Idea incompleta: " + id);
      Object.keys(d.leyendo || {}).concat(Object.keys(d.interiorizada || {})).forEach(function (h) {
        afirmar(Q.DATOS.habilidades[h], "Idea " + id + " modifica una voz desconocida: " + h);
      });
    });
    return ideas.length + " ideas";
  });

  /* ---------- 2. Exploración exhaustiva de ramas ---------- */
  function exactamenteUna(e, flags, que) {
    var activas = flags.filter(function (f) { return e.flags[f]; });
    afirmar(activas.length === 1, "Al final debe haber exactamente una " + que + " y hay " + activas.length + " (" + activas.join(", ") + ")");
  }

  function invariantes(e) {
    afirmar(e.velo >= Q.VELO_MIN && e.velo <= Q.VELO_MAX, "Velo fuera de rango");
    afirmar(e.ilusion >= 0 && e.ilusion <= Q.ilusionMaxima(e), "Ilusión fuera de rango");
    afirmar(e.aliento >= 0 && e.aliento <= e.alientoMax, "Aliento fuera de rango");
    afirmar(e.terminado, "El estado final no está marcado como terminado");
    afirmar(Q.Motor.resumen(e).length >= 1, "Final sin consecuencias visibles");
    if (e.escena === "cura") {
      exactamenteUna(e, ["salida_con_permiso", "salida_complice", "salida_huida", "salida_ninguna"], "salida");
      afirmar(!(e.flags.c_sabe_todo && e.flags.c_cura_miente), "Contradicción: se sabe todo y el cura sigue mintiendo");
      return;
    }
    if (e.escena === "sancho") {
      afirmar(e.flags.s_promesa, "Sancho viene sin que se le haya prometido nada");
      exactamenteUna(e, ["promesa_insula", "promesa_salario", "trato_honesto"], "promesa a Sancho");
      afirmar(!(e.flags.sabe_trato && (e.flags.carta_quemada || e.flags.carta_sin_leer)), "Contradicción: sabe el trato sin haber leído la carta");
      afirmar(e.capitulos.length === 2, "Al final del acto debería haber dos capítulos anteriores y hay " + e.capitulos.length);
      return;
    }
    var lecturas = ["lectura_caballeresca", "lectura_llana", "lectura_doble", "lectura_ninguna"]
      .filter(function (f) { return e.flags[f]; });
    afirmar(lecturas.length === 1, "Al final debe haber exactamente una lectura y hay " + lecturas.length);
    afirmar(e.terminado, "El estado final no está marcado como terminado");
    afirmar(Q.Motor.resumen(e).length >= 1, "Final sin consecuencias visibles");
    Object.keys(e.tiradas).forEach(function (t) { afirmar(/^(exito|fallo)$/.test(e.tiradas[t]), "Tirada con valor raro"); });
    afirmar(!(e.flags.sabe_cura && e.flags.ama_miente_bien), "Contradicción: el ama confiesa y a la vez miente bien");
  }

  /* Huella del estado independiente del orden en que se hicieron las cosas. */
  function canonico(v) {
    if (Array.isArray(v)) return "[" + v.map(canonico).join(",") + "]";
    if (v && typeof v === "object") {
      return "{" + Object.keys(v).sort().map(function (k) { return k + ":" + canonico(v[k]); }).join(",") + "}";
    }
    return JSON.stringify(v);
  }

  function explorar(arquetipo, colocarIdeas) {
    var e0 = Q.crearEstado(arquetipo);
    Q.Motor.iniciar(e0, "aposento");
    return explorarDesde([e0], colocarIdeas);
  }

  /* Recorre todas las decisiones y resultados posibles a partir de unos estados iniciales.
     Devuelve también los estados finales que continúan en otra escena. */
  function explorarDesde(semillas, colocarIdeas) {
    var pila = semillas.map(function (s) { return { e: s, prof: 0 }; });
    var vistos = {}, finales = {}, nodos = {}, errores = [], estados = 0, salida = [];
    while (pila.length && estados < 250000) {
      var item = pila.pop(), e = item.e;
      var clave = canonico([e.escena, e.nodo, e.flags, e.tiradas, e.velo, e.ilusion, e.aliento, e.objetos.slice().sort(),
        e.elegidas, e.ideas, e.pendiente, e.nombre, e.confianza, Object.keys(e.visitados).sort()]);
      if (vistos[clave]) continue;
      vistos[clave] = true;
      estados++;
      nodos[e.nodo] = true;
      if (item.prof > 80) { errores.push("Camino demasiado largo en " + e.nodo); continue; }
      if (Q.Motor.nodo(e).final) {
        finales[e.nodo] = (finales[e.nodo] || 0) + 1;
        try { invariantes(e); } catch (err) { errores.push(e.nodo + ": " + err.message); }
        if (Q.Motor.siguiente(e)) salida.push(e);
        continue;
      }
      if (colocarIdeas) {
        Object.keys(e.ideas).forEach(function (id) { Q.Biblioteca.colocar(e, id); });
      }
      var ops = Q.Motor.opciones(e);
      if (!ops.length) { errores.push("Callejón sin salida en " + e.nodo); continue; }
      ops.forEach(function (o) {
        (o.tirada ? ["exito", "fallo"] : [null]).forEach(function (f) {
          var c = Q.clonar(e);
          try {
            var res = Q.Motor.elegir(c, o, { forzar: f });
            Q.Motor.entrar(c, res.destino);
            pila.push({ e: c, prof: item.prof + 1 });
          } catch (err) {
            errores.push(e.nodo + " → " + o.id + ": " + err.message);
          }
        });
      });
    }
    return { finales: finales, nodos: nodos, errores: errores, estados: estados, agotado: !pila.length, salida: salida };
  }

  var totalNodos = {}, totalFinales = {}, salidasAposento = [];
  Q.DATOS.arquetipos.forEach(function (a) {
    [false, true].forEach(function (colocar) {
      prueba("Ramas", "Recorrido completo · " + a.nombre + (colocar ? " · leyendo ideas" : ""), function () {
        var r = explorar(a.id, colocar);
        afirmar(r.agotado, "La exploración no terminó (demasiados estados)");
        afirmar(!r.errores.length, r.errores.slice(0, 5).join(" | "));
        Object.keys(r.nodos).forEach(function (n) { totalNodos[n] = true; });
        Object.keys(r.finales).forEach(function (n) { totalFinales[n] = (totalFinales[n] || 0) + r.finales[n]; });
        salidasAposento = salidasAposento.concat(r.salida);
        return r.estados + " estados, finales: " + Object.keys(r.finales).sort().join(", ");
      });
    });
  });

  prueba("Ramas", "Se alcanzan los cuatro finales", function () {
    ["fin_caballeresco", "fin_llano", "fin_doble", "fin_cama"].forEach(function (f) {
      afirmar(totalFinales[f], "Nunca se llega a " + f);
    });
  });

  prueba("Ramas", "Todos los nodos se visitan jugando (salvo el desmayo, que se prueba aparte)", function () {
    var nunca = Object.keys(ESC.nodos).filter(function (n) { return !totalNodos[n] && n !== "desmayo"; });
    afirmar(!nunca.length, "Nodos nunca visitados: " + nunca.join(", "));
    if (!totalNodos.desmayo) aviso("Ramas", "El desmayo no se alcanza en esta escena con el Aliento inicial (2); se prueba forzándolo.");
  });

  /* ---------- 2b. El acto I encadenado ----------
     Explorar el acto entero de golpe son millones de estados (las escenas se multiplican).
     Cada escena se explora entera desde un conjunto de semillas: estados finales de la escena
     anterior elegidos para que cada condición heredada (flag, objeto, idea, confianza, zona
     del Velo) aparezca al menos una vez activada y otra desactivada, más una muestra fija. */
  function leidasEn(esc) {
    var r = { flags: {}, ideas: {}, confianza: {} };
    (function rec(v) {
      if (Array.isArray(v)) { v.forEach(rec); return; }
      if (!v || typeof v !== "object") return;
      Object.keys(v).forEach(function (k) {
        if (k === "flags" || k === "sinFlags") [].concat(v[k]).forEach(function (f) { r.flags[f] = true; });
        else if (k === "idea" || k === "ideaInteriorizada") r.ideas[v[k]] = true;
        else if (k === "confianzaMin") Object.keys(v[k]).forEach(function (p) { r.confianza[p] = true; });
        rec(v[k]);
      });
    })(esc);
    return r;
  }

  function semillasPara(finales, escId) {
    var L = leidasEn(Q.DATOS.escenas[escId]);
    var cands = finales.map(function (f) {
      var c = Q.clonar(f);
      Q.Motor.continuar(c);
      c.registro = [];
      var rasgos = Object.keys(L.flags).map(function (k) { return "f:" + k + ":" + !!c.flags[k]; })
        .concat(Object.keys(Q.DATOS.objetos).map(function (o) { return "o:" + o + ":" + (c.objetos.indexOf(o) >= 0); }))
        .concat(Object.keys(L.ideas).map(function (i) { return "i:" + i + ":" + !!c.ideas[i]; }))
        .concat(Object.keys(L.confianza).map(function (p) { return "c:" + p + ":" + ((c.confianza[p] || 0) > 0); }))
        .concat(["z:" + Q.zonaVelo(c.velo)]);
      return { e: c, rasgos: rasgos };
    });
    var falta = {}, elegidas = [];
    cands.forEach(function (x) { x.rasgos.forEach(function (t) { falta[t] = true; }); });
    while (Object.keys(falta).length) {
      var mejor = null, valor = 0;
      cands.forEach(function (x) {
        var v = x.rasgos.filter(function (t) { return falta[t]; }).length;
        if (v > valor) { valor = v; mejor = x; }
      });
      elegidas.push(mejor.e);
      mejor.rasgos.forEach(function (t) { delete falta[t]; });
    }
    var paso = Math.max(1, Math.floor(cands.length / 12));          // muestra fija y reproducible
    for (var i = 0; i < cands.length; i += paso) elegidas.push(cands[i].e);
    return elegidas;
  }

  var salidasPrevias = salidasAposento;
  ["cura", "sancho"].forEach(function (escId) {
    var esc = Q.DATOS.escenas[escId], nodosVistos = {}, finalesVistos = {}, siguientes = [];
    prueba("Acto I", "Recorrido completo de «" + esc.titulo + "» desde lo decidido antes", function () {
      afirmar(salidasPrevias.length, "No llega ninguna partida desde la escena anterior");
      var semillas = semillasPara(salidasPrevias, escId), estados = 0;
      semillas.forEach(function (s) {
        [false, true].forEach(function (colocar) {
          var r = explorarDesde([Q.clonar(s)], colocar);
          afirmar(r.agotado, "La exploración no terminó (demasiados estados)");
          afirmar(!r.errores.length, r.errores.slice(0, 5).join(" | "));
          estados += r.estados;
          Object.keys(r.nodos).forEach(function (n) { nodosVistos[n] = true; });
          Object.keys(r.finales).forEach(function (n) { finalesVistos[n] = true; });
          siguientes = siguientes.concat(r.salida);
        });
      });
      return semillas.length + " semillas, " + estados + " estados";
    });
    prueba("Acto I", "«" + esc.titulo + "»: se alcanzan todos los finales y se visitan todos los nodos", function () {
      var finales = Object.keys(esc.nodos).filter(function (n) { return esc.nodos[n].final; });
      var sinAlcanzar = finales.filter(function (n) { return !finalesVistos[n]; });
      afirmar(!sinAlcanzar.length, "Finales nunca alcanzados: " + sinAlcanzar.join(", "));
      var nunca = Object.keys(esc.nodos).filter(function (n) { return !nodosVistos[n] && n !== esc.especiales.sinAliento; });
      afirmar(!nunca.length, "Nodos nunca visitados: " + nunca.join(", "));
      return finales.length + " finales";
    });
    salidasPrevias = siguientes;
  });

  prueba("Acto I", "Pasar de capítulo conserva lo decidido y anota el capítulo terminado", function () {
    var e = Q.crearEstado("hidalgo");
    Q.Motor.iniciar(e, "aposento");
    e.flags.lectura_llana = true;
    e.objetos.push("bacia");
    Q.Motor.entrar(e, "fin_llano");
    afirmar(Q.Motor.siguiente(e) === "cura", "fin_llano debería llevar a «cura»");
    Q.Motor.continuar(e);
    afirmar(e.escena === "cura" && e.nodo === "c_sacristia" && !e.terminado, "No empezó la escena del cura");
    afirmar(e.flags.lectura_llana && e.objetos.indexOf("bacia") >= 0, "Se perdió lo decidido en la escena anterior");
    afirmar(e.capitulos.length === 1 && e.capitulos[0].final === "fin_llano", "No se anotó el capítulo");
    var ids = Q.Motor.opciones(e).map(function (o) { return o.id; });
    afirmar(ids.indexOf("quien") >= 0 && ids.indexOf("bacia") >= 0, "Las opciones no tienen en cuenta lo heredado: " + ids.join(", "));
    var e2 = Q.crearEstado("hidalgo");
    Q.Motor.iniciar(e2, "aposento");
    Q.Motor.entrar(e2, "fin_cama");
    afirmar(Q.Motor.siguiente(e2) === null, "Quedarse en la cama no debería tener continuación");
  });

  prueba("Ramas", "Desaliento: con Ilusión a cero se impone el desvío y luego se vuelve", function () {
    var e = Q.crearEstado("hidalgo");
    Q.Motor.iniciar(e, "aposento");
    e.ilusion = 1;
    var o = Q.Motor.opciones(e).filter(function (x) { return x.id === "recordar"; })[0];
    var r = Q.Motor.elegir(e, o, { forzar: "fallo" });
    Q.Motor.entrar(e, r.destino);
    afirmar(e.ilusion === 0, "La ilusión debería ser 0");
    var ops = Q.Motor.opciones(e);
    afirmar(ops.length === 1 && ops[0].especial, "Debería imponerse el desaliento");
    r = Q.Motor.elegir(e, ops[0]);
    Q.Motor.entrar(e, r.destino);
    afirmar(e.nodo === "desaliento", "No entró en el desaliento");
    r = Q.Motor.elegir(e, Q.Motor.opciones(e)[0]);
    Q.Motor.entrar(e, r.destino);
    afirmar(e.nodo === "nombre_cronista_fallo", "No volvió al nodo de origen, sino a " + e.nodo);
    afirmar(Q.Motor.opciones(e).length && !Q.Motor.opciones(e)[0].especial, "Tras volver, las opciones normales deben reaparecer");
  });

  prueba("Ramas", "Desmayo: con Aliento a cero se impone el desvío y luego se vuelve", function () {
    var e = Q.crearEstado("lector");
    Q.Motor.iniciar(e, "aposento");
    e.aliento = 1;
    var r = Q.Motor.elegir(e, Q.Motor.opciones(e)[0]);
    Q.Motor.entrar(e, r.destino);
    r = Q.Motor.elegir(e, Q.Motor.opciones(e).filter(function (x) { return x.id === "levantarse"; })[0]);
    Q.Motor.entrar(e, r.destino);
    var senal = Q.Motor.opciones(e).filter(function (x) { return x.id === "senal"; })[0];
    r = Q.Motor.elegir(e, senal, { forzar: "fallo" });
    Q.Motor.entrar(e, r.destino);
    afirmar(e.aliento === 0, "El aliento debería ser 0");
    var ops = Q.Motor.opciones(e);
    afirmar(ops[0].especial, "Debería imponerse el desmayo");
    Q.Motor.entrar(e, Q.Motor.elegir(e, ops[0]).destino);
    afirmar(e.nodo === "desmayo", "No entró en el desmayo");
    Q.Motor.entrar(e, Q.Motor.elegir(e, Q.Motor.opciones(e)[0]).destino);
    afirmar(e.nodo === "pared_caba_fallo" && e.aliento === 2, "No volvió bien del desmayo");
  });

  prueba("Ramas", "Una tirada fallida no se repite con la misma voz, pero sí con otra lectura", function () {
    var e = Q.crearEstado("hidalgo");
    Q.Motor.iniciar(e, "aposento");
    e.nodo = "ama_cuenta";
    var conf = Q.Motor.opciones(e).filter(function (x) { return x.id === "confrontar"; })[0];
    Q.Motor.entrar(e, Q.Motor.elegir(e, conf, { forzar: "fallo" }).destino);
    afirmar(e.nodo === "ama_se_cierra", "Debería estar en ama_se_cierra");
    var ids = Q.Motor.opciones(e).map(function (x) { return x.id; });
    afirmar(ids.indexOf("antonia") >= 0, "Debería ofrecerse mirar a Antonia (Piedad) como segunda lectura");
  });

  prueba("Ramas", "Las pistas cambian la dificultad real del careo con el ama", function () {
    var e = Q.crearEstado("hidalgo");
    var t = ESC.nodos.ama_cuenta.opciones.filter(function (x) { return x.id === "confrontar"; })[0].tirada;
    var sin = Q.prepararTirada(e, t).probabilidad;
    e.flags.pista_cal_fresca = true;
    e.objetos.push("bacia");
    var con = Q.prepararTirada(e, t).probabilidad;
    e.flags.duda_biblioteca = true;
    var duda = Q.prepararTirada(e, t).probabilidad;
    afirmar(con > sin && duda < con, "Los modificadores no se aplican: " + [sin, con, duda].join(" / "));
    return Math.round(sin * 100) + "% → " + Math.round(con * 100) + "% con pistas";
  });

  prueba("Ideas", "Leer e interiorizar una idea cambia las voces y el Velo", function () {
    var e = Q.crearEstado("hidalgo");
    Q.Biblioteca.descubrir(e, "encantador");
    afirmar(Q.Biblioteca.colocar(e, "encantador"), "No se pudo colocar");
    afirmar(Q.habilidadEfectiva(e, "juicio") === 2, "Mientras se lee, Juicio debería bajar a 2");
    var res = {};
    for (var i = 0; i < 4; i++) Q.Biblioteca.avanzar(e, res);
    afirmar(e.ideas.encantador.estado === "interiorizada", "No se interiorizó");
    afirmar(e.velo === 1, "Interiorizarla debería mover el Velo a +1");
    afirmar(Q.habilidadEfectiva(e, "caballeria") === 4, "Caballería debería ser 4");
    afirmar(Q.Biblioteca.quemar(e, "encantador") && e.ilusion === 2, "Quemar debería costar 1 de Ilusión");
  });

  prueba("Ideas", "No se pueden ocupar más anaqueles de los que hay", function () {
    var e = Q.crearEstado("hidalgo");
    ["encantador", "conjeturas", "pluma_ajena", "baciyelmo"].forEach(function (id) { Q.Biblioteca.descubrir(e, id); });
    var colocadas = ["encantador", "conjeturas", "pluma_ajena", "baciyelmo"].filter(function (id) { return Q.Biblioteca.colocar(e, id); });
    afirmar(colocadas.length === e.anaqueles, "Se colocaron " + colocadas.length);
  });

  prueba("Velo", "Los extremos del Velo modifican Juicio y Caballería", function () {
    var e = Q.crearEstado("hidalgo");
    e.velo = 4;
    afirmar(Q.habilidadEfectiva(e, "caballeria") === 4 && Q.habilidadEfectiva(e, "juicio") === 2, "Encantado mal aplicado");
    e.velo = -4;
    afirmar(Q.habilidadEfectiva(e, "juicio") === 4 && Q.habilidadEfectiva(e, "caballeria") === 2, "Llano mal aplicado");
    Q.aplicar(e, [{ velo: -10 }]);
    afirmar(e.velo === Q.VELO_MIN, "El Velo no se limita");
  });

  /* ---------- 3. Cartas ---------- */
  prueba("Tiradas", "La probabilidad baja al subir la exigencia y respeta los dobles", function () {
    var anterior = 2;
    for (var n = -5; n <= 25; n++) {
      var p = Q.Baraja.probabilidad(n);
      afirmar(p <= anterior + 1e-12, "No es decreciente en " + n);
      afirmar(p >= 0 && p <= 1, "Fuera de [0,1]");
      anterior = p;
    }
    afirmar(Math.abs(Q.Baraja.probabilidad(-10) - (1 - 12 / 1560)) < 1e-12, "Dos ases no fallan siempre");
    afirmar(Math.abs(Q.Baraja.probabilidad(100) - 12 / 1560) < 1e-12, "Dos reyes no aciertan siempre");
  });

  prueba("Tiradas", "La baraja real coincide con la probabilidad calculada (20 000 robos)", function () {
    var aciertos = 0, N = 20000, necesario = 11;
    for (var i = 0; i < N; i++) {
      var c = Q.Baraja.robar(), a = c[0].valor, b = c[1].valor;
      afirmar(!(c[0].valor === c[1].valor && c[0].palo === c[1].palo), "Se robó dos veces la misma carta");
      var ok = a === 10 && b === 10 ? true : a === 1 && b === 1 ? false : a + b >= necesario;
      if (ok) aciertos++;
    }
    var esperado = Q.Baraja.probabilidad(necesario), real = aciertos / N;
    afirmar(Math.abs(esperado - real) < 0.02, "Esperado " + esperado.toFixed(3) + ", real " + real.toFixed(3));
    return "esperado " + (esperado * 100).toFixed(1) + "%, real " + (real * 100).toFixed(1) + "%";
  });

  prueba("Tiradas", "Las cartas tienen nombre en castellano", function () {
    afirmar(Q.Baraja.nombre({ valor: 9, palo: "espadas" }) === "Caballo de espadas", "Nombre incorrecto");
    afirmar(Q.Baraja.nombre({ valor: 1, palo: "oros" }) === "As de oros", "Nombre incorrecto");
  });

  /* ---------- 4. Guardado ---------- */
  var almacenOriginal = Q.Guardado.almacen;

  prueba("Guardado", "Guardar y cargar devuelve la misma partida", function () {
    Q.Guardado.almacen = almacenFalso();
    var e = Q.crearEstado("vecino");
    Q.Motor.iniciar(e, "aposento");
    e.nombre = "Quejana «el Bueno» — ñ";
    afirmar(Q.Guardado.guardar(e).ok, "No guardó");
    var r = Q.Guardado.cargar();
    afirmar(r.ok, "No cargó: " + r.error);
    afirmar(JSON.stringify(r.estado) === JSON.stringify(e), "La partida cargada es distinta");
  });

  prueba("Guardado", "Migra partidas antiguas sin versión (v0 → v1)", function () {
    Q.Guardado.almacen = almacenFalso();
    var viejo = Q.crearEstado("hidalgo");
    viejo.escena = "aposento";
    viejo.nodo = "pasillo";
    delete viejo.version; delete viejo.ideas; delete viejo.anaqueles; delete viejo.registro;
    Q.Guardado.almacen.setItem(Q.Guardado.CLAVE, JSON.stringify(viejo));
    var r = Q.Guardado.cargar();
    afirmar(r.ok, "No migró: " + r.error);
    afirmar(r.estado.version === 1 && r.estado.anaqueles === 3 && Array.isArray(r.estado.registro), "Migración incompleta");
  });

  prueba("Guardado", "Una partida dañada no rompe el juego y se aparta una copia", function () {
    Q.Guardado.almacen = almacenFalso();
    Q.Guardado.almacen.setItem(Q.Guardado.CLAVE, "{esto no es json");
    var r = Q.Guardado.cargar();
    afirmar(!r.ok && r.error === "danada", "Debería informar de partida dañada");
    afirmar(Q.Guardado.almacen.getItem(Q.Guardado.CLAVE_DANADA) === "{esto no es json", "No se apartó la copia");
  });

  prueba("Guardado", "Una partida de una versión futura se rechaza con aviso", function () {
    Q.Guardado.almacen = almacenFalso();
    Q.Guardado.almacen.setItem(Q.Guardado.CLAVE, JSON.stringify({ version: 99, estado: {} }));
    var r = Q.Guardado.cargar();
    afirmar(!r.ok && r.error === "version-futura", "Debería rechazar la versión futura: " + r.error);
  });

  prueba("Guardado", "Si el almacenamiento está lleno o bloqueado, se informa sin romper nada", function () {
    var lleno = almacenFalso();
    lleno.setItem = function () { var err = new Error("lleno"); err.name = "QuotaExceededError"; throw err; };
    Q.Guardado.almacen = lleno;
    var r = Q.Guardado.guardar(Q.crearEstado("hidalgo"));
    afirmar(!r.ok && r.error === "cuota", "Debería avisar de cuota llena");
    afirmar(!Q.Guardado.disponible(), "No debería considerarse disponible");
    var bloqueado = { getItem: function () { throw new Error("SecurityError"); }, setItem: function () { throw new Error("SecurityError"); }, removeItem: function () {} };
    Q.Guardado.almacen = bloqueado;
    afirmar(Q.Guardado.guardar(Q.crearEstado("hidalgo")).error === "bloqueado", "Debería avisar de bloqueo");
    afirmar(Q.Guardado.cargar().error === "bloqueado", "Cargar debería avisar de bloqueo");
    afirmar(Q.Guardado.hayPartida() === false, "hayPartida no debería lanzar");
  });

  prueba("Guardado", "Exportar e importar como texto conserva tildes y comillas", function () {
    var e = Q.crearEstado("lector");
    Q.Motor.iniciar(e, "aposento");
    e.nombre = "Quijada «ñ» —";
    var txt = Q.Guardado.exportar(e);
    afirmar(txt.indexOf("QQQ1:") === 0, "Formato de exportación raro");
    var r = Q.Guardado.importar(txt);
    afirmar(r.ok && r.estado.nombre === e.nombre, "No se recuperó bien");
    afirmar(!Q.Guardado.importar("hola").ok, "Debería rechazar texto basura");
  });

  Q.Guardado.almacen = almacenOriginal;

  /* ---------- 5. Interfaz y accesibilidad ---------- */
  function luminancia(hex) {
    hex = hex.trim().replace("#", "");
    if (hex.length === 3) hex = hex.split("").map(function (c) { return c + c; }).join("");
    var rgb = [0, 2, 4].map(function (i) {
      var c = parseInt(hex.substr(i, 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }
  function contraste(a, b) {
    var la = luminancia(a), lb = luminancia(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  function comprobarContraste(modo, minimo) {
    document.documentElement.setAttribute("data-contraste", modo);
    var cs = getComputedStyle(document.documentElement);
    var v = function (n) { return cs.getPropertyValue(n).trim(); };
    var fondos = ["--papel", "--papel-hondo"];
    var textos = ["--tinta", "--tinta-suave", "--voz-juicio", "--voz-caballeria", "--voz-cuerpo", "--voz-piedad", "--voz-cronista", "--almagre"];
    var peores = [];
    fondos.forEach(function (f) {
      textos.forEach(function (t) {
        var r = contraste(v(t), v(f));
        if (r < minimo) peores.push(t + " sobre " + f + " = " + r.toFixed(2));
      });
    });
    afirmar(!peores.length, "Contraste insuficiente: " + peores.join("; "));
  }

  prueba("Accesibilidad", "Contraste normal ≥ 4,5:1 (WCAG AA) en todos los textos", function () { comprobarContraste("normal", 4.5); });
  prueba("Accesibilidad", "Alto contraste ≥ 7:1 (WCAG AAA) en todos los textos", function () { comprobarContraste("alto", 7); });

  function pulsar(tecla) {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: tecla, bubbles: true }));
  }

  function jugarConTeclado(banco, eleccion) {
    var pasos = 0;
    while (!banco.querySelector(".fin") && pasos < 60) {
      var botones = banco.querySelectorAll("button.opcion");
      afirmar(botones.length, "No hay opciones y no ha terminado (paso " + pasos + ")");
      pulsar(String(eleccion(botones.length)));
      pasos++;
    }
    afirmar(banco.querySelector(".fin"), "No se llegó al final en 60 pasos");
    return pasos;
  }

  prueba("Interfaz", "Se juega la escena entera solo con el teclado (siempre la primera opción)", function () {
    Q.Guardado.almacen = almacenFalso();
    Q.Ajustes.valores.velocidad = "instantaneo";
    var banco = document.getElementById("banco");
    Q.Interfaz.montar(banco);
    banco.querySelector(".portada-acciones button").click();
    banco.querySelector(".arquetipo button").click();
    var pasos = jugarConTeclado(banco, function () { return 1; });
    afirmar(banco.querySelectorAll(".consecuencias li").length >= 1, "El final no muestra consecuencias");
    afirmar(Q.Guardado.hayPartida(), "No se guardó durante la partida");
    return pasos + " decisiones";
  });

  prueba("Interfaz", "Se juega la escena entera eligiendo siempre la última opción", function () {
    var banco = document.getElementById("banco");
    Q.Interfaz.montar(banco);
    Array.prototype.filter.call(banco.querySelectorAll(".portada-acciones button"), function (b) {
      return b.textContent === Q.t("portada.nueva");
    })[0].click();
    banco.querySelectorAll(".arquetipo button")[2].click();
    var pasos = jugarConTeclado(banco, function (n) { return Math.min(n, 9); });
    return pasos + " decisiones; final: " + Q.Interfaz.estado().nodo;
  });

  prueba("Interfaz", "Se juega el acto I entero pasando de capítulo con el botón «Seguir»", function () {
    var banco = document.getElementById("banco");
    Q.Interfaz.montar(banco);
    Array.prototype.filter.call(banco.querySelectorAll(".portada-acciones button"), function (b) {
      return b.textContent === Q.t("portada.nueva");
    })[0].click();
    banco.querySelector(".arquetipo button").click();
    var pasos = 0, capitulos = 0;
    while (pasos < 200) {
      pasos += jugarConTeclado(banco, function () { return 1; });
      var seguir = banco.querySelector(".fin button.seguir");
      if (!seguir) break;
      seguir.click();
      capitulos++;
    }
    afirmar(capitulos === 2, "Se esperaban dos pasos de capítulo y hubo " + capitulos);
    afirmar(banco.querySelectorAll(".titulo-capitulo").length === 3, "Deberían verse tres títulos de capítulo");
    afirmar(Q.Interfaz.estado().escena === "sancho", "No se llegó a la escena de Sancho");
    afirmar(banco.querySelector(".continuara"), "El final del acto no muestra el texto de cierre");
    return pasos + " decisiones; final: " + Q.Interfaz.estado().nodo;
  });

  prueba("Interfaz", "Continuar restaura el relato guardado", function () {
    var banco = document.getElementById("banco");
    var lineasAntes = Q.Interfaz.estado().registro.length;
    Q.Interfaz.montar(banco);
    banco.querySelector(".portada-acciones button").click(); // «Continuar»
    afirmar(banco.querySelectorAll(".registro .linea, .registro .titulo-capitulo").length === lineasAntes, "El relato restaurado no coincide");
    afirmar(banco.querySelector(".fin"), "Debería mostrar el final guardado");
  });

  prueba("Accesibilidad", "Estructura accesible: registro anunciable, botones con nombre, medidor del Velo", function () {
    var banco = document.getElementById("banco");
    Q.Interfaz.montar(banco);
    Array.prototype.filter.call(banco.querySelectorAll(".portada-acciones button"), function (b) {
      return b.textContent === Q.t("portada.nueva");
    })[0].click();
    banco.querySelector(".arquetipo button").click();
    afirmar(banco.querySelector("[role=log]"), "Falta el registro con role=log");
    var meter = banco.querySelector("[role=meter]");
    afirmar(meter && meter.getAttribute("aria-valuetext"), "El Velo no tiene texto accesible");
    Array.prototype.forEach.call(banco.querySelectorAll("button"), function (b) {
      afirmar((b.getAttribute("aria-label") || b.textContent).trim().length > 0, "Botón sin nombre accesible");
    });
    afirmar(document.activeElement && document.activeElement.classList.contains("opcion"), "El foco no está en la primera respuesta");
  });

  prueba("Accesibilidad", "Teclas B y A abren la biblioteca y los ajustes; Esc los cierra", function () {
    pulsar("b");
    var abierto = document.querySelector("dialog[open]");
    afirmar(abierto && abierto.textContent.indexOf(Q.t("biblio.titulo")) >= 0, "B no abrió la biblioteca");
    abierto.close();
    pulsar("a");
    abierto = document.querySelector("dialog[open]");
    afirmar(abierto && abierto.querySelector("select"), "A no abrió los ajustes");
    abierto.close();
    afirmar(!document.querySelector("dialog[open]"), "Quedó una ventana abierta");
  });

  prueba("Accesibilidad", "Tamaño de letra, alto contraste, letra legible y animaciones se aplican", function () {
    Q.Ajustes.cambiar("tamano", 150);
    afirmar(getComputedStyle(document.documentElement).getPropertyValue("--escala").trim() === "1.5", "No cambió la escala");
    afirmar(parseFloat(getComputedStyle(document.documentElement).fontSize) === 27, "La letra no creció (" + getComputedStyle(document.documentElement).fontSize + ")");
    Q.Ajustes.cambiar("contraste", true);
    afirmar(document.documentElement.getAttribute("data-contraste") === "alto", "No se activó el alto contraste");
    Q.Ajustes.cambiar("fuente", true);
    afirmar(document.documentElement.getAttribute("data-fuente") === "legible", "No se activó la letra legible");
    Q.Ajustes.cambiar("movimiento", true);
    afirmar(document.documentElement.getAttribute("data-movimiento") === "reducido", "No se redujeron animaciones");
    ["tamano", "contraste", "fuente", "movimiento"].forEach(function (k, i) {
      Q.Ajustes.cambiar(k, [100, false, false, false][i]);
    });
  });

  prueba("Interfaz", "La biblioteca permite poner una idea en un anaquel desde la pantalla", function () {
    var e = Q.Interfaz.estado();
    Q.Biblioteca.descubrir(e, "conjeturas");
    pulsar("b");
    var dlg = document.querySelector("dialog[open]");
    var b = Array.prototype.filter.call(dlg.querySelectorAll("button"), function (x) { return x.textContent === Q.t("biblio.colocar"); })[0];
    afirmar(b && !b.disabled, "No hay botón para colocar");
    b.click();
    afirmar(e.ideas.conjeturas.estado === "leyendo", "No se colocó");
    dlg.close();
  });

  Q.Guardado.almacen = almacenOriginal;
  document.getElementById("banco").hidden = true;

  /* ---------- informe ---------- */
  var fallos = resultados.filter(function (r) { return !r.ok; });
  var lineas = resultados.map(function (r) {
    var marca = r.aviso ? "AVISO" : r.ok ? "OK   " : "FALLO";
    return marca + " [" + r.grupo + "] " + r.nombre + (r.detalle ? " — " + r.detalle : "");
  });
  var resumen = fallos.length ? "PRUEBAS: " + fallos.length + " FALLO(S) de " + resultados.length
    : "PRUEBAS: TODAS OK (" + resultados.filter(function (r) { return !r.aviso; }).length + ")";
  document.title = resumen;
  var informe = document.getElementById("informe");
  informe.textContent = resumen + "\n\n" + lineas.join("\n");
  informe.setAttribute("data-estado", fallos.length ? "fallo" : "ok");
})(window.QQQ);
