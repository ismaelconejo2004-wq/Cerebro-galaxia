// Pantallas de la app. Cada pantalla es una función que devuelve su HTML;
// los botones llevan data-a="accion" y se gestionan todos en un mismo sitio (Acciones).
var ICO = {
  hoy: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  libro: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
  tarjetas: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
  plan: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  ajustes: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  volver: '<path d="M15 18l-6-6 6-6"/>',
  cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
  mas: '<path d="M12 5v14M5 12h14"/>',
  ok: '<path d="M5 12l5 5L20 7"/>',
  reloj: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
  drive: '<path d="M8 3h8l6 10-4 7H6l-4-7z"/><path d="M8 3l6 10H2M16 3L10 13l-4 7"/>',
  camara: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  lapiz: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  pdf: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  correo: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  tutor: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>',
  papelera: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  sintaxis: '<path d="M3 4h18M7 4v7M17 4v7M7 11h10M12 11v6M8 20h8"/>',
  wifi: '<path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01"/>'
};
function ico(n, tam) {
  tam = tam || 22;
  return '<svg width="' + tam + '" height="' + tam + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICO[n] + "</svg>";
}

var ASIGNATURAS = {
  comunes: ["Lengua Castellana y Literatura II", "Historia de España", "Inglés II", "Historia de la Filosofía"],
  ciencias: ["Matemáticas II", "Física", "Química", "Biología", "Dibujo Técnico II", "Geología y Ciencias Ambientales"],
  sociales: ["Matemáticas Aplicadas a las CCSS II", "Economía de la Empresa", "Geografía", "Historia del Arte"],
  humanidades: ["Latín II", "Griego II", "Historia del Arte", "Literatura Dramática"],
  artes: ["Dibujo Artístico II", "Diseño", "Historia del Arte", "Fundamentos Artísticos"],
  extra: ["Llengua Catalana i Literatura II"]
};

// Estado temporal de la pantalla (no se guarda)
var tmp = {};

