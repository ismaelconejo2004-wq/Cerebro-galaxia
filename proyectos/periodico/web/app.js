"use strict";
(function () {
  var URL_DATOS = "datos/noticias.json";
  var CADA_MS = 5 * 60 * 1000; // busca edición nueva cada 5 minutos
  var COLOR_LADO = { izquierda: "var(--izquierda)", centro: "var(--centro)", derecha: "var(--derecha)", internacional: "var(--internacional)" };
  var LADO_DE = { "izquierda": "izquierda", "centro-izquierda": "izquierda", "centro": "centro", "centro-derecha": "derecha", "derecha": "derecha", "internacional": "internacional" };
  var ORDEN_SECCIONES = ["España", "Internacional", "Economía", "Sociedad", "Ciencia y tecnología", "Cultura", "Deportes", "General"];

  var $ = function (id) { return document.getElementById(id); };
  var datos = null, pendiente = null;
  var fuentesPorId = {};
  var estado = { seccion: "Portada", solo: false };
  try {
    var g = JSON.parse(localStorage.getItem("periodico-prefs") || "{}");
    if (g.seccion) estado.seccion = g.seccion;
    estado.solo = !!g.solo;
  } catch (e) {}
  function guardarPrefs() { try { localStorage.setItem("periodico-prefs", JSON.stringify(estado)); } catch (e) {} }

  var hoy = new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  $("fecha").textContent = hoy.charAt(0).toUpperCase() + hoy.slice(1);
  $("solo-contrastadas").checked = estado.solo;

  function haceCuanto(iso) {
    var min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (min < 1) return "ahora";
    if (min < 60) return "hace " + min + " min";
    var h = Math.round(min / 60);
    if (h < 24) return "hace " + h + " h";
    var d = Math.round(h / 24);
    return "hace " + d + (d === 1 ? " día" : " días");
  }
  function horaLocal(iso) {
    return new Date(iso).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  }
  function enlaceSeguro(u) { return typeof u === "string" && /^https?:\/\//i.test(u) ? u : null; }

  function textoLados(lados) {
    var nombres = { izquierda: "izquierda", centro: "centro", derecha: "derecha", internacional: "internacionales" };
    var tieneIzq = lados.indexOf("izquierda") >= 0, tieneDer = lados.indexOf("derecha") >= 0;
    if (tieneIzq && tieneDer) return "medios de todo el espectro";
    if (lados.length === 1) return lados[0] === "internacional" ? "solo medios internacionales" : "solo medios de " + nombres[lados[0]];
    return "medios de " + lados.map(function (l) { return nombres[l]; }).join(", ").replace(/, ([^,]*)$/, " y $1");
  }

  function selloDe(n) {
    if (n.nivel === "contrastada") return ["sello sello-contrastada", "Contrastada · " + n.n_fuentes + " medios"];
    if (n.nivel === "confirmada") return ["sello sello-confirmada", "2 medios"];
    return ["sello sello-unica", "Una fuente"];
  }

  function pintarSecciones() {
    var cont = $("secciones");
    cont.textContent = "";
    var presentes = {};
    (datos ? datos.noticias : []).forEach(function (n) { presentes[n.seccion] = true; });
    var lista = ["Portada", "Última hora"].concat(ORDEN_SECCIONES.filter(function (s) { return presentes[s]; }));
    if (lista.indexOf(estado.seccion) < 0) estado.seccion = "Portada";
    lista.forEach(function (s) {
      var b = document.createElement("button");
      b.className = "seccion-boton";
      b.type = "button";
      b.textContent = s;
      b.setAttribute("aria-pressed", s === estado.seccion ? "true" : "false");
      b.addEventListener("click", function () {
        estado.seccion = s; guardarPrefs(); pintarSecciones(); pintarLista(); window.scrollTo({ top: 0 });
      });
      cont.appendChild(b);
    });
  }

  function noticiasVisibles() {
    var ns = datos.noticias.slice();
    if (estado.solo) ns = ns.filter(function (n) { return n.n_fuentes >= 2; });
    if (estado.seccion === "Última hora") {
      ns.sort(function (a, b) { return new Date(b.ultima) - new Date(a.ultima); });
      return ns.slice(0, 80);
    }
    if (estado.seccion !== "Portada") ns = ns.filter(function (n) { return n.seccion === estado.seccion; });
    else {
      // en portada, primero lo contrastado; las de una sola fuente van después
      ns = ns.filter(function (n) { return n.n_fuentes >= 2; }).concat(ns.filter(function (n) { return n.n_fuentes < 2; }));
    }
    return ns.slice(0, 80);
  }

  function pintarLista() {
    var cont = $("lista");
    cont.textContent = "";
    if (!datos) return;
    var ns = noticiasVisibles();
    if (!ns.length) {
      var p = document.createElement("p");
      p.className = "vacio";
      p.textContent = "No hay noticias que mostrar con este filtro ahora mismo.";
      cont.appendChild(p);
      return;
    }
    var plantilla = $("plantilla-noticia");
    ns.forEach(function (n, i) {
      var el = plantilla.content.firstElementChild.cloneNode(true);
      if (i >= 6) el.classList.add("compacta");
      el.querySelector(".noticia-seccion").textContent = n.seccion;
      var t = el.querySelector(".noticia-hora");
      t.dateTime = n.ultima;
      t.textContent = haceCuanto(n.ultima) + " · " + horaLocal(n.ultima);
      el.querySelector(".noticia-titulo").textContent = n.titulo;
      var res = el.querySelector(".noticia-resumen");
      if (n.resumen) res.textContent = n.resumen; else res.remove();
      var img = el.querySelector(".noticia-imagen");
      if (i < 6 && n.imagen && /^https:\/\//.test(n.imagen)) {
        img.addEventListener("error", function () { img.remove(); });
        img.src = n.imagen; img.hidden = false;
      } else img.remove();
      var s = selloDe(n), sello = el.querySelector(".sello");
      sello.className = s[0]; sello.textContent = s[1];
      el.querySelectorAll(".espectro i").forEach(function (b) {
        if (n.lados.indexOf(b.dataset.lado) >= 0) b.classList.add("activo");
      });
      el.querySelector(".espectro-texto").textContent = textoLados(n.lados);

      var ul = el.querySelector(".cobertura-lista");
      n.cobertura.forEach(function (c) {
        var f = fuentesPorId[c.fuente] || { nombre: c.fuente, orientacion: "centro" };
        var li = document.createElement("li");
        var a = document.createElement("a");
        var url = enlaceSeguro(c.enlace);
        if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; }
        var medio = document.createElement("span");
        medio.className = "cobertura-medio";
        medio.style.setProperty("--punto", COLOR_LADO[LADO_DE[f.orientacion]] || "var(--centro)");
        medio.textContent = f.nombre + " · " + horaLocal(c.fecha);
        var tx = document.createElement("div");
        tx.className = "cobertura-texto";
        tx.textContent = c.titulo;
        a.appendChild(medio); a.appendChild(tx); li.appendChild(a); ul.appendChild(li);
      });
      var cab = el.querySelector(".noticia-cabeza"), cob = el.querySelector(".cobertura");
      cab.addEventListener("click", function () {
        var abierto = cob.hidden;
        cob.hidden = !abierto;
        cab.setAttribute("aria-expanded", abierto ? "true" : "false");
      });
      cont.appendChild(el);
    });
  }

  function pintarFuentes() {
    var ul = $("lista-fuentes");
    ul.textContent = "";
    datos.fuentes.forEach(function (f) {
      var li = document.createElement("li");
      li.style.setProperty("--punto", COLOR_LADO[LADO_DE[f.orientacion]] || "var(--centro)");
      li.textContent = f.nombre;
      if (!f.ok) { li.className = "caida"; li.title = "No respondió en la última actualización"; }
      ul.appendChild(li);
    });
  }

  function pintarEstado() {
    var e = $("estado");
    e.classList.remove("error");
    var ok = datos.fuentes.filter(function (f) { return f.ok; }).length;
    e.textContent = "Actualizado " + haceCuanto(datos.generado) + " (" + horaLocal(datos.generado) + ") · " +
      datos.noticias.length + " noticias de " + ok + " medios";
  }

  function aplicar(d) {
    datos = d;
    fuentesPorId = {};
    d.fuentes.forEach(function (f) { fuentesPorId[f.id] = f; });
    pendiente = null;
    $("aviso-nuevas").hidden = true;
    pintarSecciones(); pintarLista(); pintarFuentes(); pintarEstado();
  }

  function hayAbiertas() { return !!document.querySelector('.noticia-cabeza[aria-expanded="true"]'); }

  function cargar(manual) {
    var btn = $("recargar");
    btn.classList.add("girando");
    return fetch(URL_DATOS + "?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) {
        if (!datos || manual) { aplicar(d); if (manual) window.scrollTo({ top: 0, behavior: "smooth" }); return; }
        if (d.generado === datos.generado) { pintarEstado(); return; }
        if (window.scrollY < 80 && !hayAbiertas()) aplicar(d);
        else { pendiente = d; $("aviso-nuevas").hidden = false; }
      })
      .catch(function () {
        var e = $("estado");
        e.classList.add("error");
        e.textContent = datos ? "Sin conexión. Mostrando la última edición (" + haceCuanto(datos.generado) + ")." :
          "No se han podido cargar las noticias. Revisa la conexión y pulsa actualizar.";
      })
      .then(function () { btn.classList.remove("girando"); });
  }

  $("recargar").addEventListener("click", function () { cargar(true); });
  $("aviso-nuevas").addEventListener("click", function () {
    if (pendiente) aplicar(pendiente);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  $("solo-contrastadas").addEventListener("change", function (ev) {
    estado.solo = ev.target.checked; guardarPrefs(); pintarLista();
  });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") cargar(false);
  });
  setInterval(function () { if (document.visibilityState === "visible") cargar(false); }, CADA_MS);
  setInterval(function () { if (datos) pintarEstado(); }, 60 * 1000);

  cargar(false);

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
})();
