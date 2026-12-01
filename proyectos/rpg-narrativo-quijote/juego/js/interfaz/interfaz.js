/* Interfaz: pinta lo que el motor devuelve y recoge las decisiones.
   Todo el texto de los datos se inserta con textContent (nunca como HTML). */
(function (Q) {
  "use strict";

  var UI = Q.Interfaz = {};
  var raiz = null, vista = null;
  var e = null;              // estado de la partida en curso
  var el = {};               // referencias a nodos de la pantalla
  var cola = [], temporizador = null, alVaciarCola = null;
  var ocupado = false;
  var tecladoListo = false;

  /* ---------- utilidades ---------- */
  function crear(tag, clase, texto) {
    var n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto !== undefined && texto !== null) n.textContent = texto;
    return n;
  }
  function boton(texto, clase, accion) {
    var b = crear("button", clase, texto);
    b.type = "button";
    b.addEventListener("click", accion);
    return b;
  }
  function nombreVoz(id) { return Q.DATOS.habilidades[id] ? Q.DATOS.habilidades[id].nombre : id; }
  function efectosTexto(mods) {
    var partes = Object.keys(mods || {}).map(function (k) { return nombreVoz(k) + " " + Q.conSigno(mods[k]); });
    return partes.length ? partes.join(", ") : Q.t("biblio.sinEfecto");
  }

  /* ---------- montaje ---------- */
  UI.montar = function (contenedor) {
    raiz = contenedor;
    raiz.innerHTML = "";
    vista = crear("div", "vista");
    raiz.appendChild(vista);
    montarDialogos();
    Q.Ajustes.cargar();
    if (!tecladoListo) {
      document.addEventListener("keydown", teclado);
      tecladoListo = true;
    }
    UI.portada();
  };

  function limpiarVista() {
    pararCola();
    ocupado = false;
    vista.innerHTML = "";
    return vista;
  }

  /* ---------- portada y arquetipos ---------- */
  UI.portada = function (aviso) {
    e = null;
    document.documentElement.style.setProperty("--encanto", 0.5);
    var v = limpiarVista();
    var sec = crear("section", "portada");
    sec.appendChild(crear("p", "portada-orla", "✠"));
    sec.appendChild(crear("h1", "titulo", Q.t("juego.titulo")));
    sec.appendChild(crear("p", "subtitulo", Q.t("juego.subtitulo")));
    if (aviso) {
      var al = crear("p", "alerta", aviso);
      al.setAttribute("role", "alert");
      sec.appendChild(al);
    }
    if (!Q.Guardado.disponible()) sec.appendChild(crear("p", "alerta", Q.t("portada.sinGuardado")));

    var acc = crear("div", "portada-acciones");
    if (Q.Guardado.hayPartida()) acc.appendChild(boton(Q.t("portada.continuar"), "principal", continuar));
    acc.appendChild(boton(Q.t("portada.nueva"), Q.Guardado.hayPartida() ? "" : "principal", UI.elegirArquetipo));
    acc.appendChild(boton(Q.t("portada.ajustes"), "", abrirAjustes));
    sec.appendChild(acc);
    sec.appendChild(crear("p", "portada-aviso", Q.t("portada.aviso")));
    v.appendChild(sec);
    acc.querySelector("button").focus();
  };

  function continuar() {
    var r = Q.Guardado.cargar();
    if (!r.ok) {
      var msg = r.error === "version-futura" ? Q.t("portada.versionFutura") :
        r.error === "bloqueado" ? Q.t("portada.sinGuardado") : Q.t("portada.danada");
      UI.portada(msg);
      return;
    }
    UI.jugar(r.estado);
  }

  UI.elegirArquetipo = function () {
    var v = limpiarVista();
    var sec = crear("section", "arquetipos");
    var h = crear("h2", "", Q.t("arquetipo.titulo"));
    h.tabIndex = -1;
    sec.appendChild(h);
    sec.appendChild(crear("p", "ayuda", Q.t("arquetipo.ayuda")));
    var lista = crear("div", "arquetipos-lista");
    Q.DATOS.arquetipos.forEach(function (a) {
      var art = crear("article", "arquetipo");
      art.appendChild(crear("h3", "", a.nombre));
      art.appendChild(crear("p", "", a.descripcion));
      var ul = crear("ul", "arquetipo-voces");
      Q.DATOS.ordenVoces.forEach(function (id) {
        var li = crear("li", "voz-" + id);
        li.appendChild(crear("span", "", nombreVoz(id)));
        li.appendChild(crear("strong", "", String(a.habilidades[id])));
        ul.appendChild(li);
      });
      art.appendChild(ul);
      var b = boton(Q.t("arquetipo.elegir"), "principal", function () { UI.nuevaPartida(a.id); });
      b.setAttribute("aria-label", Q.t("arquetipo.elegir") + ": " + a.nombre);
      art.appendChild(b);
      lista.appendChild(art);
    });
    sec.appendChild(lista);
    sec.appendChild(boton(Q.t("arquetipo.volver"), "", function () { UI.portada(); }));
    v.appendChild(sec);
    h.focus();
  };

  UI.nuevaPartida = function (arquetipoId) {
    e = Q.crearEstado(arquetipoId);
    montarJuego();
    var sal = Q.Motor.iniciar(e, Q.DATOS.primeraEscena);
    encolar({ tipo: "capitulo", texto: Q.Motor.escena(e).titulo });
    encolarSalida(sal);
    guardar();
    actualizarPanel();
    reproducir(function () { mostrarOpciones(); });
  };

  UI.jugar = function (estado) {
    e = estado;
    montarJuego();
    e.registro.forEach(function (entrada) { el.registro.appendChild(pintarEntrada(entrada)); });
    actualizarPanel();
    if (e.terminado) mostrarFin(); else mostrarOpciones();
  };

  /** Acceso para las pruebas automáticas. */
  UI.estado = function () { return e; };

  /* ---------- pantalla de juego ---------- */
  function montarJuego() {
    var v = limpiarVista();
    var juego = crear("div", "juego");

    var panel = crear("aside", "panel");
    panel.setAttribute("aria-label", Q.t("juego.titulo"));
    el.vineta = crear("figure", "vineta");
    el.vineta.setAttribute("aria-hidden", "true");
    panel.appendChild(el.vineta);
    el.nombre = crear("h2", "protagonista");
    panel.appendChild(el.nombre);

    var velo = crear("section", "velo");
    velo.appendChild(crear("h3", "", Q.t("panel.velo")));
    el.veloBarra = crear("div", "velo-barra");
    el.veloBarra.setAttribute("role", "meter");
    el.veloBarra.setAttribute("aria-label", Q.t("panel.velo"));
    el.veloBarra.setAttribute("aria-valuemin", String(Q.VELO_MIN));
    el.veloBarra.setAttribute("aria-valuemax", String(Q.VELO_MAX));
    el.veloMarca = crear("span", "velo-marca");
    el.veloBarra.appendChild(el.veloMarca);
    velo.appendChild(el.veloBarra);
    var ext = crear("div", "velo-extremos");
    ext.appendChild(crear("span", "", Q.t("panel.llano")));
    ext.appendChild(crear("span", "", Q.t("panel.encantado")));
    velo.appendChild(ext);
    el.veloTexto = crear("p", "velo-texto");
    velo.appendChild(el.veloTexto);
    panel.appendChild(velo);

    var med = crear("dl", "medidores");
    el.aliento = medidor(med, Q.t("panel.aliento"));
    el.ilusion = medidor(med, Q.t("panel.ilusion"));
    el.folios = medidor(med, Q.t("panel.folios"));
    panel.appendChild(med);

    var voces = crear("section", "voces");
    voces.appendChild(crear("h3", "", Q.t("panel.voces")));
    el.voces = crear("ul", "voces-lista");
    voces.appendChild(el.voces);
    panel.appendChild(voces);

    var acc = crear("div", "panel-acciones");
    var bb = boton(Q.t("panel.biblioteca"), "", abrirBiblioteca);
    bb.setAttribute("aria-keyshortcuts", "B");
    bb.appendChild(crear("small", "atajo", " (B)"));
    var ba = boton(Q.t("panel.ajustes"), "", abrirAjustes);
    ba.setAttribute("aria-keyshortcuts", "A");
    ba.appendChild(crear("small", "atajo", " (A)"));
    acc.appendChild(bb);
    acc.appendChild(ba);
    panel.appendChild(acc);
    el.guardado = crear("p", "guardado");
    el.alerta = crear("p", "guardado error");
    el.alerta.setAttribute("role", "alert");
    panel.appendChild(el.guardado);
    panel.appendChild(el.alerta);

    var relato = crear("main", "relato");
    el.relato = relato;
    el.registro = crear("div", "registro");
    el.registro.setAttribute("role", "log");
    el.registro.setAttribute("aria-label", Q.t("relato.etiqueta"));
    el.registro.addEventListener("click", function () { if (cola.length) volcarCola(); });
    relato.appendChild(el.registro);
    el.pista = crear("p", "pista-saltar", Q.t("relato.saltar"));
    el.pista.hidden = true;
    relato.appendChild(el.pista);
    el.opciones = crear("ol", "opciones");
    el.opciones.setAttribute("aria-label", Q.t("relato.opciones"));
    relato.appendChild(el.opciones);

    juego.appendChild(panel);
    juego.appendChild(relato);
    v.appendChild(juego);
  }

  function medidor(dl, etiqueta) {
    dl.appendChild(crear("dt", "", etiqueta));
    var dd = crear("dd", "");
    dl.appendChild(dd);
    return dd;
  }

  function puntos(actual, maximo) {
    var s = "";
    for (var i = 0; i < maximo; i++) s += i < actual ? "●" : "○";
    return s;
  }

  function actualizarPanel() {
    if (!e) return;
    var raizDoc = document.documentElement;
    raizDoc.style.setProperty("--encanto", ((e.velo - Q.VELO_MIN) / (Q.VELO_MAX - Q.VELO_MIN)).toFixed(2));
    raizDoc.setAttribute("data-velo", Q.zonaVelo(e.velo));

    el.nombre.textContent = e.nombre ? e.nombre : "— " + Q.t("nombre.desconocido") + " —";
    var zona = Q.t("velo.zona." + Q.zonaVelo(e.velo));
    el.veloBarra.setAttribute("aria-valuenow", String(e.velo));
    el.veloBarra.setAttribute("aria-valuetext", Q.t("velo.valor", { valor: Q.conSigno(e.velo), zona: zona }));
    el.veloMarca.style.left = ((e.velo - Q.VELO_MIN) / (Q.VELO_MAX - Q.VELO_MIN) * 100) + "%";
    el.veloTexto.textContent = Q.t("velo.valor", { valor: Q.conSigno(e.velo), zona: zona });

    var maxIl = Q.ilusionMaxima(e);
    el.aliento.textContent = puntos(e.aliento, e.alientoMax);
    el.aliento.setAttribute("aria-label", e.aliento + " / " + e.alientoMax);
    el.ilusion.textContent = puntos(e.ilusion, maxIl);
    el.ilusion.setAttribute("aria-label", e.ilusion + " / " + maxIl);
    el.folios.textContent = String(e.folios);

    el.voces.innerHTML = "";
    Q.DATOS.ordenVoces.forEach(function (id) {
      var li = crear("li", "");
      var b = boton("", "voz-boton voz-" + id, function () { abrirVoz(id); });
      b.appendChild(crear("span", "voz-nombre", nombreVoz(id)));
      b.appendChild(crear("span", "voz-nivel", String(Q.habilidadEfectiva(e, id))));
      li.appendChild(b);
      el.voces.appendChild(li);
    });

    el.vineta.innerHTML = (e.vineta && Q.Vinetas[e.vineta]) || "";
  }

  /* ---------- registro (texto que va apareciendo) ---------- */
  function pintarEntrada(en) {
    var p;
    if (en.tipo === "linea") {
      var hab = Q.DATOS.habilidades[en.habla];
      var per = Q.DATOS.personajes[en.habla];
      var clase = "linea " + (hab ? "voz voz-" + en.habla : en.habla === "narrador" ? "narrador" : "personaje habla-" + en.habla);
      if (en.cita) clase += " con-cita";
      p = crear(en.cita ? "blockquote" : "p", clase);
      var quien = hab ? hab.nombre : per ? per.nombre : en.habla;
      if (quien) {
        p.appendChild(crear("span", "quien", quien));
        if (en.pasiva) p.appendChild(crear("span", "pasiva", " (" + Q.t("relato.intuicion") + ")"));
        p.appendChild(document.createTextNode(" — "));
      }
      p.appendChild(crear("span", "texto", en.texto));
      if (en.cita) {
        var esParafrasis = en.cita.indexOf("paráfrasis") === 0;
        p.appendChild(crear("cite", "", esParafrasis ? Q.t("relato.parafrasis", { ref: en.cita }) : Q.t("relato.cita", { ref: en.cita })));
      }
    } else if (en.tipo === "eleccion") {
      p = crear("p", "linea eleccion");
      p.appendChild(crear("span", "quien", Q.t("relato.tu")));
      p.appendChild(document.createTextNode(" — "));
      p.appendChild(crear("span", "texto", en.texto));
    } else if (en.tipo === "capitulo") {
      p = crear("h2", "titulo-capitulo", en.texto);
    } else if (en.tipo === "tirada") {
      p = crear("p", "linea tirada " + (en.exito ? "exito" : "fallo"), en.texto);
    } else {
      p = crear("p", "linea " + en.tipo, en.texto); // nota, idea
    }
    return p;
  }

  function encolar(en) {
    e.registro.push(en);
    if (e.registro.length > Q.MAX_REGISTRO) e.registro.splice(0, e.registro.length - Q.MAX_REGISTRO);
    cola.push(en);
  }

  function encolarSalida(sal) {
    sal.lineas.forEach(function (l) {
      encolar({ tipo: "linea", habla: l.habla, texto: l.texto, cita: l.cita, pasiva: l.pasiva });
    });
    (sal.notas || []).forEach(function (n) { encolar({ tipo: "nota", texto: n }); });
    (sal.ideas || []).forEach(function (id) {
      encolar({ tipo: "idea", texto: Q.t("idea.nueva", { nombre: Q.DATOS.ideas[id].nombre }) });
    });
    (sal.objetos || []).forEach(function (id) {
      encolar({ tipo: "nota", texto: Q.t("objeto.nuevo", { nombre: Q.DATOS.objetos[id].nombre }) });
    });
  }

  function desplazar() {
    var ultimo = el.opciones && el.opciones.lastElementChild || el.registro.lastElementChild;
    if (ultimo && ultimo.scrollIntoView) {
      ultimo.scrollIntoView({ block: "end", behavior: Q.Ajustes.valores.movimiento ? "auto" : "smooth" });
    }
  }

  function reproducir(alTerminar) {
    alVaciarCola = alTerminar;
    var pausa = Q.Ajustes.pausa();
    if (pausa === 0) { volcarCola(); return; }
    el.pista.hidden = false;
    (function siguiente() {
      if (!cola.length) { terminarCola(); return; }
      var n = pintarEntrada(cola.shift());
      n.classList.add("aparece");
      el.registro.appendChild(n);
      desplazar();
      temporizador = setTimeout(siguiente, pausa);
    })();
  }

  function volcarCola() {
    clearTimeout(temporizador);
    while (cola.length) el.registro.appendChild(pintarEntrada(cola.shift()));
    terminarCola();
  }

  function terminarCola() {
    clearTimeout(temporizador);
    temporizador = null;
    if (el.pista) el.pista.hidden = true;
    var f = alVaciarCola;
    alVaciarCola = null;
    if (f) f();
    desplazar();
  }

  function pararCola() {
    clearTimeout(temporizador);
    temporizador = null;
    cola = [];
    alVaciarCola = null;
  }

  /* ---------- opciones y tiradas ---------- */
  function mostrarOpciones() {
    el.opciones.innerHTML = "";
    var ops = Q.Motor.opciones(e);
    ops.forEach(function (o, i) {
      var li = crear("li", "");
      var b = crear("button", "opcion");
      b.type = "button";
      b.appendChild(crear("span", "op-num", (i + 1) + "."));
      var etiquetas = crear("span", "op-etiquetas");
      if (o.tirada) {
        var p = Q.prepararTirada(e, o.tirada);
        var pct = Math.round(p.probabilidad * 100);
        etiquetas.appendChild(crear("span", "etiqueta voz-" + o.tirada.habilidad,
          nombreVoz(o.tirada.habilidad) + " · " + Q.nombreDificultad(o.tirada.dificultad) + " · " + Q.t("op.prob", { prob: pct })));
        var detalle = p.mods.map(function (m) { return m.texto + " " + Q.conSigno(m.valor); });
        b.title = nombreVoz(o.tirada.habilidad) + " " + p.base + (detalle.length ? "; " + detalle.join("; ") : "");
      }
      if (o.lectura) etiquetas.appendChild(crear("span", "lectura lectura-" + o.lectura, Q.t("lectura." + o.lectura)));
      if (etiquetas.childNodes.length) b.appendChild(etiquetas);
      b.appendChild(crear("span", "op-texto", o.texto));
      b.addEventListener("click", function () { UI.elegir(o); });
      li.appendChild(b);
      el.opciones.appendChild(li);
    });
    var primero = el.opciones.querySelector("button");
    if (primero && Q.Ajustes.valores.foco) primero.focus({ preventScroll: true });
    desplazar();
  }

  function textoTirada(t) {
    var mods = t.mods.map(function (m) { return ", " + Q.conSigno(m.valor) + " (" + m.texto + ")"; }).join("");
    var resultado = t.fortuna === "prospera" ? Q.t("tirada.prospera") :
      t.fortuna === "adversa" ? Q.t("tirada.adversa") : t.exito ? Q.t("tirada.exito") : Q.t("tirada.fallo");
    return Q.t("tirada.texto", {
      voz: nombreVoz(t.habilidad), dif: Q.nombreDificultad(t.dificultad), objetivo: t.dificultad,
      carta1: Q.Baraja.nombre(t.cartas[0]), carta2: Q.Baraja.nombre(t.cartas[1]),
      suma: t.suma, base: Q.conSigno(t.base), mods: mods, total: t.total, resultado: resultado
    });
  }

  UI.elegir = function (o) {
    if (ocupado || !e) return;
    ocupado = true;
    el.opciones.innerHTML = "";

    var res = Q.Motor.elegir(e, o);
    encolar({ tipo: "eleccion", texto: o.texto });
    if (res.tirada) encolar({ tipo: "tirada", texto: textoTirada(res.tirada), exito: res.tirada.exito });
    res.voces.forEach(function (v) { encolar({ tipo: "linea", habla: v.habla, texto: v.texto }); });
    encolarSalida({ lineas: [], notas: res.notas, ideas: res.ideas, objetos: res.objetos });
    res.interiorizadas.forEach(function (id) {
      var def = Q.DATOS.ideas[id];
      encolar({ tipo: "idea", texto: Q.t("idea.interiorizada", {
        nombre: def.nombre, texto: def.textoInteriorizada || efectosTexto(def.interiorizada) }) });
    });

    var sal = Q.Motor.entrar(e, res.destino);
    encolarSalida(sal);
    guardar();
    actualizarPanel();
    reproducir(function () {
      ocupado = false;
      if (sal.final) mostrarFin(); else mostrarOpciones();
    });
  };

  function refrescarOpciones() {
    if (e && !ocupado && !cola.length && !e.terminado) mostrarOpciones();
  }

  /* ---------- final de escena ---------- */
  function mostrarFin() {
    el.opciones.innerHTML = "";
    var viejo = el.relato.querySelector(".fin");
    if (viejo) viejo.remove();
    var sec = crear("section", "fin");
    var h = crear("h2", "", Q.t("fin.titulo"));
    h.tabIndex = -1;
    sec.appendChild(h);
    sec.appendChild(crear("p", "", Q.t("fin.estado", {
      velo: Q.conSigno(e.velo), zona: Q.t("velo.zona." + Q.zonaVelo(e.velo)),
      aliento: e.aliento + "/" + e.alientoMax, ilusion: e.ilusion + "/" + Q.ilusionMaxima(e)
    })));
    sec.appendChild(crear("h3", "", Q.t("fin.consecuencias")));
    var ul = crear("ul", "consecuencias");
    Q.Motor.resumen(e).forEach(function (txt) { ul.appendChild(crear("li", "", txt)); });
    sec.appendChild(ul);
    var sig = Q.Motor.siguiente(e);
    var acc = crear("div", "fin-acciones");
    if (sig) {
      acc.appendChild(boton(Q.t("fin.seguir", { titulo: Q.DATOS.escenas[sig].titulo }), "principal seguir", UI.seguir));
    } else {
      sec.appendChild(crear("p", "continuara", Q.Motor.escena(e).cierre || Q.t("fin.detenida")));
    }
    acc.appendChild(boton(Q.t("fin.nueva"), sig ? "" : "principal", function () {
      Q.Guardado.borrar();
      UI.elegirArquetipo();
    }));
    acc.appendChild(boton(Q.t("fin.portada"), "", function () { UI.portada(); }));
    sec.appendChild(acc);
    el.relato.appendChild(sec);
    h.focus();
  }

  /** Pasa al capítulo siguiente sin perder el relato anterior. */
  UI.seguir = function () {
    if (ocupado || !e || !Q.Motor.siguiente(e)) return;
    ocupado = true;
    var fin = el.relato.querySelector(".fin");
    if (fin) fin.remove();
    var sal = Q.Motor.continuar(e);
    encolar({ tipo: "capitulo", texto: Q.Motor.escena(e).titulo });
    encolarSalida(sal);
    guardar();
    actualizarPanel();
    reproducir(function () {
      ocupado = false;
      if (sal.final) mostrarFin(); else mostrarOpciones();
    });
  };

  /* ---------- guardado ---------- */
  function guardar() {
    var r = Q.Guardado.guardar(e);
    if (r.ok) {
      el.guardado.textContent = "✓ " + Q.t("guardado.ok");
      el.alerta.textContent = "";
    } else {
      el.guardado.textContent = "";
      el.alerta.textContent = Q.t("guardado." + r.error);
    }
    return r;
  }

  /* ---------- ventanas (dialog) ---------- */
  function montarDialogos() {
    el.dlgBiblio = crear("dialog", "ventana");
    el.dlgBiblio.setAttribute("aria-labelledby", "biblio-titulo");
    var hb = crear("h2", "", Q.t("biblio.titulo"));
    hb.id = "biblio-titulo";
    hb.tabIndex = -1;
    el.biblioTitulo = hb;
    el.dlgBiblio.appendChild(hb);
    el.dlgBiblio.appendChild(crear("p", "ayuda", Q.t("biblio.ayuda")));
    el.biblioAnaqueles = crear("p", "anaqueles");
    el.dlgBiblio.appendChild(el.biblioAnaqueles);
    el.biblioLista = crear("div", "biblio-lista");
    el.dlgBiblio.appendChild(el.biblioLista);
    el.dlgBiblio.appendChild(boton(Q.t("biblio.cerrar"), "cerrar", function () { el.dlgBiblio.close(); }));
    raiz.appendChild(el.dlgBiblio);

    el.dlgVoz = crear("dialog", "ventana");
    el.dlgVoz.setAttribute("aria-labelledby", "voz-titulo");
    raiz.appendChild(el.dlgVoz);

    el.dlgAjustes = crear("dialog", "ventana");
    el.dlgAjustes.setAttribute("aria-labelledby", "ajustes-titulo");
    raiz.appendChild(el.dlgAjustes);
  }

  function abrir(dlg) {
    if (dlg.open) return;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }

  function abrirBiblioteca() {
    if (!e) return;
    pintarBiblioteca();
    abrir(el.dlgBiblio);
    el.biblioTitulo.focus();
  }

  function trasCambioBiblioteca() {
    pintarBiblioteca();
    actualizarPanel();
    guardar();
    refrescarOpciones();
    el.biblioTitulo.focus();
  }

  function pintarBiblioteca() {
    el.biblioAnaqueles.textContent = Q.t("biblio.anaqueles", { usados: Q.Biblioteca.ocupados(e), total: e.anaqueles });
    var cont = el.biblioLista;
    cont.innerHTML = "";
    var ids = Object.keys(e.ideas);
    if (!ids.length) cont.appendChild(crear("p", "vacia", Q.t("biblio.vacia")));
    ids.forEach(function (id) {
      var def = Q.DATOS.ideas[id], est = e.ideas[id];
      var art = crear("article", "idea-ficha idea-" + est.estado);
      art.appendChild(crear("h3", "", def.nombre));
      art.appendChild(crear("p", "fuente", def.fuente));
      art.appendChild(crear("p", "", def.descripcion));
      var txtEstado = est.estado === "leyendo"
        ? Q.t("biblio.estado.leyendo", { progreso: est.progreso, coste: def.coste })
        : Q.t("biblio.estado." + est.estado);
      art.appendChild(crear("p", "estado-idea", txtEstado));
      art.appendChild(crear("p", "efectos", Q.t("biblio.mientras") + " " + efectosTexto(def.leyendo)));
      art.appendChild(crear("p", "efectos", Q.t("biblio.despues") + " " +
        (def.textoInteriorizada || efectosTexto(def.interiorizada))));
      if (est.estado === "descubierta") {
        var bc = boton(Q.t("biblio.colocar"), "principal", function () {
          Q.Biblioteca.colocar(e, id);
          trasCambioBiblioteca();
        });
        bc.disabled = !Q.Biblioteca.puedeColocar(e, id);
        art.appendChild(bc);
      } else if (est.estado === "leyendo") {
        art.appendChild(boton(Q.t("biblio.retirar"), "", function () { Q.Biblioteca.retirar(e, id); trasCambioBiblioteca(); }));
      } else if (est.estado === "interiorizada") {
        art.appendChild(boton(Q.t("biblio.quemar"), "peligro", function () { Q.Biblioteca.quemar(e, id); trasCambioBiblioteca(); }));
      }
      cont.appendChild(art);
    });
  }

  function abrirVoz(id) {
    var h = Q.DATOS.habilidades[id];
    var d = el.dlgVoz;
    d.innerHTML = "";
    d.className = "ventana voz-" + id;
    var t = crear("h2", "", h.nombre);
    t.id = "voz-titulo";
    d.appendChild(t);
    d.appendChild(crear("p", "lema", h.lema));
    d.appendChild(crear("p", "", h.descripcion));
    d.appendChild(crear("p", "nivel", Q.t("voz.nivel", { nivel: Q.habilidadEfectiva(e, id) })));
    var ul = crear("ul", "desglose");
    Q.desglose(e, id).forEach(function (p) { ul.appendChild(crear("li", "", p.texto + ": " + Q.conSigno(p.valor))); });
    d.appendChild(ul);
    var b = boton(Q.t("voz.cerrar"), "cerrar", function () { d.close(); });
    d.appendChild(b);
    abrir(d);
    b.focus();
  }

  function casilla(cont, clave, etiqueta) {
    var lab = crear("label", "casilla");
    var inp = crear("input", "");
    inp.type = "checkbox";
    inp.checked = !!Q.Ajustes.valores[clave];
    inp.addEventListener("change", function () { Q.Ajustes.cambiar(clave, inp.checked); });
    lab.appendChild(inp);
    lab.appendChild(document.createTextNode(" " + etiqueta));
    cont.appendChild(lab);
    return inp;
  }

  function desplegable(cont, clave, etiqueta, opciones) {
    var lab = crear("label", "desplegable", etiqueta + " ");
    var sel = crear("select", "");
    opciones.forEach(function (op) {
      var o = crear("option", "", op.texto);
      o.value = String(op.valor);
      if (String(Q.Ajustes.valores[clave]) === String(op.valor)) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener("change", function () {
      var v = sel.value;
      Q.Ajustes.cambiar(clave, isNaN(Number(v)) ? v : Number(v));
    });
    lab.appendChild(sel);
    cont.appendChild(lab);
    return sel;
  }

  function abrirAjustes() {
    var d = el.dlgAjustes;
    d.innerHTML = "";
    var h = crear("h2", "", Q.t("ajustes.titulo"));
    h.id = "ajustes-titulo";
    d.appendChild(h);

    var f = crear("div", "ajustes-campos");
    desplegable(f, "tamano", Q.t("ajustes.tamano"), Q.Ajustes.TAMANOS.map(function (n) { return { valor: n, texto: n + " %" }; }));
    desplegable(f, "velocidad", Q.t("ajustes.velocidad"), ["instantaneo", "rapido", "pausado"].map(function (k) {
      return { valor: k, texto: Q.t("ajustes.vel." + k) };
    }));
    casilla(f, "contraste", Q.t("ajustes.contraste"));
    casilla(f, "fuente", Q.t("ajustes.fuente"));
    casilla(f, "fondo", Q.t("ajustes.fondo"));
    casilla(f, "movimiento", Q.t("ajustes.movimiento"));
    casilla(f, "foco", Q.t("ajustes.foco"));
    d.appendChild(f);

    var part = crear("section", "ajustes-partida");
    part.appendChild(crear("h3", "", Q.t("ajustes.partida")));
    var area = crear("textarea", "");
    area.rows = 3;
    area.setAttribute("aria-label", Q.t("ajustes.pegaAqui"));
    area.placeholder = Q.t("ajustes.pegaAqui");
    var aviso = crear("p", "aviso-partida");
    aviso.setAttribute("role", "status");
    if (e) {
      part.appendChild(boton(Q.t("ajustes.exportar"), "", function () {
        area.value = Q.Guardado.exportar(e);
        area.select();
        var hecho = function () { aviso.textContent = Q.t("ajustes.copiado"); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(area.value).then(hecho, hecho);
        } else { hecho(); }
      }));
    }
    part.appendChild(area);
    part.appendChild(boton(Q.t("ajustes.importar"), "", function () {
      var r = Q.Guardado.importar(area.value);
      if (!r.ok) { aviso.textContent = Q.t("ajustes.importMal"); return; }
      aviso.textContent = Q.t("ajustes.importOk");
      d.close();
      UI.jugar(r.estado);
      guardar();
    }));
    part.appendChild(aviso);
    d.appendChild(part);

    d.appendChild(crear("p", "ayuda", Q.t("ajustes.teclas")));
    var acc = crear("div", "ajustes-acciones");
    if (e) acc.appendChild(boton(Q.t("ajustes.portada"), "", function () { d.close(); UI.portada(); }));
    var cerrar = boton(Q.t("ajustes.cerrar"), "cerrar principal", function () { d.close(); });
    acc.appendChild(cerrar);
    d.appendChild(acc);
    abrir(d);
    h.tabIndex = -1;
    h.focus();
  }

  /* ---------- teclado ---------- */
  function teclado(ev) {
    if (!e) return;
    if (document.querySelector("dialog[open]")) return;
    var tag = ev.target && ev.target.tagName;
    if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") return;
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;

    if (cola.length && (ev.key === " " || ev.key === "Enter")) {
      ev.preventDefault();
      volcarCola();
      return;
    }
    if (/^[1-9]$/.test(ev.key)) {
      var b = el.opciones.querySelectorAll("button.opcion")[Number(ev.key) - 1];
      if (b) { ev.preventDefault(); b.click(); }
      return;
    }
    if (ev.key === "b" || ev.key === "B") { ev.preventDefault(); abrirBiblioteca(); }
    else if (ev.key === "a" || ev.key === "A") { ev.preventDefault(); abrirAjustes(); }
  }
})(window.QQQ);
