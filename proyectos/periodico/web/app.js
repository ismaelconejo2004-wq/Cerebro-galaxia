"use strict";
(function () {
  var URL_DATOS = "datos/noticias.json";
  var URL_LOCAL = "datos/local.json";
  var CADA_MS = 5 * 60 * 1000; // busca edición nueva cada 5 minutos
  var COLOR_LADO = { izquierda: "var(--izquierda)", centro: "var(--centro)", derecha: "var(--derecha)", internacional: "var(--internacional)" };
  var LADO_DE = { "izquierda": "izquierda", "centro-izquierda": "izquierda", "centro": "centro", "centro-derecha": "derecha", "derecha": "derecha", "internacional": "internacional" };
  var ORDEN_SECCIONES = ["España", "Internacional", "Economía", "Sociedad", "Ciencia y tecnología", "Cultura", "Deportes", "General"];

  var $ = function (id) { return document.getElementById(id); };
  var datos = null, pendiente = null, local = null, cargandoLocal = null;
  var fuentesPorId = {};
  var estado = { vista: "Portada", seccion: "Todo", solo: false, zona: "" };
  try {
    var g = JSON.parse(localStorage.getItem("periodico-prefs") || "{}");
    ["vista", "seccion", "zona"].forEach(function (k) { if (typeof g[k] === "string") estado[k] = g[k]; });
    estado.solo = !!g.solo;
  } catch (e) {}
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
  function sinAcentos(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }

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

  // ---------------------------------------------------------------- tarjeta de noticia
  function crearNoticia(n, estilo, local) {
    var art = $("plantilla-noticia").content.firstElementChild.cloneNode(true);
    art.classList.add(estilo);
    var seccion = art.querySelector(".noticia-seccion");
    seccion.textContent = local ? (n.cobertura[0] ? n.cobertura[0].fuente : "") : n.seccion;
    art.querySelector(".noticia-hora").textContent = haceCuanto(n.ultima);
    art.querySelector(".noticia-titulo").textContent = n.titulo;
    var res = art.querySelector(".noticia-resumen");
    if (estilo !== "fila" && n.resumen) res.textContent = n.resumen; else res.remove();

    var foto = art.querySelector(".noticia-foto"), img = foto.querySelector("img");
    // Sin foto del medio: recuadro con la inicial de la sección, para que todas las noticias tengan imagen
    function marcador() {
      img.remove(); foto.classList.add("marcador");
      var nombre = (local ? (n.cobertura[0] ? n.cobertura[0].fuente : "") : n.seccion) || "Noticia";
      foto.appendChild(el("span", "marcador-letra", nombre.charAt(0)));
      foto.appendChild(el("span", "marcador-texto", nombre));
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
      espTexto.textContent = textoLados(n.lados);
    } else { espectro.remove(); espTexto.remove(); }

    var ul = art.querySelector(".cobertura-lista");
    n.cobertura.forEach(function (c) {
      var f = fuentesPorId[c.fuente] || { nombre: c.fuente, orientacion: local ? null : "centro" };
      var li = el("li"), a = el("a"), cuerpo = el("span");
      var url = enlaceSeguro(c.enlace);
      if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; }
      var medio = el("span", "cobertura-medio", f.nombre + " · " + horaLocal(c.fecha));
      medio.style.setProperty("--punto", f.orientacion ? COLOR_LADO[LADO_DE[f.orientacion]] : "var(--acento)");
      cuerpo.appendChild(medio);
      cuerpo.appendChild(el("span", "cobertura-texto", c.titulo));
      cuerpo.querySelector(".cobertura-texto").style.display = "block";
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
    var esNoticias = estado.vista === "Portada" || estado.vista === "Última hora";
    $("vista-noticias").hidden = !esNoticias;
    $("vista-zona").hidden = estado.vista !== "Mi zona";
    $("vista-medios").hidden = estado.vista !== "Medios";
    $("barra-secciones").hidden = !esNoticias;
  }

  function pintarSecciones() {
    var cont = $("secciones");
    cont.textContent = "";
    var presentes = {};
    (datos ? datos.noticias : []).forEach(function (n) { presentes[n.seccion] = true; });
    var lista = ["Todo"].concat(ORDEN_SECCIONES.filter(function (s) { return presentes[s]; }));
    if (lista.indexOf(estado.seccion) < 0) estado.seccion = "Todo";
    lista.forEach(function (s) {
      var b = el("button", "seccion-boton", s);
      b.type = "button";
      b.setAttribute("aria-pressed", s === estado.seccion ? "true" : "false");
      b.addEventListener("click", function () {
        estado.seccion = s; guardarPrefs(); pintarSecciones(); pintarNoticias(); window.scrollTo({ top: 0 });
      });
      cont.appendChild(b);
    });
  }

  function pintarNoticias() {
    var cont = $("lista");
    if (!datos) { esqueleto(cont, 4); return; }
    cont.textContent = "";
    var ns = datos.noticias.slice();
    if (estado.solo) ns = ns.filter(function (n) { return n.n_fuentes >= 2; });
    if (estado.seccion !== "Todo") ns = ns.filter(function (n) { return n.seccion === estado.seccion; });

    if (estado.vista === "Última hora") {
      ns.sort(function (a, b) { return new Date(b.ultima) - new Date(a.ultima); });
      ns = ns.slice(0, 80);
      if (!ns.length) return vacio(cont, "Nada por aquí", "No hay noticias con este filtro ahora mismo.");
      var bloque = "";
      ns.forEach(function (n) {
        var h = new Date(n.ultima), etiqueta = (Date.now() - h) < 3600000 ? "En la última hora" :
          (h.toDateString() === new Date().toDateString() ? "Hoy" : "Antes");
        if (etiqueta !== bloque) { cont.appendChild(el("h2", "titulo-bloque", etiqueta)); bloque = etiqueta; }
        cont.appendChild(crearNoticia(n, "fila"));
      });
      return;
    }
    // Portada: primero lo contrastado; lo de una sola fuente, al final
    var multi = ns.filter(function (n) { return n.n_fuentes >= 2; });
    var unicas = ns.filter(function (n) { return n.n_fuentes < 2; });
    if (!multi.length && !unicas.length) return vacio(cont, "Nada por aquí", "No hay noticias con este filtro ahora mismo.");
    var conFoto = multi.filter(function (n) { return n.imagen; });
    var primera = conFoto[0] || multi[0] || unicas[0];
    cont.appendChild(crearNoticia(primera, "destacada"));
    var resto = multi.filter(function (n) { return n !== primera; });
    resto.slice(0, 4).forEach(function (n) { cont.appendChild(crearNoticia(n, "tarjeta")); });
    if (resto.length > 4) {
      cont.appendChild(el("h2", "titulo-bloque", "Más noticias contrastadas"));
      resto.slice(4, 50).forEach(function (n) { cont.appendChild(crearNoticia(n, "fila")); });
    }
    var sueltas = unicas.filter(function (n) { return n !== primera; }).slice(0, 30);
    if (sueltas.length) {
      cont.appendChild(el("h2", "titulo-bloque", "Contadas por un solo medio"));
      sueltas.forEach(function (n) { cont.appendChild(crearNoticia(n, "fila")); });
    }
  }

  function pintarFuentes() {
    var cont = $("lista-fuentes");
    cont.textContent = "";
    var grupos = [["izquierda", "Izquierda y centro-izquierda"], ["centro", "Centro y agencias"], ["derecha", "Derecha y centro-derecha"], ["internacional", "Internacionales en español"]];
    grupos.forEach(function (gr) {
      var fs = datos.fuentes.filter(function (f) { return LADO_DE[f.orientacion] === gr[0]; });
      if (!fs.length) return;
      cont.appendChild(el("h3", null, gr[1]));
      var ul = el("ul");
      fs.forEach(function (f) {
        var li = el("li", f.ok ? "" : "caida", f.nombre);
        li.style.setProperty("--punto", COLOR_LADO[gr[0]]);
        if (!f.ok) li.title = "No respondió en la última actualización";
        ul.appendChild(li);
      });
      cont.appendChild(ul);
    });
  }

  function pintarEstado() {
    var e = $("estado");
    e.classList.remove("error");
    var ok = datos.fuentes.filter(function (f) { return f.ok; }).length;
    // Si la edición tiene más de 90 minutos, se avisa con claridad en lugar de aparentar que está al día
    var antigua = Date.now() - new Date(datos.generado).getTime() > 90 * 60 * 1000;
    e.classList.toggle("antigua", antigua);
    $("estado-texto").textContent = (antigua ? "Edición antigua · " : "Actualizado ") + haceCuanto(datos.generado) + " · " + ok + " medios consultados";
  }

  // ---------------------------------------------------------------- mi zona
  function cargarLocal() {
    if (cargandoLocal) return cargandoLocal;
    cargandoLocal = fetch(URL_LOCAL + "?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (d) { local = d; pintarZona(); })
      .catch(function () { cargandoLocal = null; local = null; pintarZona(true); });
    return cargandoLocal;
  }

  function elegirZona(nombre) {
    estado.zona = nombre; guardarPrefs();
    $("zona-buscar").value = "";
    pintarZona();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function pintarZona(fallo) {
    var res = $("zona-resultado"), sug = $("zona-sugeridas"), opciones = $("zona-opciones");
    if (!local) {
      if (fallo) { res.textContent = ""; vacio(res, "Sin conexión", "No se han podido cargar las noticias locales. Prueba de nuevo en un momento."); }
      else esqueleto(res, 3);
      return;
    }
    var locs = local.localidades;
    if (!opciones.childElementCount) locs.forEach(function (l) { var o = el("option"); o.value = l.nombre; opciones.appendChild(o); });
    var destacadas = locs.filter(function (l) { return l.destacada; });
    if (!estado.zona && destacadas[0]) estado.zona = destacadas[0].nombre;
    var actual = locs.filter(function (l) { return l.nombre === estado.zona; })[0];

    sug.textContent = "";
    var chips = destacadas.slice();
    if (actual && chips.indexOf(actual) < 0) chips.push(actual);
    chips.forEach(function (l) {
      var b = el("button", "chip", l.nombre);
      b.type = "button";
      b.setAttribute("aria-pressed", actual === l ? "true" : "false");
      b.addEventListener("click", function () { elegirZona(l.nombre); });
      sug.appendChild(b);
    });

    res.textContent = "";
    if (!actual) return vacio(res, "Elige tu localidad", "Escribe el nombre de tu pueblo o ciudad arriba.");
    res.appendChild(el("h2", "zona-titulo", actual.nombre));
    if (actual.region) res.appendChild(el("p", "zona-region", actual.region));

    var enlaces = el("div", "zona-enlaces");
    (actual.oficial || []).forEach(function (o) {
      var url = enlaceSeguro(o.url);
      if (!url) return;
      var a = el("a", "enlace-oficial", o.etiqueta);
      a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
      enlaces.appendChild(a);
    });
    var x = el("a", "enlace-oficial red", "Qué se dice en X");
    x.href = "https://x.com/search?f=live&q=" + encodeURIComponent('"' + actual.nombre + '"');
    x.target = "_blank"; x.rel = "noopener noreferrer";
    enlaces.appendChild(x);
    var ig = el("a", "enlace-oficial red", "#" + sinAcentos(actual.nombre).replace(/[^a-z0-9]/g, "") + " en Instagram");
    ig.href = "https://www.instagram.com/explore/tags/" + encodeURIComponent(sinAcentos(actual.nombre).replace(/[^a-z0-9]/g, "")) + "/";
    ig.target = "_blank"; ig.rel = "noopener noreferrer";
    enlaces.appendChild(ig);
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
    var hit = local.localidades.filter(function (l) { return sinAcentos(l.nombre) === q; })[0] ||
      local.localidades.filter(function (l) { return sinAcentos(l.nombre).indexOf(q) === 0; })[0] ||
      local.localidades.filter(function (l) { return sinAcentos(l.nombre).indexOf(q) >= 0; })[0];
    if (hit) elegirZona(hit.nombre);
  });

  // ---------------------------------------------------------------- carga y actualización
  function aplicar(d) {
    datos = d;
    fuentesPorId = {};
    d.fuentes.forEach(function (f) { fuentesPorId[f.id] = f; });
    pendiente = null;
    $("aviso-nuevas").hidden = true;
    pintarSecciones(); pintarNoticias(); pintarFuentes(); pintarEstado();
  }
  function hayAbiertas() { return !!document.querySelector('.noticia-cabeza[aria-expanded="true"]'); }

  function cargar(manual) {
    var btn = $("recargar");
    btn.classList.add("girando");
    if (manual && estado.vista === "Mi zona") { cargandoLocal = null; cargarLocal(); }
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
        cargandoLocal = null; if (estado.vista === "Mi zona") cargarLocal();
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
    if (vista === "Portada" || vista === "Última hora") pintarNoticias();
    if (vista === "Mi zona") { pintarZona(); cargarLocal(); }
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
  });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") cargar(false); });
  setInterval(function () { if (document.visibilityState === "visible") cargar(false); }, CADA_MS);
  setInterval(function () { if (datos) pintarEstado(); }, 60 * 1000);

  pintarPestanas();
  pintarNoticias();
  if (estado.vista === "Mi zona") { pintarZona(); cargarLocal(); }
  cargar(false);

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
})();