function fechaLarga(iso) {
  var loc = { es: "es-ES", ca: "ca-ES", en: "en-GB" }[E().ajustes.idioma];
  var s = new Date(iso + "T12:00:00").toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long" });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function fechaCorta(iso) {
  var loc = { es: "es-ES", ca: "ca-ES", en: "en-GB" }[E().ajustes.idioma];
  var s = new Date(iso + "T12:00:00").toLocaleDateString(loc, { weekday: "short", day: "numeric", month: "short" });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function cuandoTexto(iso) {
  var n = diasEntre(hoyISO(), iso);
  if (n === 0) return t("fecha.hoy");
  if (n === 1) return t("fecha.manana");
  return t("fecha.en_dias", { n: n });
}
function barra(pct, color) {
  return '<div class="barra" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + pct + "%;" + (color ? "background:" + color : "") + '"></span></div>';
}
function cabecera(titulo, volver, extra) {
  return '<header class="cab">' + (volver ? '<a class="btn-icono" href="' + volver + '" aria-label="' + t("comun.volver") + '">' + ico("volver") + "</a>" : "") +
    '<h1 class="titulo">' + titulo + "</h1>" + (extra || "") + "</header>";
}
function pendientesRepaso(asigId, temaId) {
  var ahora = Date.now();
  return E().tarjetas.filter(function (c) {
    return (!asigId || c.asigId === asigId) && (!temaId || c.temaId === temaId) && FSRS.toca(c, ahora);
  });
}
function proximos() {
  var hoy = hoyISO();
  return E().examenes.filter(function (x) { return x.fecha >= hoy; }).sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
}
function opcionesAsig(sel) {
  return E().asignaturas.map(function (a) { return '<option value="' + a.id + '"' + (a.id === sel ? " selected" : "") + ">" + esc(a.nombre) + "</option>"; }).join("");
}

// ======================================================================= PANTALLAS
var Vistas = {
  // ---------- Primer minuto
  inicio: function () {
    var paso = tmp.ob ? tmp.ob.paso : 1;
    if (paso === 1) {
      return '<div class="pantalla bienvenida">' +
        '<div class="marca">' + esc(t("app.nombre")) + "</div>" +
        '<h1 class="gigante">' + t("ob.lema") + "</h1>" +
        '<p class="suave">' + t("ob.sub") + "</p>" +
        '<div class="pila">' +
        (Google.disponible()
          ? '<button class="btn" data-a="ob-google">' + t("ob.google") + "</button>"
          : "") +
        '<button class="btn ' + (Google.disponible() ? "sec" : "") + '" data-a="ob-sin">' + t("ob.sin_cuenta") + "</button>" +
        '<p class="nota">' + t("ob.privado") + "</p>" +
        "</div></div>";
    }
    var ob = tmp.ob;
    var lista = "";
    if (ob.nivel === "bach") {
      lista = '<div class="chips">' + ["ciencias", "sociales", "humanidades", "artes"].map(function (m) {
        return '<button class="chip' + (ob.modalidad === m ? " on" : "") + '" data-a="ob-mod" data-v="' + m + '">' + t("ob.mod_" + m) + "</button>";
      }).join("") + "</div>";
    }
    var asigs = ob.asigs.map(function (a, i) {
      return '<label class="item check"><input type="checkbox" data-a="ob-check" data-i="' + i + '"' + (a.on ? " checked" : "") + "> " + esc(a.nombre) + "</label>";
    }).join("");
    return '<div class="pantalla">' +
      (ob.google ? '<div class="caja fila">' + ico("ok", 18) + "<span>" + t("ob.conectado") + "</span></div>" : "") +
      '<h1 class="titulo">' + t("ob.que_estudias") + "</h1>" +
      '<p class="suave">' + t("ob.preparamos") + "</p>" +
      '<div class="dos">' +
      '<button class="opcion' + (ob.nivel === "bach" ? " on" : "") + '" data-a="ob-nivel" data-v="bach">' + t("ob.bach") + "</button>" +
      '<button class="opcion' + (ob.nivel === "uni" ? " on" : "") + '" data-a="ob-nivel" data-v="uni">' + t("ob.uni") + "</button>" +
      "</div>" + lista +
      '<div class="lista">' +
      '<div class="lista-cab">' + t(ob.nivel === "uni" ? "ob.tus_asig_uni" : "ob.tus_asig") + "</div>" + asigs +
      '<div class="item"><input id="ob-nueva" class="entrada" placeholder="' + t("ob.otra") + '" aria-label="' + t("ob.otra") + '">' +
      '<button class="btn peq sec" data-a="ob-anadir">' + t("comun.anadir") + "</button></div>" +
      "</div>" +
      '<button class="btn" data-a="ob-fin">' + t("ob.empezar") + "</button>" +
      "</div>";
  },

  // ---------- Hoy
  hoy: function () {
    var s = E(), hoy = hoyISO(), html = "";
    var prox = proximos().filter(function (x) { return x.tipo === "examen"; })[0];
    html += '<div class="pantalla"><p class="suave sin-margen">' + fechaLarga(hoy) + '</p><h1 class="titulo">' + t("nav.hoy") + "</h1>";
    if (prox) {
      var a = asignatura(prox.asigId) || { nombre: "?" };
      var pct = prox.temaIds.length ? Math.round(prox.temaIds.reduce(function (acc, id) { return acc + progresoTema(prox.asigId, id); }, 0) / prox.temaIds.length) : 0;
      var justo = Plan.vaJusto(prox.id);
      html += '<a class="destacado" href="#/plan">' +
        '<div class="fila entre"><span class="pildora peligro">' + t("hoy.examen_en", { cuando: cuandoTexto(prox.fecha) }) + '</span><span class="tenue">' + fechaCorta(prox.fecha) + "</span></div>" +
        '<div class="destacado-titulo">' + esc(a.nombre) + (prox.temaIds.length ? " · " + prox.temaIds.map(function (id) { var tm = tema(prox.asigId, id); return tm ? esc(tm.nombre) : ""; }).join(", ") : "") + "</div>" +
        barra(pct) +
        '<span class="tenue">' + t(justo ? "hoy.va_justo" : "hoy.llevas", { pct: pct }) + "</span></a>";
    }
    if (s.aviso && s.aviso.fecha === hoy) {
      html += '<div class="aviso">' + ico("reloj", 18) + "<span>" + t("hoy.reajuste", { n: s.aviso.n }) + '</span><button class="btn-icono peq" data-a="cerrar-aviso" aria-label="' + t("comun.cerrar") + '">' + ico("cerrar", 16) + "</button></div>";
    }
    var bloques = Plan.delDia(hoy);
    var hechos = bloques.filter(function (b) { return b.hecho; }).length;
    html += '<div class="fila entre"><h2 class="sub">' + t("hoy.plan") + "</h2>" + (bloques.length ? '<span class="tenue">' + t("hoy.bloques", { h: hechos, n: bloques.length }) + "</span>" : "") + "</div>";
    if (bloques.length) {
      html += '<div class="pila">' + bloques.map(function (b) {
        var a = asignatura(b.asigId) || { nombre: "", color: "#888" };
        return '<div class="tarea' + (b.hecho ? " hecha" : "") + '">' +
          '<span class="marca-color" style="background:' + a.color + '"></span>' +
          '<div class="crece"><div class="fuerte">' + esc(Plan.texto(b)) + '</div><div class="tenue">' + esc(a.nombre) + "</div></div>" +
          (b.hecho
            ? '<span class="ok-texto">' + ico("ok", 18) + "</span>"
            : '<button class="btn peq" data-a="empezar-bloque" data-id="' + b.id + '">' + t("comun.empezar") + "</button>" +
              '<button class="btn-icono peq" data-a="posponer" data-id="' + b.id + '" aria-label="' + t("hoy.posponer") + '" title="' + t("hoy.posponer") + '">' + ico("reloj", 18) + "</button>") +
          "</div>";
      }).join("") + "</div>";
    } else {
      html += '<div class="vacio">' + (s.examenes.length ? t("hoy.libre") : t("hoy.sin_examenes")) +
        '<a class="btn sec" href="#/examen">' + t("plan.nuevo") + "</a></div>";
    }
    var rep = pendientesRepaso().length;
    if (rep) {
      html += '<a class="tarea enlace" href="#/repasar">' + ico("tarjetas") + '<div class="crece"><div class="fuerte">' + t("hoy.tarjetas", { n: rep }) + '</div><div class="tenue">' + t("hoy.tarjetas_sub") + "</div></div>" + ico("volver", 18).replace("M15 18l-6-6 6-6", "M9 18l6-6-6-6") + "</a>";
    }
    if (!s.asignaturas.some(function (a) { return a.temas.length; })) {
      html += '<div class="aviso info">' + t("hoy.consejo") + "</div>";
    }
    return html + "</div>";
  },

  // ---------- Lista de asignaturas
  asignaturas: function () {
    var html = '<div class="pantalla">' + cabecera(t("nav.asignaturas"));
    html += '<div class="pila">' + E().asignaturas.map(function (a) {
      var prox = proximos().filter(function (x) { return x.asigId === a.id; })[0];
      var pct = progresoAsig(a.id);
      return '<a class="tarjeta-asig" href="#/asig/' + a.id + '">' +
        '<div class="fila entre"><span class="fuerte"><span class="punto" style="background:' + a.color + '"></span>' + esc(a.nombre) + "</span>" +
        '<span class="tenue">' + t("asig.temas_n", { n: a.temas.length }) + "</span></div>" +
        barra(pct, a.color) +
        (prox ? '<span class="tenue">' + t(prox.tipo === "examen" ? "asig.prox_examen" : "asig.prox_entrega", { cuando: cuandoTexto(prox.fecha) }) + "</span>" : "") +
        "</a>";
    }).join("") + "</div>";
    html += '<div class="item caja"><input id="nueva-asig" class="entrada" placeholder="' + t("asig.nueva") + '" aria-label="' + t("asig.nueva") + '"><button class="btn peq" data-a="nueva-asig">' + t("comun.anadir") + "</button></div>";
    return html + "</div>";
  },

  // ---------- Una asignatura
  asig: function (id) {
    var a = asignatura(id);
    if (!a) return Vistas.asignaturas();
    var html = '<div class="pantalla">' + cabecera(esc(a.nombre), "#/asignaturas", '<span class="tenue">' + t("asig.dominados", { n: temasDominados(id), t: a.temas.length }) + "</span>");
    var fechas = proximos().filter(function (x) { return x.asigId === id; });
    if (fechas.length) {
      html += '<div class="fechas">' + fechas.slice(0, 4).map(function (x) {
        var temas = x.temaIds.map(function (tid) { var tm = tema(id, tid); return tm ? tm.nombre : ""; }).join(", ");
        return '<div class="fecha-caja' + (x.tipo === "examen" ? " examen" : "") + '"><span class="mini">' + t(x.tipo === "examen" ? "asig.examen" : "asig.entrega") + " · " + esc(fechaCorta(x.fecha)) + "</span><span>" + esc(x.titulo || temas || "") + "</span></div>";
      }).join("") + "</div>";
    }
    html += '<div class="fila entre"><h2 class="sub">' + t("asig.temario") + '</h2><a class="enlace-texto" href="#/examen/' + id + '">' + t("asig.anadir_fecha") + "</a></div>";
    if (a.temas.length) {
      html += '<div class="lista">' + a.temas.map(function (tm) {
        var pct = progresoTema(id, tm.id), estado;
        if (pct >= 80) estado = '<span class="ok-texto">' + t("asig.dominado") + "</span>";
        else if (pct > 0) estado = '<span class="acento-texto">' + t("asig.en_curso", { pct: pct }) + "</span>";
        else estado = '<span class="tenue">' + t("asig.sin_empezar") + "</span>";
        var nC = E().tarjetas.filter(function (c) { return c.temaId === tm.id; }).length;
        var nP = E().preguntas.filter(function (p) { return p.temaId === tm.id; }).length;
        var mats = E().materiales.filter(function (m) { return m.temaId === tm.id; });
        return '<div class="item tema"><div class="fila entre"><span class="fuerte">' + esc(tm.nombre) + "</span>" + estado + "</div>" + barra(pct, pct >= 80 ? "var(--ok)" : "") +
          (mats.length ? '<div class="materiales">' + mats.map(function (m) {
            return '<a class="material" href="#/material/' + m.id + '">' + ico(m.origen === "pdf" ? "pdf" : m.origen === "foto" ? "camara" : m.origen === "drive" ? "drive" : "lapiz", 18) +
              "<span>" + esc(m.titulo) + "</span></a>";
          }).join("") + "</div>" : "") +
          '<div class="acciones">' +
          (nC ? '<a class="btn peq sec" href="#/repasar/' + id + "/" + tm.id + '">' + t("asig.repasar", { n: nC }) + "</a>" : "") +
          (nP ? '<a class="btn peq sec" href="#/test/' + id + "/" + tm.id + '">' + t("asig.test", { n: nP }) + "</a>" : "") +
          '<a class="btn peq sec" href="#/anadir/' + id + "/" + tm.id + '">' + t("asig.material") + "</a>" +
          '<button class="btn-icono peq" data-a="borrar-tema" data-asig="' + id + '" data-id="' + tm.id + '" aria-label="' + t("asig.borrar_tema") + '">' + ico("papelera", 16) + "</button>" +
          "</div></div>";
      }).join("") + "</div>";
    } else {
      html += '<div class="vacio">' + t("asig.sin_temas") + "</div>";
    }
    html += '<div class="item caja"><input id="nuevo-tema" class="entrada" placeholder="' + t("asig.nuevo_tema", { n: a.temas.length + 1 }) + '" aria-label="' + t("asig.nuevo_tema_l") + '"><button class="btn peq" data-a="nuevo-tema" data-id="' + id + '">' + t("comun.anadir") + "</button></div>";
    html += '<button class="enlace-peligro" data-a="borrar-asig" data-id="' + id + '">' + t("asig.borrar") + "</button>";
    html += '<a class="fab" href="#/anadir/' + id + '" aria-label="' + t("anadir.titulo") + '">' + ico("mas", 26) + "</a>";
    return html + "</div>";
  },

  // ---------- Añadir material
  anadir: function (asigId, temaId) {
    if (!E().asignaturas.length) return '<div class="pantalla">' + cabecera(t("anadir.titulo"), "#/hoy") + '<div class="vacio">' + t("anadir.sin_asig") + "</div></div>";
    var a = asignatura(asigId) || E().asignaturas[0];
    if (!temaId || !tema(a.id, temaId)) temaId = a.temas.length ? a.temas[a.temas.length - 1].id : "nuevo";
    var temas = a.temas.map(function (tm) { return '<option value="' + tm.id + '"' + (tm.id === temaId ? " selected" : "") + ">" + esc(tm.nombre) + "</option>"; }).join("");
    var html = '<div class="pantalla">' + cabecera(t("anadir.titulo"), "#/asig/" + a.id);
    html += '<div class="dos">' +
      '<label class="campo"><span>' + t("anadir.asignatura") + '</span><select id="dest-asig" data-a="cambiar-dest">' + opcionesAsig(a.id) + "</select></label>" +
      '<label class="campo"><span>' + t("anadir.tema") + '</span><select id="dest-tema">' + temas + '<option value="nuevo"' + (temaId === "nuevo" ? " selected" : "") + ">" + t("anadir.tema_nuevo") + "</option></select></label>" +
      "</div>";
    html += '<label class="campo" id="campo-tema-nuevo"' + (temaId === "nuevo" ? "" : " hidden") + "><span>" + t("anadir.nombre_tema") + '</span><input id="dest-tema-nombre" class="entrada" placeholder="' + t("asig.nuevo_tema", { n: a.temas.length + 1 }) + '"></label>';
    html += '<div class="rejilla">' +
      '<button class="opcion-grande" data-a="desde-drive">' + ico("drive", 26) + "<span>" + t("anadir.drive") + "</span>" + (Google.disponible() ? "" : '<small class="tenue">' + t("comun.pronto") + "</small>") + "</button>" +
      '<label class="opcion-grande">' + ico("camara", 26) + "<span>" + t("anadir.foto") + '</span><input type="file" accept="image/*" capture="environment" data-a="subir" hidden></label>' +
      '<a class="opcion-grande" href="#/escribir" data-a="ir-escribir">' + ico("lapiz", 26) + "<span>" + t("anadir.escribir") + "</span></a>" +
      '<label class="opcion-grande">' + ico("pdf", 26) + "<span>" + t("anadir.pdf") + '</span><input type="file" accept="application/pdf,image/*,text/plain" multiple data-a="subir" hidden></label>' +
      "</div>";
    html += '<div class="caja pila-peq">' +
      '<div class="fila">' + ico("correo") + '<span class="fuerte">' + t("anadir.buzon") + "</span></div>" +
      '<p class="suave sin-margen">' + t("anadir.buzon_texto") + "</p>" +
      '<div class="codigo">' + t("anadir.buzon_pronto") + "</div></div>";
    html += '<p class="nota">' + (IA.activa() ? t("anadir.con_ia") : t("anadir.sin_ia")) + "</p>";
    return html + "</div>";
  },

  escribir: function () {
    var d = tmp.destino || {};
    var a = asignatura(d.asigId);
    return '<div class="pantalla">' + cabecera(t("esc.titulo"), "#/anadir/" + (d.asigId || "")) +
      '<p class="suave sin-margen">' + (a ? esc(a.nombre) : "") + "</p>" +
      '<label class="campo"><span>' + t("esc.nombre") + '</span><input id="esc-titulo" class="entrada" placeholder="' + t("esc.nombre_ej", { f: fechaCorta(hoyISO()) }) + '"></label>' +
      '<label class="campo"><span>' + t("esc.texto") + '</span><textarea id="esc-texto" class="area" rows="14" placeholder="' + t("esc.texto_ej") + '"></textarea></label>' +
      '<button class="btn" data-a="guardar-escrito">' + t("comun.guardar") + "</button></div>";
  },

  // ---------- Apunte (original / limpio) + modo tutor
  material: function (id) {
    var m = material(id);
    if (!m) return Vistas.asignaturas();
    var a = asignatura(m.asigId), tm = tema(m.asigId, m.temaId);
    var verLimpio = tmp.verOriginal !== id && !!m.limpio;
    var html = '<div class="pantalla apunte-pantalla">' + cabecera(esc(m.titulo), "#/asig/" + m.asigId, "") +
      '<p class="suave sin-margen">' + esc((a ? a.nombre : "") + (tm ? " · " + tm.nombre : "")) + "</p>";
    html += '<div class="seg"><button class="' + (verLimpio ? "" : "on") + '" data-a="ver-original" data-id="' + id + '">' + t("mat.original") + "</button>" +
      '<button class="' + (verLimpio ? "on" : "") + '" data-a="ver-limpio" data-id="' + id + '">' + t("mat.limpio") + "</button></div>";
    if (verLimpio) html += '<article id="apunte" class="apunte">' + Texto.html(m.limpio) + "</article>";
    else html += '<article id="apunte" class="apunte original">' + esc(m.texto).replace(/\n/g, "<br>") + "</article>";
    if (!m.limpio || !verLimpio) html += '<button class="btn sec" data-a="limpiar" data-id="' + id + '">' + t(m.limpio ? "mat.relimpiar" : "mat.pasar_limpio") + "</button>";
    html += '<p class="nota">' + ico("tutor", 16) + " " + t("mat.tutor_ayuda") + "</p>";
    if (tmp.tutor && tmp.tutor.matId === id) {
      html += '<div class="tutor-respuesta" aria-live="polite"><div class="fila entre"><span class="mini">' + t("mat.tutor") + '</span><button class="btn-icono peq" data-a="cerrar-tutor" aria-label="' + t("comun.cerrar") + '">' + ico("cerrar", 16) + "</button></div>" +
        '<p class="cita">"' + esc(tmp.tutor.frag.slice(0, 160)) + (tmp.tutor.frag.length > 160 ? "…" : "") + '"</p>' +
        (tmp.tutor.cargando ? '<p class="tenue">' + t("comun.pensando") + "</p>" : tmp.tutor.error ? '<p class="error">' + esc(tmp.tutor.error) + "</p>" : Texto.html(tmp.tutor.respuesta)) + "</div>";
    }
    html += '<div class="pie-fijo"><a class="btn" href="#/generar/' + id + '">' + ico("tarjetas", 20) + " " + t("mat.crear") + "</a></div>";
    html += '<button class="enlace-peligro" data-a="borrar-material" data-id="' + id + '">' + t("mat.borrar") + "</button>";
    html += '<div id="barra-tutor" class="barra-tutor" hidden><span class="mini">' + t("mat.explicamelo") + "</span>" +
      '<button data-a="tutor" data-modo="facil">' + t("mat.facil") + '</button><button data-a="tutor" data-modo="pasos">' + t("mat.pasos") + '</button><button data-a="tutor" data-modo="ejemplo">' + t("mat.ejemplo") + "</button></div>";
    return html + "</div>";
  },

  // ---------- Tarjetas y test creados (revisar antes de guardar)
  generar: function (matId) {
    var m = material(matId);
    if (!m) return Vistas.asignaturas();
    var g = tmp.gen;
    if (!g || g.matId !== matId) { App.generar(m); g = tmp.gen; }
    var html = '<div class="pantalla">' + cabecera(t("gen.titulo"), "#/material/" + matId);
    if (g.cargando) return html + '<div class="cargando"><div class="rueda"></div><p>' + t(IA.activa() ? "gen.creando_ia" : "gen.creando") + "</p></div></div>";
    if (g.error) html += '<div class="aviso error">' + esc(g.error) + "</div>";
    html += '<h2 class="grande">' + t("gen.listo", { c: g.tarjetas.length, p: g.test.length }) + "</h2>" +
      '<p class="suave">' + t("gen.revisa") + "</p>";
    if (!IA.activa()) html += '<div class="aviso info">' + t("gen.sin_ia") + "</div>";
    html += '<div class="seg"><button class="' + (g.pest === "c" ? "on" : "") + '" data-a="pest" data-v="c">' + t("gen.tarjetas", { n: g.tarjetas.length }) + "</button>" +
      '<button class="' + (g.pest === "p" ? "on" : "") + '" data-a="pest" data-v="p">' + t("gen.test", { n: g.test.length }) + "</button></div>";
    if (g.pest === "c") {
      html += '<div class="pila">' + g.tarjetas.map(function (c, i) {
        return '<div class="caja pila-peq">' +
          '<textarea class="area fuerte" rows="2" data-campo="frente" data-i="' + i + '" aria-label="' + t("gen.pregunta") + '">' + esc(c.frente) + "</textarea>" +
          '<textarea class="area" rows="2" data-campo="dorso" data-i="' + i + '" aria-label="' + t("gen.respuesta") + '">' + esc(c.dorso) + "</textarea>" +
          '<div class="fila entre"><span class="mini tenue">' + t("gen.sale_de", { f: esc(c.fuente || m.titulo) }) + '</span><button class="btn-icono peq" data-a="quitar-gen" data-i="' + i + '" aria-label="' + t("gen.quitar") + '">' + ico("cerrar", 16) + "</button></div></div>";
      }).join("") + "</div>";
      html += '<div class="caja pila-peq"><span class="mini">' + t("gen.anadir_manual") + "</span>" +
        '<input id="man-frente" class="entrada" placeholder="' + t("gen.pregunta") + '"><input id="man-dorso" class="entrada" placeholder="' + t("gen.respuesta") + '">' +
        '<button class="btn peq sec" data-a="anadir-manual">' + t("comun.anadir") + "</button></div>";
    } else {
      html += g.test.length ? '<div class="pila">' + g.test.map(function (p, i) {
        return '<div class="caja pila-peq"><div class="fuerte">' + esc(p.enunciado) + '</div><ol class="opciones-lista">' + p.opciones.map(function (o, j) {
          return "<li" + (j === p.correcta ? ' class="correcta"' : "") + ">" + esc(o) + "</li>";
        }).join("") + '</ol><div class="fila entre"><span class="mini tenue">' + t("gen.sale_de", { f: esc(p.fuente || m.titulo) }) + '</span><button class="btn-icono peq" data-a="quitar-gen" data-i="' + i + '" aria-label="' + t("gen.quitar") + '">' + ico("cerrar", 16) + "</button></div></div>";
      }).join("") + "</div>" : '<div class="vacio">' + t("gen.sin_test") + "</div>";
    }
    html += '<div class="pie-fijo"><button class="btn" data-a="guardar-gen"' + (g.tarjetas.length + g.test.length ? "" : " disabled") + ">" + t("gen.guardar") + "</button></div>";
    return html + "</div>";
  },

  // ---------- Repaso de tarjetas
  repasar: function (asigId, temaId) {
    var r = tmp.rep;
    var clave = (asigId || "") + "/" + (temaId || "");
    if (!r || r.clave !== clave) {
      var cola = pendientesRepaso(asigId, temaId).sort(function (a, b) { return (a.srs ? a.srs.due : 0) - (b.srs ? b.srs.due : 0); }).slice(0, 60);
      r = tmp.rep = { clave: clave, cola: cola.map(function (c) { return c.id; }), i: 0, ver: false, total: cola.length, vuelta: {} };
    }
    var volver = asigId ? "#/asig/" + asigId : "#/hoy";
    if (!r.total) {
      return '<div class="pantalla">' + cabecera(t("nav.repasar"), asigId ? volver : null) +
        '<div class="vacio">' + (E().tarjetas.length ? t("rep.al_dia") : t("rep.sin_tarjetas")) + "</div>" +
        (E().tarjetas.length ? '<button class="btn sec" data-a="repasar-todo" data-asig="' + (asigId || "") + '" data-tema="' + (temaId || "") + '">' + t("rep.repasar_igual") + "</button>" : '<a class="btn sec" href="#/asignaturas">' + t("nav.asignaturas") + "</a>") + "</div>";
    }
    if (r.i >= r.cola.length) {
      return '<div class="pantalla centrado">' + '<div class="medalla">' + ico("ok", 40) + "</div>" +
        '<h1 class="titulo">' + t("rep.terminado") + "</h1>" + '<p class="suave">' + t("rep.terminado_sub", { n: r.total }) + "</p>" +
        '<a class="btn" href="' + volver + '">' + t("comun.volver") + "</a></div>";
    }
    var c = E().tarjetas.find(function (x) { return x.id === r.cola[r.i]; });
    if (!c) { r.i++; return Vistas.repasar(asigId, temaId); }
    var a = asignatura(c.asigId) || { nombre: "" }, tm = tema(c.asigId, c.temaId);
    var pct = Math.min(100, Math.round(r.i / r.cola.length * 100));
    var html = '<div class="pantalla repaso">' +
      '<div class="fila"><a class="btn-icono" href="' + volver + '" aria-label="' + t("rep.salir") + '">' + ico("cerrar") + "</a>" + '<div class="crece">' + barra(pct) + '</div><span class="fuerte">' + (r.i + 1) + " / " + r.cola.length + "</span></div>" +
      '<div class="mini tenue fila">' + ico("wifi", 14) + t("rep.offline") + "</div>" +
      '<div class="ficha"><div class="ficha-cara"><span class="mini tenue">' + esc(a.nombre.toUpperCase() + (tm ? " · " + tm.nombre.toUpperCase() : "")) + '</span><div class="ficha-pregunta">' + esc(c.frente) + "</div></div>";
    if (r.ver) {
      html += '<hr><div class="ficha-cara"><div class="ficha-respuesta">' + esc(c.dorso) + "</div>" + (c.matId && material(c.matId) ? '<a class="mini" href="#/material/' + c.matId + '">' + t("rep.ver_apuntes") + "</a>" : "") + "</div></div>";
      var prev = FSRS.vistaPrevia(c.srs);
      html += '<p class="suave centrado-texto">' + t("rep.que_tal") + '</p><div class="notas">' + prev.map(function (p) {
        return '<button class="nota-btn n' + p.g + '" data-a="nota" data-g="' + p.g + '">' + t("rep.g" + p.g) + "<small>" + p.texto + "</small></button>";
      }).join("") + "</div>";
    } else {
      html += '</div><button class="btn" data-a="mostrar">' + t("rep.mostrar") + "</button>";
    }
    return html + "</div>";
  },

  // ---------- Test (o simulacro si no hay tema)
  test: function (asigId, temaId) {
    var clave = asigId + "/" + (temaId || "");
    var x = tmp.test;
    if (!x || x.clave !== clave) {
      var qs = E().preguntas.filter(function (p) { return p.asigId === asigId && (!temaId || p.temaId === temaId); });
      mezclar(qs);
      x = tmp.test = { clave: clave, ids: qs.slice(0, temaId ? 15 : 20).map(function (p) { return p.id; }), i: 0, elegida: null, aciertos: 0, asigId: asigId, temaId: temaId };
    }
    var a = asignatura(asigId) || { nombre: "" }, tm = temaId ? tema(asigId, temaId) : null;
    var titulo = tm ? t("test.de", { t: esc(tm.nombre) }) : t("test.simulacro", { a: esc(a.nombre) });
    var html = '<div class="pantalla">' + cabecera(titulo, "#/asig/" + asigId);
    if (!x.ids.length) return html + '<div class="vacio">' + t("test.sin_preguntas") + "</div></div>";
    if (x.i >= x.ids.length) {
      var nota = Math.round(x.aciertos / x.ids.length * 100);
      return html + '<div class="centrado"><div class="nota-grande">' + nota + ' %</div><p class="suave">' + t("test.resultado", { a: x.aciertos, n: x.ids.length }) + "</p>" +
        '<button class="btn sec" data-a="repetir-test">' + t("test.repetir") + '</button><a class="btn" href="#/asig/' + asigId + '">' + t("comun.volver") + "</a></div></div>";
    }
    var p = E().preguntas.find(function (q) { return q.id === x.ids[x.i]; });
    if (!p) { x.i++; return Vistas.test(asigId, temaId); }
    html += barra(Math.round(x.i / x.ids.length * 100)) + '<p class="mini tenue">' + t("test.pregunta_n", { i: x.i + 1, n: x.ids.length }) + "</p>" +
      '<h2 class="grande">' + esc(p.enunciado) + '</h2><div class="pila">' + p.opciones.map(function (o, j) {
        var cls = "";
        if (x.elegida != null) cls = j === p.correcta ? " correcta" : j === x.elegida ? " fallo" : " apagada";
        return '<button class="opcion-test' + cls + '" data-a="elegir" data-j="' + j + '"' + (x.elegida != null ? " disabled" : "") + ">" + esc(o) + "</button>";
      }).join("") + "</div>";
    if (x.elegida != null) {
      html += '<div class="aviso ' + (x.elegida === p.correcta ? "ok" : "error") + '">' + (x.elegida === p.correcta ? t("test.bien") : t("test.mal")) + (p.explicacion ? " " + esc(p.explicacion) : "") + "</div>" +
        '<button class="btn" data-a="siguiente-pregunta">' + t("comun.siguiente") + "</button>";
    }
    return html + "</div>";
  },

  // ---------- Analizador sintáctico
  sintaxis: function (id) {
    var s = E(), x = tmp.sx || {}, guardado = id ? s.sintaxis.find(function (a) { return a.id === id; }) : null;
    var html = '<div class="pantalla">' + cabecera(t("sx.titulo"), guardado ? "#/sintaxis" : null);
    if (!guardado) {
      html += '<p class="suave sin-margen">' + t("sx.intro") + "</p>";
      if (!IA.activa()) html += '<div class="aviso"><span>' + t("sx.sin_ia") + '</span><a class="btn peq sec" href="#/ajustes">' + t("nav.ajustes") + "</a></div>";
      html += '<label class="campo"><span>' + t("sx.oracion") + '</span><textarea id="sx-oracion" class="area" rows="3" placeholder="' + t("sx.ejemplo") + '">' + esc(x.oracion || "") + "</textarea></label>" +
        '<button class="btn" data-a="sx-analizar"' + (x.cargando ? " disabled" : "") + ">" + (x.cargando ? t("sx.analizando") : t("sx.analizar")) + "</button>";
      if (x.error) html += '<div class="aviso error"><span>' + esc(x.error) + "</span></div>";
      if (x.cargando) html += '<p class="nota">' + t("sx.espera") + "</p>";
      if (s.sintaxis.length) {
        html += '<section class="seccion"><h2 class="sub">' + t("sx.anteriores") + '</h2><div class="lista">' + s.sintaxis.slice(0, 30).map(function (a) {
          return '<a class="item sx-hist" href="#/sintaxis/' + a.id + '"><span class="crece">' + esc(a.oracion) + '</span><span class="tenue">' + esc(fechaCorta(a.fecha)) + "</span></a>";
        }).join("") + "</div></section>";
      }
      return html + "</div>";
    }
    var r = guardado.r;
    html += '<h2 class="grande sx-frase">' + esc(guardado.oracion) + "</h2>" +
      '<div class="fila"><span class="pildora">' + esc(r.tipo) + "</span></div>" +
      (r.eob ? '<p class="sin-margen"><span class="fuerte">EOB:</span> ' + esc(r.eob) + "</p>" : "") +
      '<div class="caja sx-lienzo">' + Sintaxis.dibujar(r) + "</div>" +
      '<p class="nota">' + t("sx.toca") + "</p>" +
      '<div class="aviso info"><span>' + esc(r.resumen) + "</span></div>";
    html += '<section class="seccion"><h2 class="sub">' + t("sx.paso") + '</h2><div class="pila">' + Sintaxis.explicaciones(r).map(function (n) {
      return '<div class="caja pila-peq sx-exp' + (tmp.sxVer === n.id ? " on" : "") + '" id="sx-' + esc(n.id) + '" style="margin-left:' + Math.min(n.nivel, 4) * 10 + 'px">' +
        '<div class="fila"><span class="sx-eti">' + esc(n.d.cat) + (n.d.fun ? " (" + esc(n.d.fun) + ")" : "") + '</span><span class="tenue">' + esc(n.trozo) + "</span></div>" +
        (n.d.nombre ? '<div class="fuerte">' + esc(n.d.nombre) + "</div>" : "") +
        '<p class="sin-margen">' + esc(n.d.explicacion) + "</p>" +
        (n.d.truco ? '<p class="nota sx-truco"><span><span class="fuerte">' + t("sx.truco") + "</span> " + esc(n.d.truco) + "</span></p>" : "") + "</div>";
    }).join("") + "</div></section>";
    html += '<details class="caja"><summary class="fuerte">' + t("sx.palabras") + '</summary><div class="lista sx-palabras">' + r.palabras.map(function (p, i) {
      return '<div class="item" id="sx-p' + i + '"><span class="sx-eti">' + esc(p.cat) + '</span><span class="fuerte">' + esc(p.texto) + '</span><span class="tenue crece">' + esc(p.explicacion) + "</span></div>";
    }).join("") + "</div></details>";
    html += '<section class="seccion"><h2 class="sub">' + t("sx.no_cuadra") + '</h2><p class="nota">' + t("sx.no_cuadra_d") + "</p>" +
      '<textarea id="sx-comentario" class="area" rows="3" placeholder="' + t("sx.comentario_ej") + '"></textarea>' +
      '<button class="btn sec" data-a="sx-rehacer" data-id="' + guardado.id + '"' + (x.cargando ? " disabled" : "") + ">" + (x.cargando ? t("sx.analizando") : t("sx.rehacer")) + "</button>" +
      (x.error ? '<div class="aviso error"><span>' + esc(x.error) + "</span></div>" : "") + "</section>";
    html += '<p class="nota">' + t("sx.aviso_ia") + "</p>" +
      '<div class="fila"><a class="btn sec peq" href="#/sintaxis">' + t("sx.otra") + '</a><button class="btn sec peq" data-a="sx-borrar" data-id="' + guardado.id + '">' + ico("papelera", 18) + " " + t("sx.borrar") + "</button></div>";
    return html + "</div>";
  },

  // ---------- Plan (exámenes y entregas)
  plan: function () {
    var html = '<div class="pantalla">' + cabecera(t("nav.plan"), null, '<a class="btn peq" href="#/examen">' + ico("mas", 18) + " " + t("plan.nuevo_corto") + "</a>");
    var lista = proximos();
    if (!lista.length) return html + '<div class="vacio">' + t("plan.vacio") + '<a class="btn" href="#/examen">' + t("plan.nuevo") + "</a></div></div>";
    lista.forEach(function (x) {
      var a = asignatura(x.asigId) || { nombre: "?", color: "#888" };
      var bloques = E().bloques.filter(function (b) { return b.examenId === x.id; }).sort(function (p, q) { return p.fecha < q.fecha ? -1 : 1; });
      html += '<section class="caja pila-peq"><div class="fila entre"><span class="fuerte"><span class="punto" style="background:' + a.color + '"></span>' + esc(a.nombre) + "</span>" +
        '<span class="pildora' + (x.tipo === "examen" ? " peligro" : "") + '">' + t(x.tipo === "examen" ? "asig.examen" : "asig.entrega") + " · " + esc(fechaCorta(x.fecha)) + "</span></div>" +
        '<span class="tenue">' + esc(x.titulo || x.temaIds.map(function (id) { var tm = tema(x.asigId, id); return tm ? tm.nombre : ""; }).join(", ")) + " · " + cuandoTexto(x.fecha) + "</span>";
      if (bloques.length) {
        var dias = {};
        bloques.forEach(function (b) { (dias[b.fecha] = dias[b.fecha] || []).push(b); });
        html += '<div class="dias">' + Object.keys(dias).map(function (f) {
          return '<div class="dia"><span class="dia-fecha' + (f === hoyISO() ? " hoy" : "") + '">' + esc(fechaCorta(f)) + "</span><div class=\"crece\">" + dias[f].map(function (b) {
            return '<label class="check-linea' + (b.hecho ? " hecha" : "") + '"><input type="checkbox" data-a="marcar-bloque" data-id="' + b.id + '"' + (b.hecho ? " checked" : "") + "> " + esc(Plan.texto(b)) + "</label>";
          }).join("") + "</div></div>";
        }).join("") + "</div>";
        if (Plan.vaJusto(x.id)) html += '<div class="aviso">' + t("plan.justo") + "</div>";
      }
      html += '<button class="enlace-peligro izq" data-a="borrar-examen" data-id="' + x.id + '">' + t("plan.borrar") + "</button></section>";
    });
    html += '<p class="nota">' + ico("reloj", 16) + " " + t("plan.reajuste") + "</p>";
    return html + "</div>";
  },

  // ---------- Nuevo examen o entrega
  examen: function (asigId) {
    if (!E().asignaturas.length) return '<div class="pantalla">' + cabecera(t("plan.nuevo"), "#/plan") + '<div class="vacio">' + t("anadir.sin_asig") + "</div></div>";
    var f = tmp.form && tmp.form.tipo ? tmp.form : (tmp.form = { tipo: "examen", asigId: asigId || E().asignaturas[0].id, temas: [], fecha: sumarDias(hoyISO(), 7) });
    if (asigId && f.asigId !== asigId && !f.tocado) f.asigId = asigId;
    var a = asignatura(f.asigId) || E().asignaturas[0];
    var html = '<div class="pantalla">' + cabecera(t("plan.nuevo"), "#/plan");
    html += '<div class="seg"><button class="' + (f.tipo === "examen" ? "on" : "") + '" data-a="form-tipo" data-v="examen">' + t("asig.examen") + "</button>" +
      '<button class="' + (f.tipo === "entrega" ? "on" : "") + '" data-a="form-tipo" data-v="entrega">' + t("asig.entrega") + "</button></div>";
    html += '<div class="lista">' +
      '<label class="item campo-linea"><span>' + t("anadir.asignatura") + '</span><select id="f-asig" data-a="form-asig">' + opcionesAsig(a.id) + "</select></label>" +
      '<label class="item campo-linea"><span>' + t("plan.fecha") + '</span><input type="date" id="f-fecha" min="' + sumarDias(hoyISO(), 1) + '" value="' + f.fecha + '"></label>';
    if (f.tipo === "entrega") {
      html += '<label class="item campo-linea"><span>' + t("plan.que_entregas") + '</span><input id="f-titulo" class="entrada" placeholder="' + t("plan.que_entregas_ej") + '"></label>';
    } else {
      html += '<div class="item pila-peq"><span class="tenue">' + t("plan.temas") + '</span><div class="chips">' +
        (a.temas.length ? a.temas.map(function (tm) {
          return '<button class="chip' + (f.temas.indexOf(tm.id) >= 0 ? " on" : "") + '" data-a="form-tema" data-id="' + tm.id + '">' + esc(tm.nombre) + "</button>";
        }).join("") : '<span class="tenue">' + t("plan.sin_temas") + "</span>") + "</div></div>" +
        '<div class="item campo-linea"><span>' + t("plan.tiempo") + '</span><span class="fuerte">' + t("plan.tiempo_v", { m: E().ajustes.minutosDia, b: Plan.capacidad() }) + "</span></div>";
    }
    html += "</div>";
    if (f.tipo === "examen" && f.temas.length) {
      var prueba = { id: "_", tipo: "examen", asigId: a.id, fecha: f.fecha, temaIds: f.temas };
      var vista = f.fecha > hoyISO() ? Plan.repartir(prueba, Plan.tareas(prueba), hoyISO()) : [];
      var dias = {};
      vista.forEach(function (b) { (dias[b.fecha] = dias[b.fecha] || []).push(b); });
      html += '<div class="fila entre"><h2 class="sub">' + t("plan.tu_plan") + '</h2><span class="tenue">' + t("plan.auto") + "</span></div>" +
        '<div class="lista">' + Object.keys(dias).map(function (d) {
          return '<div class="item dia"><span class="dia-fecha">' + esc(fechaCorta(d)) + "</span><span>" + dias[d].map(function (b) { return esc(Plan.texto(b)); }).join(" · ") + "</span></div>";
        }).join("") + "</div>" +
        '<p class="nota">' + ico("reloj", 16) + " " + t("plan.reajuste") + "</p>";
    }
    html += '<button class="btn" data-a="guardar-examen">' + t(f.tipo === "examen" ? "plan.guardar" : "comun.guardar") + "</button>";
    return html + "</div>";
  },

  // ---------- Modo foco (Pomodoro)
  foco: function (bloqueId) {
    var b = bloque(bloqueId);
    var f = tmp.foco;
    if (!f || f.id !== bloqueId) {
      f = tmp.foco = { id: bloqueId, total: E().ajustes.pomodoro * 60, fin: Date.now() + E().ajustes.pomodoro * 60000, pausa: null };
    }
    var a = b ? asignatura(b.asigId) : null;
    var resto = Foco.resto();
    var hoyB = Plan.delDia(hoyISO()), idx = b ? hoyB.indexOf(b) : -1;
    var html = '<div class="pantalla foco">' +
      '<span class="mini">' + (idx >= 0 ? t("foco.bloque", { i: idx + 1, n: hoyB.length }) + " · " : "") + esc(a ? a.nombre.toUpperCase() : "") + "</span>" +
      '<h1 class="foco-tarea">' + esc(b ? Plan.texto(b) : t("foco.libre")) + "</h1>" +
      '<div class="reloj-circulo"><svg viewBox="0 0 260 260" aria-hidden="true"><circle cx="130" cy="130" r="120" class="pista"/><circle id="arco" cx="130" cy="130" r="120" class="arco" stroke-dasharray="754" stroke-dashoffset="' + Math.round(754 * (1 - resto / f.total)) + '"/></svg>' +
      '<div class="reloj-texto"><span id="reloj" role="timer">' + Foco.formato(resto) + '</span><small>' + t("foco.de", { m: Math.round(f.total / 60) }) + "</small></div></div>";
    if (b) html += '<a class="enlace-claro" href="' + App.destinoBloque(b) + '">' + t("foco.abrir") + "</a>";
    if (a) {
      var dom = temasDominados(a.id);
      html += '<div class="progreso-foco"><div class="fila entre"><span>' + t("foco.dominados", { a: esc(a.nombre) }) + '</span><span class="fuerte">' + dom + " / " + a.temas.length + "</span></div>" +
        '<div class="segmentos">' + a.temas.map(function (tm) { var p = progresoTema(a.id, tm.id); return '<span class="' + (p >= 80 ? "ok" : p > 0 ? "medio" : "") + '"></span>'; }).join("") + "</div></div>";
    }
    html += '<div class="dos"><button class="btn sec-oscuro" data-a="pausa">' + t(f.pausa ? "foco.seguir" : "foco.pausa") + '</button><button class="btn claro" data-a="terminar-bloque">' + t("foco.terminar") + "</button></div>" +
      '<p class="mini">' + t("foco.silencio") + "</p>";
    return html + "</div>";
  },

  // ---------- Ajustes: tema, idioma, plan de pago, cuenta, IA, datos
  ajustes: function () {
    var s = E(), aj = s.ajustes;
    var html = '<div class="pantalla">' + cabecera(t("nav.ajustes"));
    function grupoOpciones(nombre, valor, opciones) {
      return '<div class="seg multi" role="radiogroup">' + opciones.map(function (o) {
        return '<button role="radio" aria-checked="' + (o[0] === valor) + '" class="' + (o[0] === valor ? "on" : "") + '" data-a="ajuste" data-k="' + nombre + '" data-v="' + o[0] + '">' + o[1] + "</button>";
      }).join("") + "</div>";
    }
    // Apariencia e idioma
    html += '<section class="seccion"><h2 class="sub">' + t("aj.apariencia") + "</h2>" +
      grupoOpciones("tema", aj.tema, [["auto", t("aj.tema_auto")], ["claro", t("aj.tema_claro")], ["oscuro", t("aj.tema_oscuro")], ["sepia", t("aj.tema_sepia")]]) +
      '<h2 class="sub">' + t("aj.idioma") + "</h2>" +
      grupoOpciones("idioma", aj.idioma, [["es", "Español"], ["ca", "Català"], ["en", "English"]]) + "</section>";
    // Plan de pago
    var planes = [
      { id: "gratis", precio: "0 €", desc: t("aj.plan_gratis_d") },
      { id: "estudiante", precio: t("aj.plan_est_precio"), desc: t("aj.plan_est_d") },
      { id: "pase", precio: t("aj.plan_pase_precio"), desc: t("aj.plan_pase_d") }
    ];
    IA._mesActual();
    html += '<section class="seccion"><h2 class="sub">' + t("aj.plan") + '</h2><div class="pila">' + planes.map(function (p) {
      var actual = aj.plan === p.id;
      return '<div class="plan-caja' + (actual ? " actual" : "") + '"><div class="fila entre"><span class="fuerte">' + t("aj.plan_" + p.id) + '</span><span class="precio">' + p.precio + "</span></div>" +
        '<p class="suave sin-margen">' + p.desc + "</p>" +
        (actual ? '<span class="pildora ok">' + t("aj.plan_actual") + "</span>" : '<button class="btn peq sec" data-a="elegir-plan" data-v="' + p.id + '">' + t("aj.plan_elegir") + "</button>") + "</div>";
    }).join("") + "</div>" +
      '<div class="caja pila-peq"><div class="fila entre"><span>' + t("aj.uso_ia") + '</span><span class="fuerte">' + t("aj.uso_ia_v", { n: s.iaUso.paginas, max: CONFIG.LIMITE_GRATIS_PAGINAS }) + "</span></div>" +
      barra(Math.min(100, Math.round(s.iaUso.paginas / CONFIG.LIMITE_GRATIS_PAGINAS * 100))) + '<p class="nota sin-margen">' + t("aj.beta") + "</p></div></section>";
    // Estudio
    html += '<section class="seccion"><h2 class="sub">' + t("aj.estudio") + "</h2>" +
      '<div class="lista"><label class="item campo-linea"><span>' + t("aj.minutos") + '</span><select data-a="ajuste-sel" data-k="minutosDia">' +
      [25, 50, 75, 100, 125, 150, 200].map(function (m) { return '<option value="' + m + '"' + (aj.minutosDia === m ? " selected" : "") + ">" + t("aj.min_v", { m: m, b: Math.floor(m / 25) }) + "</option>"; }).join("") + "</select></label>" +
      '<label class="item campo-linea"><span>' + t("aj.pomodoro") + '</span><select data-a="ajuste-sel" data-k="pomodoro">' +
      [15, 25, 30, 45, 50].map(function (m) { return '<option value="' + m + '"' + (aj.pomodoro === m ? " selected" : "") + ">" + m + " min</option>"; }).join("") + "</select></label>" +
      '<div class="item campo-linea"><span>' + t("aj.avisos") + "</span>" + (aj.avisos ? '<button class="btn peq sec" data-a="avisos-off">' + t("aj.desactivar") + "</button>" : '<button class="btn peq" data-a="avisos-on">' + t("aj.activar") + "</button>") + "</div>" +
      "</div></section>";
    // Cuenta de Google
    var u = Google.usuario || Google.recordado();
    html += '<section class="seccion"><h2 class="sub">' + t("aj.cuenta") + '</h2><div class="caja pila-peq">';
    if (!Google.disponible()) html += '<p class="suave sin-margen">' + t("aj.google_pronto") + "</p>";
    else if (u) {
      html += '<div class="fila entre"><span>' + esc(u.email || u.nombre) + '</span><span class="pildora' + (Google.conectado() ? " ok" : "") + '">' + t(Google.conectado() ? "aj.sync_" + (Google.estadoSync || "ok") : "aj.desconectada") + "</span></div>" +
        '<div class="fila">' + (Google.conectado() ? '<button class="btn peq sec" data-a="sync-ahora">' + t("aj.sync_ahora") + "</button>" : '<button class="btn peq" data-a="google-entrar">' + t("aj.reconectar") + "</button>") +
        '<button class="btn peq sec" data-a="google-salir">' + t("aj.salir") + "</button></div>";
    } else html += '<p class="suave sin-margen">' + t("aj.google_texto") + '</p><button class="btn peq" data-a="google-entrar">' + t("ob.google") + "</button>";
    html += "</div></section>";
    // Inteligencia artificial
    var ia = aj.ia;
    html += '<section class="seccion"><h2 class="sub">' + t("aj.ia") + "</h2>" +
      grupoOpciones("ia-modo", ia.modo, [["local", t("aj.ia_local")], ["servidor", t("aj.ia_servidor")], ["clave", t("aj.ia_clave")]]) +
      '<div class="caja pila-peq"><p class="suave sin-margen">' + t("aj.ia_" + ia.modo + "_d") + "</p>";
    if (ia.modo === "clave") html += '<input type="password" id="ia-clave" class="entrada" autocomplete="off" placeholder="sk-ant-…" value="' + esc(ia.clave) + '"><button class="btn peq" data-a="guardar-clave">' + t("comun.guardar") + "</button>";
    if (ia.modo === "servidor" && !CONFIG.IA_SERVIDOR) html += '<input id="ia-servidor" class="entrada" placeholder="https://…" value="' + esc(ia.servidor) + '"><button class="btn peq" data-a="guardar-servidor">' + t("comun.guardar") + "</button>";
    html += '<span class="pildora' + (IA.activa() ? " ok" : "") + '">' + t(IA.activa() ? "aj.ia_activa" : "aj.ia_inactiva") + "</span></div></section>";
    // Datos
    html += '<section class="seccion"><h2 class="sub">' + t("aj.datos") + '</h2><div class="pila-peq">' +
      '<p class="suave sin-margen">' + t("aj.datos_d", { a: s.asignaturas.length, c: s.tarjetas.length }) + "</p>" +
      '<div class="fila"><button class="btn peq sec" data-a="exportar">' + t("aj.exportar") + '</button><label class="btn peq sec">' + t("aj.importar") + '<input type="file" accept="application/json" data-a="importar" hidden></label></div>' +
      '<button class="enlace-peligro izq" data-a="borrar-todo">' + t("aj.borrar_todo") + "</button></div></section>";
    html += '<p class="nota centrado-texto">' + t("app.nombre") + " · " + t("aj.version") + " __VERSION__</p>";
    return html + "</div>";
  }
};

// ======================================================================= POMODORO
var Foco = {
  resto: function () {
    var f = tmp.foco;
    if (!f) return 0;
    var ref = f.pausa || Date.now();
    return Math.max(0, Math.round((f.fin - ref) / 1000));
  },
  formato: function (s) { return pad(Math.floor(s / 60)) + ":" + pad(s % 60); },
  tic: function () {
    var f = tmp.foco, el = document.getElementById("reloj");
    if (!f || !el) return;
    var r = this.resto();
    el.textContent = this.formato(r);
    var arco = document.getElementById("arco");
    if (arco) arco.setAttribute("stroke-dashoffset", Math.round(754 * (1 - r / f.total)));
    document.title = this.formato(r) + " · " + t("app.nombre");
    if (r === 0 && !f.avisado) {
      f.avisado = true;
      this.pitido();
      App.notificar(t("foco.fin_titulo"), t("foco.fin_texto"));
      Acciones["terminar-bloque"]();
    }
  },
  pitido: function () {
    try {
      var ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.25, 0.5].forEach(function (d) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.2, ctx.currentTime + d);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + d + 0.2);
        o.start(ctx.currentTime + d); o.stop(ctx.currentTime + d + 0.2);
      });
    } catch (e) {}
  }
};

