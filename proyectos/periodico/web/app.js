"use strict";
(function () {
  var URL_DATOS = "datos/noticias.json";
  var URL_LOCAL = "datos/local.json";
  var CADA_MS = 5 * 60 * 1000; // busca edición nueva cada 5 minutos
  var COLOR_LADO = { izquierda: "var(--izquierda)", centro: "var(--centro)", derecha: "var(--derecha)", internacional: "var(--internacional)" };
  var LADO_DE = { "izquierda": "izquierda", "centro-izquierda": "izquierda", "centro": "centro", "centro-derecha": "derecha", "derecha": "derecha", "internacional": "internacional" };
  var ORDEN_SECCIONES = ["España", "Internacional", "Economía", "Sociedad", "Ciencia y tecnología", "Cultura", "Deportes", "General"];
  var VISTAS_NOTICIAS = { "Portada": 1, "Mundo": 1, "España": 1 };
  var TITULOS = {
    "Portada": ["Portada", "Lo más contrastado del día, dentro y fuera de España."],
    "Mundo": ["Mundo", "Prensa de varios países, traducida al español. Pesa más lo que cuentan medios de países distintos."],
    "España": ["España", "Medios españoles de todo el espectro, contrastados entre sí."]
  };

  var $ = function (id) { return document.getElementById(id); };
  var datos = null, pendiente = null, local = null, cargandoLocal = null;
  var fuentesPorId = {};
  var estado = { vista: "Portada", seccion: "Todo", solo: false, zona: "", comarca: "", zonaModo: "localidad", orden: "relevancia", redesPais: "España" };
  var busqueda = { q: "", pais: "" }; // no se guardan: cada visita empieza limpia
  try {
    var g = JSON.parse(localStorage.getItem("periodico-prefs") || "{}");
    ["vista", "seccion", "zona", "comarca", "zonaModo", "orden", "redesPais"].forEach(function (k) { if (typeof g[k] === "string") estado[k] = g[k]; });
    estado.solo = !!g.solo;
  } catch (e) {}
  if (estado.vista === "Última hora") { estado.vista = "Portada"; estado.orden = "recientes"; }
  if (estado.vista === "En X") estado.vista = "Redes";
  if (!VISTAS_NOTICIAS[estado.vista] && estado.vista !== "Mi zona" && estado.vista !== "Medios" && estado.vista !== "Redes") estado.vista = "Portada";
  function guardarPrefs() { try { localStorage.setItem("periodico-prefs", JSON.stringify(estado)); } catch (e) {} }

  var hoy = new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  $("fecha").textContent = hoy;
  $("solo-contrastadas").checked = estado.solo;

  // ---------------------------------------------------------------- utilidades
  function haceCuanto(iso) {
    var min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (min < 1) return "ahora";
    if (min < 60) return "hace " + min + " min";
    var h = Math.round(min / 60);
    if (h < 24) return "hace " + h + " h";
    var d = Math.round(h / 24);
    return "hace " + d + (d === 1 ? " día" : " días");
  }
  function horaLocal(iso) { return new Date(iso).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }); }
  function enlaceSeguro(u) { return typeof u === "string" && /^https:\/\//i.test(u) ? u : null; }
  function el(tag, clase, texto) {
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function sinAcentos(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }

  function textoLados(lados) {
    var nombres = { izquierda: "izquierda", centro: "centro", derecha: "derecha", internacional: "internacionales" };
    if (lados.indexOf("izquierda") >= 0 && lados.indexOf("derecha") >= 0) return "Todo el espectro";
    if (lados.length === 1) return lados[0] === "internacional" ? "Solo internacionales" : "Solo " + nombres[lados[0]];
    var t = lados.map(function (l) { return nombres[l]; }).join(", ").replace(/, ([^,]*)$/, " e $1");
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  function selloDe(n) {
    if (n.nivel === "oficial") return ["sello sello-oficial", "Oficial"];
    if (n.nivel === "contrastada") return ["sello sello-contrastada", n.n_fuentes + " medios"];
    if (n.nivel === "confirmada") return ["sello sello-confirmada", "2 medios"];
    return ["sello sello-unica", "Una fuente"];
  }
  function textoBusqueda(n) {
    if (!n._busca) {
      var partes = [n.titulo, n.resumen || "", (n.menciona || []).join(" "), (n.paises_medios || []).join(" ")];
      n.cobertura.forEach(function (c) { partes.push(c.titulo); });
      n._busca = sinAcentos(partes.join(" "));
    }
    return n._busca;
  }

  // ---------------------------------------------------------------- tarjeta de noticia
  function crearNoticia(n, estilo, esLocal) {
    var art = $("plantilla-noticia").content.firstElementChild.cloneNode(true);
    art.classList.add(estilo);
    if (n.id && !esLocal) art.id = "n-" + n.id;
    // Titular traducido automáticamente (viene de un medio en otro idioma): se avisa en la propia tarjeta
    if (n.cobertura.some(function (c) { return c.original && c.titulo === n.titulo; })) art.querySelector(".etiqueta-traducido").hidden = false;
    var seccion = art.querySelector(".noticia-seccion");
    seccion.textContent = esLocal ? (n.cobertura[0] ? n.cobertura[0].fuente : "") : n.seccion;
    art.querySelector(".noticia-hora").textContent = haceCuanto(n.ultima);
    art.querySelector(".noticia-titulo").textContent = n.titulo;
    var res = art.querySelector(".noticia-resumen");
    if (estilo !== "fila" && n.resumen) res.textContent = n.resumen; else res.remove();

    var foto = art.querySelector(".noticia-foto"), img = foto.querySelector("img");
    // Sin foto del medio: portada tipográfica, como la de un periódico de papel
    function marcador() {
      img.remove(); foto.classList.add("marcador");
      var nombre = (esLocal ? (n.cobertura[0] ? n.cobertura[0].fuente : "") : n.seccion) || "Noticia";
      if (estilo === "fila") {
        foto.appendChild(el("span", "marcador-letra", nombre.charAt(0)));
        return;
      }
      foto.classList.add("tipografica");
      foto.appendChild(el("span", "marcador-texto", nombre));
      foto.appendChild(el("span", "marcador-titular", n.titulo));
      foto.appendChild(el("span", "marcador-pie", "Diario Contrastado"));
    }
    art.classList.add("con-foto");
    if (n.imagen && enlaceSeguro(n.imagen)) {
      img.addEventListener("error", marcador);
      img.src = n.imagen;
      if (estilo === "destacada") img.loading = "eager";
    } else { marcador(); }

    var s = selloDe(n), sello = art.querySelector(".sello");
    sello.className = s[0]; sello.textContent = s[1];
    var espectro = art.querySelector(".espectro"), espTexto = art.querySelector(".espectro-texto");
    if (n.lados) {
      espectro.querySelectorAll("i").forEach(function (b) { if (n.lados.indexOf(b.dataset.lado) >= 0) b.classList.add("activo"); });
      espTexto.textContent = textoLados(n.lados) + (n.n_paises > 1 ? " · " + n.n_paises + " países" : "");
    } else { espectro.remove(); espTexto.remove(); }

    var ul = art.querySelector(".cobertura-lista");
    n.cobertura.forEach(function (c) {
      var f = fuentesPorId[c.fuente] || { nombre: c.fuente, orientacion: esLocal ? null : "centro" };
      var li = el("li"), a = el("a"), cuerpo = el("span");
      var url = enlaceSeguro(c.enlace);
      if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; }
      var rotulo = f.nombre + (f.pais && f.pais !== "España" ? " (" + f.pais + ")" : "") + " · " + horaLocal(c.fecha);
      var medio = el("span", "cobertura-medio", rotulo);
      medio.style.setProperty("--punto", f.orientacion ? COLOR_LADO[LADO_DE[f.orientacion]] : "var(--acento)");
      cuerpo.appendChild(medio);
      if (f.titularidad) cuerpo.appendChild(el("span", "cobertura-aviso", f.titularidad));
      var t = el("span", "cobertura-texto", c.titulo);
      t.style.display = "block";
      cuerpo.appendChild(t);
      if (c.original) { var o = el("span", "cobertura-original", "Original: " + c.original); o.style.display = "block"; cuerpo.appendChild(o); }
      a.appendChild(cuerpo); li.appendChild(a); ul.appendChild(li);
    });
    if (n.cobertura.length === 1) art.querySelector(".cobertura-titulo").textContent = "Leer en el medio";
    var cab = art.querySelector(".noticia-cabeza"), cob = art.querySelector(".cobertura");
    cab.addEventListener("click", function () {
      var abrir = cob.hidden;
      cob.hidden = !abrir;
      cab.setAttribute("aria-expanded", abrir ? "true" : "false");
    });
    return art;
  }

  function esqueleto(cont, n) {
    cont.textContent = "";
    for (var i = 0; i < n; i++) {
      var d = el("div", "esqueleto");
      d.setAttribute("aria-hidden", "true");
      d.innerHTML = i === 0 ? "<i></i><i style='width:80%'></i><i style='width:55%'></i>" : "<i style='height:14px;margin-top:0;width:30%'></i><i style='width:90%'></i><i style='width:60%'></i>";
      cont.appendChild(d);
    }
  }
  function vacio(cont, titulo, texto) {
    var p = el("div", "vacio");
    p.appendChild(el("strong", null, titulo));
    p.appendChild(document.createTextNode(texto));
    cont.appendChild(p);
  }

  // ---------------------------------------------------------------- vistas
  function pintarPestanas() {
    document.querySelectorAll(".pestanas button").forEach(function (b) {
      if (b.dataset.vista === estado.vista) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    var esNoticias = !!VISTAS_NOTICIAS[estado.vista];
    $("vista-noticias").hidden = !esNoticias;
    $("vista-zona").hidden = estado.vista !== "Mi zona";
    $("vista-medios").hidden = estado.vista !== "Medios";
    $("vista-x").hidden = estado.vista !== "Redes";
    $("barra-secciones").hidden = !esNoticias;
    if (esNoticias) {
      $("vista-titulo").textContent = TITULOS[estado.vista][0];
      $("vista-sub").textContent = TITULOS[estado.vista][1];
    }
  }

  // noticias del ámbito de la pestaña actual (sin aplicar filtros)
  function delAmbito() {
    if (!datos) return [];
    var v = estado.vista;
    return datos.noticias.filter(function (n) {
      if (v === "Mundo") return n.ambito === "mundo";
      if (v === "España") return n.ambito === "españa";
      return true;
    });
  }

  function pintarSecciones(base) {
    var cont = $("secciones");
    cont.textContent = "";
    var presentes = {};
    base.forEach(function (n) { presentes[n.seccion] = true; });
    var lista = ["Todo"].concat(ORDEN_SECCIONES.filter(function (s) { return presentes[s]; }));
    if (lista.indexOf(estado.seccion) < 0) estado.seccion = "Todo";
    lista.forEach(function (s) {
      var b = el("button", "seccion-boton", s);
      b.type = "button";
      b.setAttribute("aria-pressed", s === estado.seccion ? "true" : "false");
      b.addEventListener("click", function () {
        estado.seccion = s; guardarPrefs(); pintarNoticias(); window.scrollTo({ top: 0 });
      });
      cont.appendChild(b);
    });
  }

  // desplegable de países: "sobre" (de qué país trata) y "de medios de" (qué país lo cuenta)
  function pintarPaises(base) {
    var sel = $("filtro-pais");
    var sobre = {}, medios = {};
    base.forEach(function (n) {
      (n.menciona || []).forEach(function (p) { sobre[p] = (sobre[p] || 0) + 1; });
      (n.paises_medios || []).forEach(function (p) { medios[p] = (medios[p] || 0) + 1; });
    });
    function orden(o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a] || a.localeCompare(b, "es"); }); }
    var previo = busqueda.pais;
    sel.textContent = "";
    var todos = el("option", null, "Todos los países"); todos.value = ""; sel.appendChild(todos);
    [["m", "Noticias sobre…", sobre], ["p", "Contadas por medios de…", medios]].forEach(function (grp) {
      var nombres = orden(grp[2]);
      if (!nombres.length) return;
      var og = el("optgroup"); og.label = grp[1];
      nombres.forEach(function (p) {
        var o = el("option", null, p + " (" + grp[2][p] + ")");
        o.value = grp[0] + ":" + p;
        og.appendChild(o);
      });
      sel.appendChild(og);
    });
    var existe = Array.prototype.some.call(sel.options, function (o) { return o.value === previo; });
    busqueda.pais = existe ? previo : "";
    sel.value = busqueda.pais;
  }

  function filtrar(base) {
    var ns = base.slice();
    if (estado.solo) ns = ns.filter(function (n) { return n.n_fuentes >= 2; });
    if (estado.seccion !== "Todo") ns = ns.filter(function (n) { return n.seccion === estado.seccion; });
    if (busqueda.pais) {
      var tipo = busqueda.pais.charAt(0), pais = busqueda.pais.slice(2);
      ns = ns.filter(function (n) { return ((tipo === "m" ? n.menciona : n.paises_medios) || []).indexOf(pais) >= 0; });
    }
    if (busqueda.q) {
      var palabras = sinAcentos(busqueda.q).split(/\s+/).filter(Boolean);
      ns = ns.filter(function (n) { var t = textoBusqueda(n); return palabras.every(function (w) { return t.indexOf(w) >= 0; }); });
    }
    return ns;
  }

  function pintarNoticias() {
    var cont = $("lista");
    if (!datos) { esqueleto(cont, 4); return; }
    var enArchivo = !!archivo.dia && estado.vista === "Portada";
    if (!enArchivo) archivo.dia = null;
    var base = enArchivo ? archivo.noticias : delAmbito();
    pintarSecciones(base);
    pintarPaises(base);
    pintarArchivo();
    document.querySelectorAll(".orden:not(.orden-zona) button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.orden === estado.orden ? "true" : "false");
    });
    cont.textContent = "";
    var ns = filtrar(base);
    var buscando = !!(busqueda.q || busqueda.pais);

    if (enArchivo) {  // edición de un día anterior
      var cab = el("div", "archivo-cabecera");
      cab.appendChild(el("h2", "titulo-bloque", "Edición del " + fechaLarga(archivo.dia)));
      var volver = el("button", "chip", "Volver a hoy");
      volver.type = "button";
      volver.addEventListener("click", function () { archivo.dia = null; pintarNoticias(); window.scrollTo({ top: 0 }); });
      cab.appendChild(volver);
      cont.appendChild(cab);
      if (!ns.length) return vacio(cont, "Nada por aquí", "No hay noticias de ese día con este filtro.");
      ns.forEach(function (n) { cont.appendChild(crearNoticia(n, "fila")); });
      return;
    }
    if (!ns.length) return vacio(cont, "Nada por aquí", buscando ? "No hay noticias que coincidan con la búsqueda." : "No hay noticias con este filtro ahora mismo.");

    if (estado.orden === "recientes" || buscando) {
      if (estado.orden === "recientes") ns.sort(function (a, b) { return new Date(b.ultima) - new Date(a.ultima); });
      else ns.sort(function (a, b) { return b.puntuacion - a.puntuacion; });
      if (buscando) cont.appendChild(el("h2", "titulo-bloque", ns.length + (ns.length === 1 ? " resultado" : " resultados")));
      var bloque = "";
      ns.slice(0, 120).forEach(function (n) {
        if (estado.orden === "recientes") {
          var h = new Date(n.ultima), etiqueta = (Date.now() - h) < 3600000 ? "En la última hora" :
            (h.toDateString() === new Date().toDateString() ? "Hoy" : "Antes");
          if (etiqueta !== bloque) { cont.appendChild(el("h2", "titulo-bloque", etiqueta)); bloque = etiqueta; }
        }
        cont.appendChild(crearNoticia(n, "fila"));
      });
      return;
    }
    // Destacadas: primero lo contrastado; lo de una sola fuente, al final
    var multi = ns.filter(function (n) { return n.n_fuentes >= 2; });
    var unicas = ns.filter(function (n) { return n.n_fuentes < 2; });
    var conFoto = multi.filter(function (n) { return n.imagen; });
    var primera = conFoto[0] || multi[0] || unicas[0];
    if (estado.seccion === "Todo" && !estado.solo) pintarEsencial(cont, multi);
    cont.appendChild(crearNoticia(primera, "destacada"));
    var resto = multi.filter(function (n) { return n !== primera; });
    resto.slice(0, 4).forEach(function (n) { cont.appendChild(crearNoticia(n, "tarjeta")); });
    if (resto.length > 4) {
      cont.appendChild(el("h2", "titulo-bloque", "Más noticias contrastadas"));
      resto.slice(4, 50).forEach(function (n) { cont.appendChild(crearNoticia(n, "fila")); });
    }
    var sueltas = unicas.filter(function (n) { return n !== primera; }).slice(0, 40);
    if (sueltas.length) {
      cont.appendChild(el("h2", "titulo-bloque", "Contadas por un solo medio"));
      sueltas.forEach(function (n) { cont.appendChild(crearNoticia(n, "fila")); });
    }
  }

  // "Lo esencial": las 4 noticias de las últimas 24 h que más medios y países confirman
  function peso(n) { return n.n_fuentes + 1.5 * ((n.n_paises || 1) - 1); }
  function pintarEsencial(cont, multi) {
    var dia = Date.now() - 24 * 3600000;
    var top = multi.filter(function (n) { return new Date(n.ultima).getTime() > dia && n.n_fuentes >= 3; })
      .sort(function (a, b) { return peso(b) - peso(a); }).slice(0, 4);
    if (top.length < 2) return;
    var caja = el("section", "esencial");
    caja.setAttribute("aria-label", "Lo esencial");
    caja.appendChild(el("h2", "esencial-titulo", "Lo esencial"));
    var ol = el("ol", "esencial-lista");
    top.forEach(function (n) {
      var li = el("li"), b = el("button", "esencial-item");
      b.type = "button";
      b.appendChild(el("span", "esencial-texto", n.titulo));
      b.appendChild(el("span", "esencial-meta", n.n_fuentes + " medios" + (n.n_paises > 1 ? " · " + n.n_paises + " países" : "") + " · " + haceCuanto(n.ultima)));
      b.addEventListener("click", function () {
        var art = document.getElementById("n-" + n.id);
        if (!art) return;
        var cabeza = art.querySelector(".noticia-cabeza");
        if (cabeza.getAttribute("aria-expanded") !== "true") cabeza.click();
        art.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      li.appendChild(b); ol.appendChild(li);
    });
    caja.appendChild(ol);
    cont.appendChild(caja);
  }

  // ---------------------------------------------------------------- archivo de días anteriores
  var archivo = { indice: null, dia: null, noticias: [] };
  function fechaLarga(iso) {
    return new Date(iso + "T12:00:00").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
  }
  function cargarIndiceArchivo() {
    fetch("datos/archivo/indice.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (d) { archivo.indice = d; pintarArchivo(); })
      .catch(function () {});
  }
  function abrirDia(fecha) {
    fetch("datos/archivo/" + fecha + ".json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (d) {
        archivo.dia = fecha; archivo.noticias = d.noticias || [];
        estado.seccion = "Todo"; busqueda.q = ""; busqueda.pais = ""; $("buscar").value = "";
        pintarNoticias(); window.scrollTo({ top: 0, behavior: "smooth" });
      })
      .catch(function () { avisoTemporal("No se pudo abrir esa edición"); });
  }
  function pintarArchivo() {
    var caja = $("archivo");
    var hoyIso = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
    var dias = archivo.indice ? archivo.indice.dias.filter(function (d) { return d.fecha !== hoyIso; }) : [];
    caja.hidden = estado.vista !== "Portada" || !!archivo.dia || !dias.length;
    if (caja.hidden) return;
    caja.textContent = "";
    caja.appendChild(el("h2", "titulo-bloque", "Ediciones anteriores"));
    var fila = el("div", "archivo-dias");
    dias.forEach(function (d) {
      var b = el("button", "chip", new Date(d.fecha + "T12:00:00").toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" }));
      b.type = "button";
      if (d.titular) b.title = d.titular;
      b.addEventListener("click", function () { abrirDia(d.fecha); });
      fila.appendChild(b);
    });
    caja.appendChild(fila);
  }

  // ---------------------------------------------------------------- avisos de noticias importantes
  function esImportante(n) { return n.nivel === "contrastada" && (n.n_fuentes >= 7 || (n.n_paises || 1) >= 4); }
  function avisar(d) {
    if (!("Notification" in window) || Notification.permission !== "granted" || !("serviceWorker" in navigator)) return;
    var candidatas = d.noticias.filter(esImportante).filter(function (n) { return Date.now() - new Date(n.ultima).getTime() < 6 * 3600000; });
    if (!candidatas.length) return;
    caches.open("periodico-avisos").then(function (c) {
      return c.match("avisados").then(function (r) { return r ? r.json() : []; }).then(function (vistos) {
        var nueva = candidatas.filter(function (n) { return vistos.indexOf(n.id) < 0; })[0];
        if (!nueva) return;
        vistos.push(nueva.id);
        return c.put("avisados", new Response(JSON.stringify(vistos.slice(-200)))).then(function () {
          return navigator.serviceWorker.ready.then(function (reg) {
            return reg.showNotification(nueva.titulo, { body: nueva.n_fuentes + " medios" + (nueva.n_paises > 1 ? " de " + nueva.n_paises + " países" : ""), tag: nueva.id, icon: "iconos/icono-192.png", badge: "iconos/icono-192.png", data: { url: "./#n-" + nueva.id } });
          });
        });
      });
    }).catch(function () {});
  }
  function pintarEstadoAvisos() {
    var b = $("activar-avisos"), t = $("avisos-estado");
    if (!("Notification" in window) || !("serviceWorker" in navigator)) { b.disabled = true; b.textContent = "Avisos no disponibles en este navegador"; return; }
    if (Notification.permission === "granted") { b.disabled = true; b.textContent = "Avisos activados"; }
    else if (Notification.permission === "denied") { b.disabled = true; b.textContent = "Avisos bloqueados en el navegador"; t.textContent = "Para activarlos, permite las notificaciones de esta web en los ajustes del navegador."; }
  }
  $("activar-avisos").addEventListener("click", function () {
    if (!("Notification" in window)) return;
    Notification.requestPermission().then(function (p) {
      pintarEstadoAvisos();
      if (p !== "granted") return;
      // Comprobación en segundo plano (Chrome/Android con la app instalada); si no existe, solo avisa con la app abierta
      navigator.serviceWorker.ready.then(function (reg) {
        if (reg.periodicSync) return reg.periodicSync.register("noticias", { minInterval: 60 * 60 * 1000 });
      }).catch(function () {});
      // marca lo de ahora como ya visto para no avisar de golpe de noticias viejas
      if (datos) caches.open("periodico-avisos").then(function (c) {
        return c.put("avisados", new Response(JSON.stringify(datos.noticias.filter(esImportante).map(function (n) { return n.id; }))));
      }).catch(function () {});
    });
  });
  pintarEstadoAvisos();

  function pintarFuentes() {
    var cont = $("lista-fuentes");
    cont.textContent = "";
    var propios = datos.fuentes.filter(function (f) { return (f.idioma || "es") === "es" && (f.pais || "España") === "España"; });
    var enEspanol = datos.fuentes.filter(function (f) { return (f.idioma || "es") === "es" && (f.pais || "España") !== "España"; });
    var extranjeras = datos.fuentes.filter(function (f) { return (f.idioma || "es") !== "es"; });
    function lista(titulo, fs, rotulo) {
      if (!fs.length) return;
      cont.appendChild(el("h3", null, titulo));
      var ul = el("ul");
      fs.forEach(function (f) {
        var li = el("li", f.ok ? "" : "caida", rotulo(f));
        li.style.setProperty("--punto", COLOR_LADO[LADO_DE[f.orientacion]] || "var(--centro)");
        var tip = [];
        if (f.titularidad) tip.push(f.titularidad);
        if (!f.ok) tip.push("No respondió en la última actualización");
        if (tip.length) li.title = tip.join(" · ");
        ul.appendChild(li);
      });
      cont.appendChild(ul);
    }
    [["izquierda", "España · izquierda y centro-izquierda"], ["centro", "España · centro y agencias"], ["derecha", "España · derecha y centro-derecha"]].forEach(function (gr) {
      lista(gr[1], propios.filter(function (f) { return LADO_DE[f.orientacion] === gr[0]; }), function (f) { return f.nombre; });
    });
    lista("Internacionales en español", enEspanol, function (f) { return f.nombre + " · " + f.pais; });
    var porPais = {};
    extranjeras.forEach(function (f) { (porPais[f.pais] = porPais[f.pais] || []).push(f); });
    var paises = Object.keys(porPais).sort(function (a, b) { return a.localeCompare(b, "es"); });
    if (paises.length) {
      lista("Prensa de otros países (titulares traducidos)", [].concat.apply([], paises.map(function (p) { return porPais[p]; })),
        function (f) { return f.nombre + " · " + f.pais; });
    }
  }

  function pintarEstado() {
    var e = $("estado");
    e.classList.remove("error");
    var ok = datos.fuentes.filter(function (f) { return f.ok; });
    var paises = {};
    ok.forEach(function (f) { paises[f.pais || "España"] = 1; });
    // Si la edición tiene más de 90 minutos, se avisa con claridad en lugar de aparentar que está al día
    var antigua = Date.now() - new Date(datos.generado).getTime() > 90 * 60 * 1000;
    e.classList.toggle("antigua", antigua);
    $("estado-texto").textContent = (antigua ? "Edición antigua · " : "Actualizado ") + haceCuanto(datos.generado) + " · " + ok.length + " medios de " + Object.keys(paises).length + " países";
  }

  // ---------------------------------------------------------------- mi zona (localidad y comarca)
  function cargarLocal() {
    if (cargandoLocal) return cargandoLocal;
    cargandoLocal = fetch(URL_LOCAL + "?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (d) { local = d; pintarZona(); })
      .catch(function () { cargandoLocal = null; local = null; pintarZona(true); });
    return cargandoLocal;
  }

  function elegirZona(nombre) {
    if (estado.zonaModo === "comarca") estado.comarca = nombre; else estado.zona = nombre;
    guardarPrefs();
    $("zona-buscar").value = "";
    pintarZona();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function cambiarModo(modo, nombre) {
    estado.zonaModo = modo;
    if (nombre) { if (modo === "comarca") estado.comarca = nombre; else estado.zona = nombre; }
    guardarPrefs(); $("zona-buscar").value = ""; pintarZona(); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function enlaceExterno(clase, texto, url) {
    var a = el("a", clase, texto);
    a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    return a;
  }

  function pintarZona(fallo) {
    var res = $("zona-resultado"), sug = $("zona-sugeridas"), opciones = $("zona-opciones");
    document.querySelectorAll(".orden-zona button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.modo === estado.zonaModo ? "true" : "false");
    });
    var esComarca = estado.zonaModo === "comarca";
    $("zona-etiqueta").textContent = esComarca ? "Tu comarca" : "Tu pueblo o ciudad";
    $("zona-buscar").placeholder = esComarca ? "Busca, por ejemplo: Maresme" : "Busca, por ejemplo: Sevilla";
    if (!local) {
      if (fallo) { res.textContent = ""; vacio(res, "Sin conexión", "No se han podido cargar las noticias locales. Prueba de nuevo en un momento."); }
      else esqueleto(res, 3);
      return;
    }
    var comarcas = local.comarcas || [];
    if (esComarca && !comarcas.length) { sug.textContent = ""; res.textContent = ""; return vacio(res, "Comarcas en preparación", "Las noticias por comarca aparecerán en la próxima actualización."); }
    var lista = esComarca ? comarcas : local.localidades;
    opciones.textContent = "";
    lista.forEach(function (l) { var o = el("option"); o.value = l.nombre; opciones.appendChild(o); });
    var destacadas = lista.filter(function (l) { return l.destacada; });
    var clave = esComarca ? "comarca" : "zona";
    if (!estado[clave] && destacadas[0]) estado[clave] = destacadas[0].nombre;
    var actual = lista.filter(function (l) { return l.nombre === estado[clave]; })[0];

    sug.textContent = "";
    var chips = (esComarca ? lista : destacadas).slice();
    if (actual && chips.indexOf(actual) < 0) chips.push(actual);
    chips.forEach(function (l) {
      var b = el("button", "chip", l.nombre);
      b.type = "button";
      b.setAttribute("aria-pressed", actual === l ? "true" : "false");
      b.addEventListener("click", function () { elegirZona(l.nombre); });
      sug.appendChild(b);
    });

    res.textContent = "";
    if (!actual) return vacio(res, esComarca ? "Elige tu comarca" : "Elige tu localidad", "Escribe el nombre arriba o elige una de las sugeridas.");
    res.appendChild(el("h2", "zona-titulo", actual.nombre));
    if (actual.region) res.appendChild(el("p", "zona-region", (esComarca ? "Comarca · " : "") + actual.region));

    var enlaces = el("div", "zona-enlaces");
    if (esComarca) {
      if (actual.localidades && actual.localidades.length) {
        actual.localidades.forEach(function (nombre) {
          var b = el("button", "enlace-oficial", "Ver " + nombre);
          b.type = "button";
          b.addEventListener("click", function () { cambiarModo("localidad", nombre); });
          enlaces.appendChild(b);
        });
      }
    } else {
      (actual.oficial || []).forEach(function (o) {
        var url = enlaceSeguro(o.url);
        if (url) enlaces.appendChild(enlaceExterno("enlace-oficial", o.etiqueta, url));
      });
      var com = comarcas.filter(function (c) { return (c.localidades || []).indexOf(actual.nombre) >= 0; })[0];
      if (com) {
        var bc = el("button", "enlace-oficial", "Comarca: " + com.nombre);
        bc.type = "button";
        bc.addEventListener("click", function () { cambiarModo("comarca", com.nombre); });
        enlaces.appendChild(bc);
      }
    }
    var busca = esComarca ? actual.nombre : actual.nombre;
    var x = enlaceExterno("enlace-oficial red", "Qué se dice en X", "https://x.com/search?f=live&q=" + encodeURIComponent('"' + busca + '"'));
    enlaces.appendChild(x);
    var tag = sinAcentos(busca).replace(/[^a-z0-9]/g, "");
    enlaces.appendChild(enlaceExterno("enlace-oficial red", "#" + tag + " en Instagram", "https://www.instagram.com/explore/tags/" + encodeURIComponent(tag) + "/"));
    res.appendChild(enlaces);

    var ns = actual.noticias.slice();
    if (estado.solo) ns = ns.filter(function (n) { return n.n_fuentes >= 2 || n.nivel === "oficial"; });
    if (!ns.length) return vacio(res, "Sin noticias recientes", "No hay noticias de " + actual.nombre + " en los últimos 3 días.");
    res.appendChild(el("h2", "titulo-bloque", "Noticias de los últimos 3 días"));
    ns.forEach(function (n) { res.appendChild(crearNoticia(n, "fila", true)); });
  }

  $("zona-buscar").addEventListener("change", function (ev) {
    if (!local) return;
    var q = sinAcentos(ev.target.value.trim());
    if (!q) return;
    var lista = estado.zonaModo === "comarca" ? (local.comarcas || []) : local.localidades;
    var hit = lista.filter(function (l) { return sinAcentos(l.nombre) === q; })[0] ||
      lista.filter(function (l) { return sinAcentos(l.nombre).indexOf(q) === 0; })[0] ||
      lista.filter(function (l) { return sinAcentos(l.nombre).indexOf(q) >= 0; })[0];
    if (hit) elegirZona(hit.nombre);
  });
  document.querySelectorAll(".orden-zona button").forEach(function (b) {
    b.addEventListener("click", function () { cambiarModo(b.dataset.modo); });
  });

  // ---------------------------------------------------------------- redes sociales (publicaciones sin contrastar)
  var REDES = { bluesky: "Bluesky", x: "X" };
  var datosX = null, cargandoX = null;  // { bluesky: {...} | null, x: {...} | null }
  function cargarX(forzar) {
    if (cargandoX && !forzar) return cargandoX;
    function pedir(nombre) {
      return fetch("datos/" + nombre + ".json?t=" + Date.now(), { cache: "no-store" })
        .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
        .catch(function () { return null; });
    }
    cargandoX = Promise.all([pedir("bluesky"), pedir("x")]).then(function (r) {
      if (!r[0] && !r[1]) { cargandoX = null; if (!datosX) pintarX(true); return; }
      datosX = { bluesky: r[0], x: r[1] }; pintarX();
    });
    return cargandoX;
  }
  function dominio(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return u; } }

  function crearPublicacionX(p) {
    var art = el("article", "post-x");
    var cab = el("div", "post-x-cabeza");
    cab.appendChild(el("span", "sello sello-x", "Sin contrastar"));
    if (p.pais) cab.appendChild(el("span", "post-x-pais", p.pais));
    cab.appendChild(el("span", "noticia-hora", haceCuanto(p.fecha)));
    art.appendChild(cab);
    art.appendChild(el("p", "post-x-texto", p.texto));
    // Si de esto ya hablan varios medios en la Portada, se dice y se puede ir a la noticia contrastada
    if (p.en_portada) {
      var ir = el("button", "post-x-portada");
      ir.type = "button";
      ir.appendChild(el("strong", null, "En la Portada: lo cuentan " + p.en_portada.n_fuentes + " medios"));
      ir.appendChild(el("span", null, p.en_portada.titulo));
      ir.addEventListener("click", function () { abrirEnPortada(p.en_portada); });
      art.appendChild(ir);
    }
    var vistosDom = {};  // un enlace por web: "ecijaweb.com · ecijaweb.com" no aporta nada
    var externos = (p.enlaces || []).map(enlaceSeguro).filter(function (u) {
      if (!u || vistosDom[dominio(u)]) return false;
      vistosDom[dominio(u)] = 1; return true;
    });
    if (externos.length) {
      var ext = el("p", "post-x-enlaces", "Enlace que comparte: ");
      externos.forEach(function (u, i) {
        if (i) ext.appendChild(document.createTextNode(" · "));
        ext.appendChild(enlaceExterno(null, dominio(u), u));
      });
      art.appendChild(ext);
    }
    // Cita de la fuente: siempre quién lo publica y dónde, con enlace a la publicación original
    var fuente = el("p", "post-x-fuente");
    fuente.appendChild(document.createTextNode("Fuente: " + (REDES[p.red] || "X") + " · " + p.autor + " (@" + p.usuario + ") · " + horaLocal(p.fecha) + " · "));
    var original = enlaceSeguro(p.enlace);
    if (original) fuente.appendChild(enlaceExterno(null, "Ver publicación original", original));
    art.appendChild(fuente);
    if (p.tambien && p.tambien.length) {
      art.appendChild(el("p", "post-x-metricas", "También lo publicaron: " + p.tambien.slice(0, 5).map(function (u) { return "@" + u; }).join(", ") +
        (p.tambien.length > 5 ? " y " + (p.tambien.length - 5) + " más" : "")));
    }
    if (p.me_gusta || p.reposts) {
      art.appendChild(el("p", "post-x-metricas", p.me_gusta + " me gusta · " + p.reposts + " compartidos (que algo se comparta mucho no lo hace cierto)"));
    }
    return art;
  }

  function abrirEnPortada(ref) {
    estado.seccion = "Todo";  // (el filtro "solo confirmadas" no la oculta: siempre tiene 2 o más medios)
    busqueda.q = ""; busqueda.pais = ""; $("buscar").value = ""; archivo.dia = null;
    irA("Portada");
    var art = document.getElementById("n-" + ref.id);
    if (!art) {  // no está entre las que se ven a la vez: se busca por su titular
      busqueda.q = ref.titulo; $("buscar").value = ref.titulo; pintarNoticias();
      art = document.getElementById("n-" + ref.id);
    }
    if (!art) return avisoTemporal("Esa noticia ya no está en la Portada");
    var cabeza = art.querySelector(".noticia-cabeza");
    if (cabeza.getAttribute("aria-expanded") !== "true") cabeza.click();
    art.scrollIntoView({ block: "start" });
  }

  function pintarX(fallo) {
    var cont = $("x-lista");
    if (!datosX) {
      if (fallo) { cont.textContent = ""; vacio(cont, "Sin conexión", "No se han podido cargar las publicaciones de las redes. Prueba de nuevo en un momento."); }
      else esqueleto(cont, 3);
      return;
    }
    var activas = Object.keys(REDES).filter(function (k) { return datosX[k] && datosX[k].activo; });
    var tags = [], vistosTag = {};  // #ÚltimaHora y #UltimaHora se muestran una sola vez
    activas.forEach(function (k) {
      (datosX[k].hashtags || []).forEach(function (t) { var c = sinAcentos(t); if (!vistosTag[c]) { vistosTag[c] = 1; tags.push("#" + t); } });
    });
    var nombres = activas.map(function (k) { return REDES[k] === "X" ? "X (antes Twitter)" : REDES[k]; });
    $("x-sub").textContent = "Lo que se está publicando en " + (nombres.length ? nombres.join(" y ") : "redes sociales") +
      (tags.length ? " con " + tags.join(", ") : "") + ".";
    cont.textContent = ""; $("x-filtro").textContent = "";
    if (!activas.length) return vacio(cont, "Todavía sin datos", "Las publicaciones de las redes aparecerán en la próxima actualización del periódico.");
    var pubs = [];
    activas.forEach(function (k) { (datosX[k].publicaciones || []).forEach(function (p) { if (!p.red) p.red = k; pubs.push(p); }); });
    pubs.sort(function (a, b) { return new Date(b.fecha) - new Date(a.fecha); });
    // Filtro por país: por defecto, lo publicado desde España
    var grupos = {
      "España": pubs.filter(function (p) { return p.pais === "España"; }),
      "Otros países": pubs.filter(function (p) { return p.pais && p.pais !== "España"; }),
      "Todas": pubs
    };
    if (!grupos[estado.redesPais]) estado.redesPais = "España";
    var filtro = $("x-filtro");
    filtro.textContent = "";
    Object.keys(grupos).forEach(function (k) {
      var b = el("button", "chip", k + " (" + grupos[k].length + ")");
      b.type = "button";
      b.setAttribute("aria-pressed", k === estado.redesPais ? "true" : "false");
      b.addEventListener("click", function () { estado.redesPais = k; guardarPrefs(); pintarX(); });
      filtro.appendChild(b);
    });
    pubs = grupos[estado.redesPais];
    if (!pubs.length) return vacio(cont, "Nada por aquí", estado.redesPais === "España" ?
      "Ahora mismo no hay publicaciones desde España con esas etiquetas. Prueba con «Todas»." : "No hay publicaciones recientes con esas etiquetas.");
    var consultas = activas.map(function (k) { return datosX[k].consultado; }).filter(Boolean).sort();
    var titulo = "Últimas 48 horas" + (consultas.length ? " · consultado " + haceCuanto(consultas[consultas.length - 1]) : "");
    cont.appendChild(el("h2", "titulo-bloque", titulo));
    pubs.forEach(function (p) { cont.appendChild(crearPublicacionX(p)); });
  }

  // ---------------------------------------------------------------- carga y actualización
  function aplicar(d) {
    datos = d;
    fuentesPorId = {};
    d.fuentes.forEach(function (f) { fuentesPorId[f.id] = f; });
    pendiente = null;
    $("aviso-nuevas").hidden = true;
    pintarPestanas(); pintarNoticias(); pintarFuentes(); pintarEstado();
  }
  function hayAbiertas() { return !!document.querySelector('.noticia-cabeza[aria-expanded="true"]'); }

  function cargar(manual) {
    var btn = $("recargar");
    btn.classList.add("girando");
    if (manual && estado.vista === "Mi zona") { cargandoLocal = null; cargarLocal(); }
    if (manual && estado.vista === "Redes") cargarX(true);
    var inicio = Date.now(), generadoAntes = datos ? datos.generado : null;
    if (manual && "serviceWorker" in navigator) {  // también busca una versión nueva de la propia app
      navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update(); }).catch(function () {});
    }
    return fetch(URL_DATOS + "?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) {
        if (manual) {
          aplicar(d);
          // El botón debe responder siempre: se dice con claridad qué ha pasado
          var nueva = generadoAntes && d.generado !== generadoAntes;
          avisoTemporal(nueva ? "Edición nueva cargada" : "Ya tienes la edición más reciente (" + haceCuanto(d.generado) + ")");
          return;
        }
        if (!datos) { aplicar(d); return; }
        if (d.generado === datos.generado) { pintarEstado(); return; }
        avisar(d); cargarIndiceArchivo();
        cargandoLocal = null; if (estado.vista === "Mi zona") cargarLocal();
        cargandoX = null; if (estado.vista === "Redes") cargarX();
        if (window.scrollY < 80 && !hayAbiertas()) aplicar(d);
        else { pendiente = d; $("aviso-nuevas").hidden = false; }
      })
      .catch(function () {
        $("estado").classList.add("error");
        $("estado-texto").textContent = datos ? "Sin conexión · mostrando la edición de " + haceCuanto(datos.generado) :
          "No se han podido cargar las noticias. Revisa la conexión.";
        if (!datos) { $("lista").textContent = ""; vacio($("lista"), "Sin conexión", "Pulsa el botón de actualizar cuando vuelvas a tener internet."); }
      })
      .then(function () {
        // que el giro se vea al menos un instante, aunque la respuesta sea inmediata
        setTimeout(function () { btn.classList.remove("girando"); }, Math.max(0, 700 - (Date.now() - inicio)));
      });
  }

  var temporizadorAviso = null;
  function avisoTemporal(texto) {
    var t = $("estado-texto");
    t.textContent = texto;
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(function () { if (datos) pintarEstado(); }, 5000);
  }

  function irA(vista) {
    estado.vista = vista; guardarPrefs();
    pintarPestanas();
    if (VISTAS_NOTICIAS[vista]) pintarNoticias();
    if (vista === "Mi zona") { pintarZona(); cargarLocal(); }
    if (vista === "Redes") { pintarX(); cargarX(); }
    window.scrollTo({ top: 0 });
  }

  document.querySelectorAll(".pestanas button").forEach(function (b) {
    b.addEventListener("click", function () { irA(b.dataset.vista); });
  });
  $("recargar").addEventListener("click", function () { cargar(true); window.scrollTo({ top: 0, behavior: "smooth" }); });
  $("aviso-nuevas").addEventListener("click", function () {
    if (pendiente) aplicar(pendiente);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  $("solo-contrastadas").addEventListener("change", function (ev) {
    estado.solo = ev.target.checked; guardarPrefs(); pintarNoticias();
    if (estado.vista === "Mi zona") pintarZona();
  });
  var temporizadorBuscar = null;
  $("buscar").addEventListener("input", function (ev) {
    var v = ev.target.value;
    clearTimeout(temporizadorBuscar);
    temporizadorBuscar = setTimeout(function () { busqueda.q = v.trim(); pintarNoticias(); }, 180);
  });
  $("filtro-pais").addEventListener("change", function (ev) { busqueda.pais = ev.target.value; pintarNoticias(); });
  document.querySelectorAll(".orden:not(.orden-zona) button").forEach(function (b) {
    b.addEventListener("click", function () { estado.orden = b.dataset.orden; guardarPrefs(); pintarNoticias(); });
  });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") cargar(false); });
  // con los avisos activados también se comprueba con la app en segundo plano
  setInterval(function () {
    if (document.visibilityState === "visible" || ("Notification" in window && Notification.permission === "granted")) cargar(false);
  }, CADA_MS);
  setInterval(function () { if (datos) pintarEstado(); }, 60 * 1000);

  pintarPestanas();
  pintarNoticias();
  if (estado.vista === "Mi zona") { pintarZona(); cargarLocal(); }
  if (estado.vista === "Redes") { pintarX(); cargarX(); }
  cargar(false).then(function () {
    // enlace directo a una noticia (por ejemplo, desde un aviso): se abre y se muestra
    var m = /^#n-([0-9a-f]+)$/.exec(location.hash);
    var art = m && document.getElementById("n-" + m[1]);
    if (art) { art.querySelector(".noticia-cabeza").click(); art.scrollIntoView({ block: "start" }); }
  });
  cargarIndiceArchivo();

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
})();
