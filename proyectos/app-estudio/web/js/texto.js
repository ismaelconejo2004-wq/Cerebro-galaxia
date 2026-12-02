// Herramientas de texto que funcionan SIN inteligencia artificial:
// ordenar apuntes, sacar tarjetas y test de "concepto: definición", y mostrar el formato.
var Texto = {
  // Pasa a limpio con reglas sencillas: títulos, listas y conceptos en negrita.
  limpiar: function (texto) {
    var lineas = String(texto || "").replace(/\r/g, "").split("\n").map(function (l) { return l.trim(); });
    // une líneas cortadas (típico de fotos y PDFs): si una línea no acaba en signo y la siguiente empieza en minúscula
    var unidas = [];
    lineas.forEach(function (l) {
      var prev = unidas[unidas.length - 1];
      if (prev && l && /^[a-záéíóúñüç(]/.test(l) && !/[.:;!?]$/.test(prev) && !/^[-•*·–]/.test(l)) {
        unidas[unidas.length - 1] = prev + " " + l;
      } else unidas.push(l);
    });
    var out = [];
    unidas.forEach(function (l) {
      if (!l) { if (out.length && out[out.length - 1] !== "") out.push(""); return; }
      if (/^#{1,3}\s/.test(l)) { out.push(l); return; }
      var corta = l.length <= 70 && !/[.;,]$/.test(l);
      if (corta && (/^(tema|unidad|bloque|cap[ií]tulo|lecci[oó]n|unit|chapter)\b/i.test(l) || (l === l.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{3}/.test(l)))) {
        out.push("# " + l.replace(/:$/, "")); return;
      }
      if (corta && /^(\d+(\.\d+)*[.)]|[a-z]\))\s+\S/.test(l)) { out.push("## " + l.replace(/:$/, "")); return; }
      if (corta && /:$/.test(l)) { out.push("## " + l.slice(0, -1)); return; }
      var viñeta = /^[-•*·–]\s*/.test(l);
      var cuerpo = l.replace(/^[-•*·–]\s*/, "");
      var m = cuerpo.match(/^([^:=]{2,45}?)\s*[:]\s+(.+)$/);
      if (m && !/\*\*/.test(cuerpo)) cuerpo = "**" + m[1] + "**: " + m[2];
      out.push(viñeta || m ? "- " + cuerpo : cuerpo);
    });
    return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  },

  // Extrae parejas concepto → definición del texto (limpio o no)
  parejas: function (md) {
    var res = [], vistos = {};
    String(md || "").split("\n").forEach(function (l) {
      l = l.replace(/^[-•*·–]\s*/, "").trim();
      var m = l.match(/^\*\*(.+?)\*\*\s*[:—–-]\s*(.+)$/) || l.match(/^([^:]{2,45}?)\s*:\s+(.{8,})$/) || l.match(/^([^—–]{2,45}?)\s+[—–]\s+(.{8,})$/);
      if (!m) return;
      var c = m[1].replace(/\*\*/g, "").trim(), d = m[2].replace(/\*\*/g, "").trim();
      if (vistos[c.toLowerCase()]) return;
      vistos[c.toLowerCase()] = 1;
      res.push({ concepto: c, def: d });
    });
    return res;
  },

  secciones: function (md) {
    var res = [], actual = null;
    String(md || "").split("\n").forEach(function (l) {
      var h = l.match(/^#{1,3}\s+(.+)$/);
      if (h) { actual = { titulo: h[1].trim(), cuerpo: [] }; res.push(actual); return; }
      if (actual && l.trim() && !/^[-•*]/.test(l.trim())) actual.cuerpo.push(l.replace(/\*\*/g, "").trim());
    });
    return res.filter(function (s) { return s.cuerpo.join(" ").length > 40; });
  },

  // Genera tarjetas y test sin IA
  generar: function (md, fuente) {
    var parejas = this.parejas(md);
    var formula = function (c) { return /[=+^∆Δ∑√]/.test(c); };
    var tarjetas = parejas.map(function (p) {
      // "Reacción exotérmica" → "¿Qué es reacción exotérmica?" (respeta siglas como ADN)
      var c = /^[A-ZÁÉÍÓÚÑ][a-záéíóúñü]/.test(p.concepto) ? p.concepto.charAt(0).toLowerCase() + p.concepto.slice(1) : p.concepto;
      return { frente: formula(p.concepto) ? p.concepto : t("gen.que_es", { c: c }), dorso: p.def, fuente: fuente };
    });
    this.secciones(md).forEach(function (s) {
      tarjetas.push({ frente: t("gen.explica", { c: s.titulo }), dorso: s.cuerpo.join(" ").slice(0, 400), fuente: fuente });
    });
    var test = [];
    if (parejas.length >= 4) {
      parejas.forEach(function (p, i) {
        var otras = parejas.filter(function (_, j) { return j !== i; });
        mezclar(otras);
        var opciones = [p.def].concat(otras.slice(0, 3).map(function (o) { return o.def; }));
        mezclar(opciones);
        test.push({ enunciado: t("gen.cual_def", { c: p.concepto }), opciones: opciones, correcta: opciones.indexOf(p.def), explicacion: "", fuente: fuente });
      });
    }
    return { tarjetas: tarjetas, test: test };
  },

  // Muestra el formato sencillo (# títulos, - listas, **negrita**) como HTML seguro
  html: function (md) {
    var out = [], enLista = false;
    String(md || "").split("\n").forEach(function (l) {
      var linea = inline(l.replace(/^\s*[-•*]\s+/, ""));
      if (/^\s*[-•*]\s+/.test(l)) {
        if (!enLista) { out.push("<ul>"); enLista = true; }
        out.push("<li>" + linea + "</li>");
        return;
      }
      if (enLista) { out.push("</ul>"); enLista = false; }
      if (/^###\s/.test(l)) out.push("<h4>" + inline(l.slice(4)) + "</h4>");
      else if (/^##\s/.test(l)) out.push("<h3>" + inline(l.slice(3)) + "</h3>");
      else if (/^#\s/.test(l)) out.push("<h2>" + inline(l.slice(2)) + "</h2>");
      else if (l.trim()) out.push("<p>" + inline(l) + "</p>");
    });
    if (enLista) out.push("</ul>");
    return out.join("");
    function inline(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); }
  }
};

function mezclar(a) {
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; }
  return a;
}