// ======================================================================= ACCIONES
function valor(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }

var Acciones = {
  // Analizador sintáctico
  "sx-analizar": function () {
    var o = valor("sx-oracion").replace(/\s+/g, " ");
    tmp.sx = { oracion: o };
    if (!o) { App.mensaje(t("sx.vacia")); return; }
    if (!IA.activa()) { tmp.sx.error = t("sx.sin_ia"); App.render(true); return; }
    tmp.sx.cargando = true; App.render(true);
    Sintaxis.analizar(o).then(function (r) {
      var a = { id: uid(), oracion: o, fecha: hoyISO(), r: r };
      E().sintaxis.unshift(a); E().sintaxis = E().sintaxis.slice(0, 60); Datos.guardar();
      tmp.sx = null; tmp.sxVer = null;
      App.ir("#/sintaxis/" + a.id);
    }).catch(function (e) { tmp.sx = { oracion: o, error: e.message }; if (App.ruta()[0] === "sintaxis") App.render(true); });
  },
  "sx-rehacer": function (el) {
    var a = E().sintaxis.find(function (x) { return x.id === el.dataset.id; }), c = valor("sx-comentario");
    if (!a) return;
    if (!c) { App.mensaje(t("sx.comentario_vacio")); return; }
    tmp.sx = { cargando: true }; App.render(true);
    Sintaxis.analizar(a.oracion, a.r, c).then(function (r) { a.r = r; Datos.guardar(); tmp.sx = null; App.render(); })
      .catch(function (e) { tmp.sx = { error: e.message }; App.render(true); });
  },
  "sx-ver": function (el) {
    tmp.sxVer = el.dataset.n;
    document.querySelectorAll(".sx-exp.on").forEach(function (c) { c.classList.remove("on"); });
    var c = document.getElementById("sx-" + el.dataset.n);
    if (c) { c.classList.add("on"); c.scrollIntoView({ behavior: "smooth", block: "center" }); }
  },
  "sx-pal": function (el) {
    var d = document.querySelector(".sx-palabras"), it = document.getElementById("sx-p" + el.dataset.i);
    if (!d || !it) return;
    d.parentElement.open = true;
    document.querySelectorAll(".sx-palabras .on").forEach(function (c) { c.classList.remove("on"); });
    it.classList.add("on"); it.scrollIntoView({ behavior: "smooth", block: "center" });
  },
  "sx-borrar": function (el) {
    if (!confirm(t("sx.borrar_seguro"))) return;
    E().sintaxis = E().sintaxis.filter(function (x) { return x.id !== el.dataset.id; });
    Datos.guardar(); App.ir("#/sintaxis");
  },
  // Primer minuto
  "ob-google": function () {
    Google.entrar().then(function () {
      if (E().perfil) { App.ir("#/hoy"); return; }
      Acciones["ob-sin"](); tmp.ob.google = true; App.render();
    }).catch(function (e) { App.mensaje(t("g.error") + " " + e.message); });
  },
  "ob-sin": function () {
    tmp.ob = { paso: 2, nivel: "bach", modalidad: "ciencias", asigs: [], google: Google.conectado() };
    Acciones._obLista();
    App.render();
  },
  _obLista: function () {
    var ob = tmp.ob, extra = ob.asigs.filter(function (a) { return a.propia; });
    if (ob.nivel === "uni") { ob.asigs = extra; return; }
    var mod = ASIGNATURAS[ob.modalidad];
    var lista = ASIGNATURAS.comunes.map(function (n) { return { nombre: n, on: true }; })
      .concat(mod.map(function (n, i) { return { nombre: n, on: i < 3 }; }))
      .concat(ASIGNATURAS.extra.map(function (n) { return { nombre: n, on: E().ajustes.idioma === "ca" }; }));
    var vistos = {};
    ob.asigs = lista.filter(function (a) { if (vistos[a.nombre]) return false; vistos[a.nombre] = 1; return true; }).concat(extra);
  },
  "ob-nivel": function (el) { tmp.ob.nivel = el.dataset.v; Acciones._obLista(); App.render(); },
  "ob-mod": function (el) { tmp.ob.modalidad = el.dataset.v; Acciones._obLista(); App.render(); },
  "ob-check": function (el) { tmp.ob.asigs[+el.dataset.i].on = el.checked; },
  "ob-anadir": function () {
    var n = valor("ob-nueva");
    if (n) { tmp.ob.asigs.push({ nombre: n, on: true, propia: true }); App.render(); document.getElementById("ob-nueva").focus(); }
  },
  "ob-fin": function () {
    var ob = tmp.ob, elegidas = ob.asigs.filter(function (a) { return a.on; });
    if (!elegidas.length) { App.mensaje(t("ob.elige_una")); return; }
    var s = E();
    s.perfil = { nivel: ob.nivel, modalidad: ob.nivel === "bach" ? ob.modalidad : null };
    elegidas.forEach(function (a, i) {
      if (!s.asignaturas.some(function (x) { return x.nombre === a.nombre; }))
        s.asignaturas.push({ id: uid(), nombre: a.nombre, color: COLORES[i % COLORES.length], temas: [] });
    });
    Datos.guardar();
    tmp.ob = null;
    App.ir("#/hoy");
  },

  // Hoy y plan
  "cerrar-aviso": function () { E().aviso = null; Datos.guardar(); App.render(); },
  "empezar-bloque": function (el) {
    // si ya había un temporizador de este bloque en marcha, se continúa
    if (!tmp.foco || tmp.foco.id !== el.dataset.id) tmp.foco = null;
    App.ir("#/foco/" + el.dataset.id);
  },
  "posponer": function (el) {
    var b = bloque(el.dataset.id);
    if (b && Plan.posponer(b)) { Datos.guardar(); App.mensaje(t("hoy.pospuesto")); }
    else App.mensaje(t("hoy.no_posponer"));
    App.render();
  },
  "marcar-bloque": function (el) { var b = bloque(el.dataset.id); if (b) { b.hecho = el.checked; Datos.guardar(); App.render(); } },
  "borrar-examen": function (el) {
    if (!confirm(t("plan.borrar_seguro"))) return;
    var s = E(), id = el.dataset.id;
    s.examenes = s.examenes.filter(function (x) { return x.id !== id; });
    s.bloques = s.bloques.filter(function (b) { return b.examenId !== id; });
    Datos.guardar(); App.render();
  },
  "form-tipo": function (el) { Acciones._leerForm(); tmp.form.tipo = el.dataset.v; App.render(); },
  "form-asig": function (el) { Acciones._leerForm(); tmp.form.asigId = el.value; tmp.form.temas = []; tmp.form.tocado = true; App.render(); },
  "form-tema": function (el) {
    Acciones._leerForm();
    var l = tmp.form.temas, i = l.indexOf(el.dataset.id);
    if (i >= 0) l.splice(i, 1); else l.push(el.dataset.id);
    App.render();
  },
  _leerForm: function () {
    var f = tmp.form; if (!f) return;
    var fe = document.getElementById("f-fecha"); if (fe && fe.value) f.fecha = fe.value;
    var ti = document.getElementById("f-titulo"); if (ti) f.titulo = ti.value.trim();
  },
  "guardar-examen": function () {
    Acciones._leerForm();
    var f = tmp.form;
    f.asigId = valor("f-asig") || f.asigId;
    if (!f.fecha || f.fecha <= hoyISO()) { App.mensaje(t("plan.fecha_futura")); return; }
    if (f.tipo === "examen" && !f.temas.length) { App.mensaje(t("plan.elige_temas")); return; }
    var ex = { id: uid(), tipo: f.tipo, asigId: f.asigId, titulo: f.tipo === "entrega" ? (f.titulo || t("asig.entrega")) : "", fecha: f.fecha, temaIds: f.tipo === "examen" ? f.temas.slice() : [] };
    E().examenes.push(ex);
    Plan.crear(ex);
    Datos.guardar();
    tmp.form = null;
    App.pedirAvisos();
    App.ir("#/plan");
  },

  // Asignaturas y temas
  "nueva-asig": function () {
    var n = valor("nueva-asig"); if (!n) return;
    var s = E();
    s.asignaturas.push({ id: uid(), nombre: n, color: COLORES[s.asignaturas.length % COLORES.length], temas: [] });
    Datos.guardar(); App.render();
  },
  "borrar-asig": function (el) {
    if (!confirm(t("asig.borrar_seguro"))) return;
    var s = E(), id = el.dataset.id, fuera = function (x) { return x.asigId !== id; };
    s.asignaturas = s.asignaturas.filter(function (a) { return a.id !== id; });
    s.materiales = s.materiales.filter(fuera); s.tarjetas = s.tarjetas.filter(fuera); s.preguntas = s.preguntas.filter(fuera);
    s.examenes = s.examenes.filter(fuera); s.bloques = s.bloques.filter(fuera);
    Datos.guardar(); App.ir("#/asignaturas");
  },
  "nuevo-tema": function (el) {
    var a = asignatura(el.dataset.id); if (!a) return;
    var n = valor("nuevo-tema") || t("asig.nuevo_tema", { n: a.temas.length + 1 });
    a.temas.push({ id: uid(), nombre: n, test: null });
    Datos.guardar(); App.render();
  },
  "borrar-tema": function (el) {
    if (!confirm(t("asig.borrar_tema_seguro"))) return;
    var s = E(), a = asignatura(el.dataset.asig), id = el.dataset.id, fuera = function (x) { return x.temaId !== id; };
    a.temas = a.temas.filter(function (tm) { return tm.id !== id; });
    s.materiales = s.materiales.filter(fuera); s.tarjetas = s.tarjetas.filter(fuera); s.preguntas = s.preguntas.filter(fuera);
    s.bloques = s.bloques.filter(fuera);
    s.examenes.forEach(function (x) { x.temaIds = x.temaIds.filter(function (tid) { return tid !== id; }); });
    Datos.guardar(); App.render();
  },

  // Añadir material
  "cambiar-dest": function (el) { App.ir("#/anadir/" + el.value); },
  _destino: function () {
    var asigId = valor("dest-asig"), temaId = valor("dest-tema"), a = asignatura(asigId);
    if (temaId === "nuevo") {
      var tm = { id: uid(), nombre: valor("dest-tema-nombre") || t("asig.nuevo_tema", { n: a.temas.length + 1 }), test: null };
      a.temas.push(tm); temaId = tm.id;
    }
    return { asigId: asigId, temaId: temaId };
  },
  "ir-escribir": function (el, ev) {
    ev.preventDefault();
    tmp.destino = Acciones._destino(); Datos.guardar();
    App.ir("#/escribir");
  },
  "guardar-escrito": function () {
    var texto = valor("esc-texto"), d = tmp.destino;
    if (!texto) { App.mensaje(t("esc.vacio")); return; }
    if (!d || !asignatura(d.asigId)) { App.ir("#/anadir"); return; }
    var m = App.nuevoMaterial(d, valor("esc-titulo") || t("esc.nombre_ej", { f: fechaCorta(hoyISO()) }), "escrito", texto);
    App.ir("#/material/" + m.id);
  },
  "subir": function (el) {
    var archivos = Array.prototype.slice.call(el.files || []);
    if (!archivos.length) return;
    var d = Acciones._destino(); Datos.guardar();
    App.procesarArchivos(archivos, d, el.accept.indexOf("pdf") >= 0 ? "pdf" : "foto");
  },
  "desde-drive": function () {
    if (!Google.disponible()) { App.mensaje(t("g.no_config")); return; }
    var d = Acciones._destino(); Datos.guardar();
    Google.elegirArchivos().then(function (archivos) {
      if (archivos.length) App.procesarArchivos(archivos, d, "drive");
    }).catch(function (e) { App.mensaje(t("g.error") + " " + e.message); });
  },

  // Apunte
  "ver-original": function (el) { tmp.verOriginal = el.dataset.id; App.render(); },
  "ver-limpio": function (el) { tmp.verOriginal = null; var m = material(el.dataset.id); if (!m.limpio) Acciones.limpiar(el); else App.render(); },
  "limpiar": function (el) {
    var m = material(el.dataset.id);
    if (!IA.activa()) { m.limpio = Texto.limpiar(m.texto); tmp.verOriginal = null; Datos.guardar(); App.render(); return; }
    App.cargando(t("mat.limpiando"));
    IA.limpiar(m.texto).then(function (r) { m.limpio = r; tmp.verOriginal = null; Datos.guardar(); })
      .catch(function (e) { m.limpio = Texto.limpiar(m.texto); Datos.guardar(); App.mensaje(e.message + " " + t("mat.limpio_local")); })
      .then(function () { App.cargando(null); App.render(); });
  },
  "tutor": function (el) {
    var frag = tmp.seleccion, m = material(App.ruta()[1]);
    if (!frag || !m) return;
    tmp.tutor = { matId: m.id, frag: frag, cargando: true };
    document.getElementById("barra-tutor").hidden = true;
    if (!IA.activa()) { tmp.tutor = { matId: m.id, frag: frag, error: t("mat.tutor_sin_ia") }; App.render(); return; }
    App.render();
    IA.tutor(frag, el.dataset.modo, m.limpio || m.texto).then(function (r) { tmp.tutor.cargando = false; tmp.tutor.respuesta = r; })
      .catch(function (e) { tmp.tutor.cargando = false; tmp.tutor.error = e.message; })
      .then(function () { App.render(true); });
  },
  "cerrar-tutor": function () { tmp.tutor = null; App.render(true); },
  "borrar-material": function (el) {
    if (!confirm(t("mat.borrar_seguro"))) return;
    var s = E(), m = material(el.dataset.id);
    s.materiales = s.materiales.filter(function (x) { return x !== m; });
    Datos.guardar(); App.ir("#/asig/" + m.asigId);
  },

  // Generar
  "pest": function (el) { Acciones._leerGen(); tmp.gen.pest = el.dataset.v; App.render(); },
  _leerGen: function () {
    var g = tmp.gen; if (!g) return;
    document.querySelectorAll("[data-campo]").forEach(function (ta) {
      var c = g.tarjetas[+ta.dataset.i]; if (c) c[ta.dataset.campo] = ta.value.trim();
    });
  },
  "quitar-gen": function (el) {
    Acciones._leerGen();
    (tmp.gen.pest === "c" ? tmp.gen.tarjetas : tmp.gen.test).splice(+el.dataset.i, 1);
    App.render(true);
  },
  "anadir-manual": function () {
    Acciones._leerGen();
    var f = valor("man-frente"), d = valor("man-dorso");
    if (!f || !d) return;
    tmp.gen.tarjetas.push({ frente: f, dorso: d, fuente: t("gen.manual") });
    App.render(true);
  },
  "guardar-gen": function () {
    Acciones._leerGen();
    var g = tmp.gen, m = material(g.matId), s = E();
    g.tarjetas.filter(function (c) { return c.frente && c.dorso; }).forEach(function (c) {
      s.tarjetas.push({ id: uid(), asigId: m.asigId, temaId: m.temaId, matId: m.id, frente: c.frente, dorso: c.dorso, fuente: c.fuente || m.titulo, srs: null });
    });
    g.test.forEach(function (p) {
      if (!p.opciones || p.opciones.length < 2 || p.correcta < 0 || p.correcta >= p.opciones.length) return;
      s.preguntas.push({ id: uid(), asigId: m.asigId, temaId: m.temaId, matId: m.id, enunciado: p.enunciado, opciones: p.opciones, correcta: p.correcta, explicacion: p.explicacion || "", fuente: p.fuente || m.titulo });
    });
    Datos.guardar();
    tmp.gen = null; tmp.rep = null;
    App.ir("#/repasar/" + m.asigId + "/" + m.temaId);
  },

  // Repaso
  "mostrar": function () { tmp.rep.ver = true; App.render(true); },
  "nota": function (el) {
    var r = tmp.rep, c = E().tarjetas.find(function (x) { return x.id === r.cola[r.i]; }), g = +el.dataset.g;
    c.srs = FSRS.siguiente(c.srs, g);
    // si no la sabía, vuelve a salir al final de esta sesión (una sola vez)
    if (g === 1 && !r.vuelta[c.id]) { r.vuelta[c.id] = 1; r.cola.push(c.id); }
    r.i++; r.ver = false;
    Datos.guardar();
    App.render(true);
  },
  "repasar-todo": function (el) {
    var asigId = el.dataset.asig, temaId = el.dataset.tema;
    var cola = E().tarjetas.filter(function (c) { return (!asigId || c.asigId === asigId) && (!temaId || c.temaId === temaId); });
    mezclar(cola);
    tmp.rep = { clave: (asigId || "") + "/" + (temaId || ""), cola: cola.slice(0, 40).map(function (c) { return c.id; }), i: 0, ver: false, total: Math.min(cola.length, 40), vuelta: {} };
    App.render();
  },

  // Test
  "elegir": function (el) {
    var x = tmp.test, p = E().preguntas.find(function (q) { return q.id === x.ids[x.i]; });
    x.elegida = +el.dataset.j;
    if (x.elegida === p.correcta) x.aciertos++;
    App.render(true);
  },
  "siguiente-pregunta": function () {
    var x = tmp.test;
    x.i++; x.elegida = null;
    if (x.i >= x.ids.length && x.temaId) {
      var tm = tema(x.asigId, x.temaId);
      if (tm) { tm.test = Math.round(x.aciertos / x.ids.length * 100); Datos.guardar(); }
    }
    App.render();
  },
  "repetir-test": function () { tmp.test = null; App.render(); },

  // Foco
  "pausa": function () {
    var f = tmp.foco;
    if (f.pausa) { f.fin += Date.now() - f.pausa; f.pausa = null; } else f.pausa = Date.now();
    App.render(true);
  },
  "terminar-bloque": function () {
    var f = tmp.foco, b = f && bloque(f.id);
    if (b) { b.hecho = true; Datos.guardar(); }
    tmp.foco = null;
    document.title = t("app.nombre");
    App.mensaje(t("foco.bien_hecho"));
    App.ir("#/hoy");
  },

  // Ajustes
  "ajuste": function (el) {
    var k = el.dataset.k, v = el.dataset.v, aj = E().ajustes;
    if (k === "ia-modo") aj.ia.modo = v; else aj[k] = v;
    Datos.guardar();
    App.aplicarApariencia();
    App.render(true);
  },
  "ajuste-sel": function (el) { E().ajustes[el.dataset.k] = +el.value; Datos.guardar(); },
  "elegir-plan": function (el) {
    if (el.dataset.v === "gratis") { E().ajustes.plan = "gratis"; Datos.guardar(); App.render(true); return; }
    App.mensaje(t("aj.pago_pronto"));
  },
  "avisos-on": function () {
    if (!("Notification" in window)) { App.mensaje(t("aj.avisos_no")); return; }
    Notification.requestPermission().then(function (p) {
      E().ajustes.avisos = p === "granted";
      Datos.guardar();
      if (p !== "granted") App.mensaje(t("aj.avisos_denegado"));
      App.registrarRecordatorio();
      App.render(true);
    });
  },
  "avisos-off": function () { E().ajustes.avisos = false; Datos.guardar(); App.render(true); },
  "guardar-clave": function () { E().ajustes.ia.clave = valor("ia-clave"); Datos.guardar(); App.mensaje(t("comun.guardado")); App.render(true); },
  "guardar-servidor": function () { E().ajustes.ia.servidor = valor("ia-servidor").replace(/\/+$/, ""); Datos.guardar(); App.mensaje(t("comun.guardado")); App.render(true); },
  "google-entrar": function () { Google.entrar().then(function () { App.render(true); }).catch(function (e) { App.mensaje(t("g.error") + " " + e.message); }); },
  "google-salir": function () { Google.salir(); App.render(true); },
  "sync-ahora": function () { Google.sincronizar().then(function () { App.mensaje(t("aj.sync_hecho")); App.render(true); }); },
  "exportar": function () {
    var blob = new Blob([JSON.stringify(E(), function (k, v) { return k === "clave" ? "" : v; }, 1)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "estudio-copia-" + hoyISO() + ".json";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  },
  "importar": function (el) {
    var f = el.files && el.files[0]; if (!f) return;
    f.text().then(function (txt) {
      var d = JSON.parse(txt);
      if (!d || d.v !== 1 || !Array.isArray(d.asignaturas)) throw new Error("formato");
      if (!confirm(t("aj.importar_seguro"))) return;
      d.ajustes.ia.clave = E().ajustes.ia.clave;
      Datos.reemplazar(d); Datos.guardar();
      App.aplicarApariencia(); App.mensaje(t("aj.importado")); App.ir("#/hoy");
    }).catch(function () { App.mensaje(t("aj.importar_error")); });
  },
  "borrar-todo": function () {
    if (!confirm(t("aj.borrar_seguro"))) return;
    localStorage.removeItem(CLAVE_DATOS);
    Datos.cargar(); tmp = {};
    App.aplicarApariencia();
    App.ir("#/inicio");
  }
};

// ======================================================================= APP
var App = {
  ruta: function () { return (location.hash.replace(/^#\/?/, "") || "hoy").split("/"); },
  ir: function (h) { if (location.hash === h) App.render(); else location.hash = h; },

  render: function (mantenerScroll) {
    var r = App.ruta(), nombre = r[0];
    if (!E().perfil && nombre !== "inicio") { location.replace("#/inicio"); nombre = "inicio"; r = ["inicio"]; }
    if (E().perfil && nombre === "inicio") { location.replace("#/hoy"); nombre = "hoy"; r = ["hoy"]; }
    var vista = Vistas[nombre] || Vistas.hoy;
    var y = window.scrollY;
    document.getElementById("vista").innerHTML = vista(r[1], r[2]);
    var sinNav = nombre === "inicio" || nombre === "foco";
    document.body.classList.toggle("sin-nav", sinNav);
    document.body.classList.toggle("modo-foco", nombre === "foco");
    var activa = { hoy: "hoy", asignaturas: "asignaturas", asig: "asignaturas", anadir: "asignaturas", material: "asignaturas", generar: "asignaturas", escribir: "asignaturas", test: "asignaturas", repasar: "repasar", plan: "plan", examen: "plan", sintaxis: "sintaxis", ajustes: "ajustes" }[nombre];
    document.querySelectorAll(".nav a").forEach(function (a) {
      var on = a.dataset.nav === activa;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    if (mantenerScroll === true) window.scrollTo(0, y); else window.scrollTo(0, 0);
    if (nombre !== "foco" && !tmp.foco) document.title = t("app.nombre");
  },

  pintarNav: function () {
    var items = [["hoy", "hoy"], ["asignaturas", "libro"], ["repasar", "tarjetas"], ["plan", "plan"], ["sintaxis", "sintaxis"], ["ajustes", "ajustes"]];
    document.getElementById("nav").innerHTML = items.map(function (i) {
      return '<a href="#/' + i[0] + '" data-nav="' + i[0] + '">' + ico(i[1], 24) + "<span>" + t("nav." + i[0]) + "</span></a>";
    }).join("");
  },

  aplicarApariencia: function () {
    var aj = E().ajustes;
    document.documentElement.dataset.tema = aj.tema;
    document.documentElement.lang = aj.idioma;
    I18N.idioma = aj.idioma;
    var oscuro = aj.tema === "oscuro" || (aj.tema === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = oscuro ? "#121317" : aj.tema === "sepia" ? "#F3EBDD" : "#F6F5F1";
    App.pintarNav();
  },

  mensaje: function (texto) {
    var el = document.getElementById("mensaje");
    el.textContent = texto;
    el.hidden = false;
    clearTimeout(App._tm);
    App._tm = setTimeout(function () { el.hidden = true; }, 4000);
  },
  cargando: function (texto) {
    var el = document.getElementById("cargando");
    if (!texto) { el.hidden = true; return; }
    el.querySelector("p").textContent = texto;
    el.hidden = false;
  },

  nuevoMaterial: function (d, titulo, origen, texto) {
    var m = { id: uid(), asigId: d.asigId, temaId: d.temaId, titulo: titulo, origen: origen, texto: texto, limpio: "", fecha: hoyISO() };
    if (!IA.activa()) m.limpio = Texto.limpiar(texto);
    E().materiales.push(m);
    Datos.guardar();
    return m;
  },

  procesarArchivos: async function (archivos, d, origen) {
    var ultimo = null;
    for (var i = 0; i < archivos.length; i++) {
      var f = archivos[i];
      try {
        var texto = await Importar.archivo(f, function (p) { App.cargando((archivos.length > 1 ? (i + 1) + "/" + archivos.length + " · " : "") + p); });
        if (!texto || !texto.trim()) throw new Error(t("imp.vacio"));
        var tipo = origen === "drive" ? "drive" : (f.type === "application/pdf" ? "pdf" : f.type.indexOf("image/") === 0 ? "foto" : "escrito");
        var titulo = f.name && !/^image\.\w+$/i.test(f.name) ? f.name.replace(/\.\w+$/, "") : t("imp.foto_de", { f: fechaCorta(hoyISO()) });
        ultimo = App.nuevoMaterial(d, titulo, tipo, texto.trim());
      } catch (e) {
        App.mensaje((f.name || "") + ": " + e.message);
      }
    }
    App.cargando(null);
    if (ultimo) {
      if (IA.activa()) { App.ir("#/material/" + ultimo.id); Acciones.limpiar({ dataset: { id: ultimo.id } }); }
      else App.ir("#/material/" + ultimo.id);
    }
  },

  generar: function (m) {
    tmp.gen = { matId: m.id, cargando: true, tarjetas: [], test: [], pest: "c" };
    var local = function () { var r = Texto.generar(m.limpio || Texto.limpiar(m.texto), m.titulo); return r; };
    if (!IA.activa()) {
      var r = local();
      tmp.gen = { matId: m.id, tarjetas: r.tarjetas, test: r.test, pest: "c" };
      return;
    }
    IA.generar(m.limpio || m.texto, m.titulo).then(function (r) {
      tmp.gen = { matId: m.id, tarjetas: r.tarjetas || [], test: r.test || [], pest: "c" };
    }).catch(function (e) {
      var r = local();
      tmp.gen = { matId: m.id, tarjetas: r.tarjetas, test: r.test, pest: "c", error: e.message + " " + t("gen.usado_local") };
    }).then(function () { if (App.ruta()[0] === "generar") App.render(); });
  },

  destinoBloque: function (b) {
    if (b.tipo === "leer") {
      var m = E().materiales.filter(function (x) { return x.temaId === b.temaId; })[0];
      return m ? "#/material/" + m.id : "#/anadir/" + b.asigId + "/" + b.temaId;
    }
    if (b.tipo === "tarjetas") return "#/repasar/" + b.asigId + "/" + b.temaId;
    if (b.tipo === "test") return "#/test/" + b.asigId + "/" + b.temaId;
    if (b.tipo === "repaso") return "#/repasar/" + b.asigId;
    return "#/test/" + b.asigId;
  },

  notificar: function (titulo, cuerpo) {
    if (!E().ajustes.avisos || !("Notification" in window) || Notification.permission !== "granted") return;
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then(function (r) { r.showNotification(titulo, { body: cuerpo, icon: "iconos/icono-192.png", tag: "estudio" }); });
    } else new Notification(titulo, { body: cuerpo });
  },
  pedirAvisos: function () {
    if (E().ajustes.avisos || !("Notification" in window) || Notification.permission === "denied" || localStorage.getItem("estudio-avisos-preguntado")) return;
    localStorage.setItem("estudio-avisos-preguntado", "1");
    if (confirm(t("aj.avisos_pregunta"))) Acciones["avisos-on"]();
  },
  // Guarda un resumen del día para que el aviso diario (sw.js) sepa qué recordar
  registrarRecordatorio: function () {
    var pend = Plan.delDia(hoyISO()).filter(function (b) { return !b.hecho; }).length;
    var resumen = { fecha: hoyISO(), bloques: pend, tarjetas: pendientesRepaso().length, idioma: E().ajustes.idioma, activo: E().ajustes.avisos,
      titulo: t("aviso.titulo"), texto: pend ? t("aviso.bloques", { n: pend }) : t("aviso.tarjetas", { n: pendientesRepaso().length }) };
    if (window.caches) caches.open("estudio-avisos").then(function (c) { c.put("resumen", new Response(JSON.stringify(resumen))); });
    if (E().ajustes.avisos && navigator.serviceWorker) {
      navigator.serviceWorker.ready.then(function (r) {
        if (r.periodicSync) r.periodicSync.register("recordatorio", { minInterval: 6 * 3600000 }).catch(function () {});
      });
    }
  },

  iniciar: function () {
    Datos.cargar();
    App.aplicarApariencia();
    Plan.reajustar();
    var u = Google.recordado();
    if (u && Google.disponible()) Google.usuario = u;
    document.addEventListener("click", function (ev) {
      var el = ev.target.closest("[data-a]");
      if (!el || el.tagName === "INPUT" || el.tagName === "SELECT") return;
      var f = Acciones[el.dataset.a];
      if (f) f(el, ev);
    });
    document.addEventListener("change", function (ev) {
      var el = ev.target;
      if (el.id === "dest-tema") { var c = document.getElementById("campo-tema-nuevo"); if (c) c.hidden = el.value !== "nuevo"; }
      if (!el.dataset || !el.dataset.a) return;
      var f = Acciones[el.dataset.a];
      if (f) f(el, ev);
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key !== "Enter" || ev.target.tagName !== "INPUT") return;
      var boton = ev.target.parentElement.querySelector("button[data-a]");
      if (boton) { ev.preventDefault(); boton.click(); }
    });
    // Modo tutor: al seleccionar texto del apunte aparece la barra "Explícamelo"
    document.addEventListener("selectionchange", function () {
      var barraT = document.getElementById("barra-tutor"), ap = document.getElementById("apunte");
      if (!barraT || !ap) return;
      var sel = window.getSelection(), texto = sel ? sel.toString().trim() : "";
      if (texto.length > 2 && sel.anchorNode && ap.contains(sel.anchorNode)) { tmp.seleccion = texto; barraT.hidden = false; }
      else if (!texto) setTimeout(function () { if (!window.getSelection().toString().trim()) barraT.hidden = true; }, 300);
    });
    window.addEventListener("hashchange", function () { App.render(); });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", App.aplicarApariencia);
    setInterval(function () { Foco.tic(); }, 1000);
    document.addEventListener("visibilitychange", function () { if (document.hidden) App.registrarRecordatorio(); });
    App.render();
    App.registrarRecordatorio();
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
  }
};

document.addEventListener("DOMContentLoaded", App.iniciar);
