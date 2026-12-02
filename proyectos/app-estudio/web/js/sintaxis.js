// Analizador sintáctico de oraciones (asignatura Sintaxis del Español).
// La IA devuelve el análisis como una lista de palabras y de sintagmas (cada uno dice quién es su "padre"
// y si es el núcleo). Aquí se dibuja igual que en los apuntes de clase: las palabras arriba con su categoría,
// rayas que bajan, flechas que van del complemento a su núcleo con la función entre paréntesis,
// y abajo del todo Sujeto + Predicado → Oración.
var Sintaxis = {
  SISTEMA:
    "Eres profesor de Sintaxis del Español en una universidad española y analizas oraciones para un estudiante, " +
    "siguiendo EXACTAMENTE las convenciones de su profesor (marco de la Nueva gramática de la RAE con sintagma determinante):\n" +
    "CATEGORÍAS DE PALABRA (campo cat de cada palabra): N, V, D (determinante/artículo), P (preposición), Adj, Adv, Pro (pronombre), Conj (conjunción o nexo), Interj. " +
    "Las locuciones (\"antes de que\", \"a pesar de\") van como una sola palabra con cat \"Loc. conj.\", \"Loc. prep.\", etc. Las perífrasis y tiempos compuestos (\"he comido\", \"fuese escuchada\", \"suele venir\") son un solo V.\n" +
    "SUJETO OMITIDO: si el sujeto no aparece, añade una palabra con texto \"Ø\" y cat \"Pro\" justo antes del verbo de su oración (o al principio si es la principal), que forma un SPro con función Suj.\n" +
    "SINTAGMAS (campo cat de cada nodo): SN (núcleo N), SD (núcleo D; su complemento es el SN que le sigue, sin función o con función vacía), SP (núcleo P; su complemento lleva función \"T.P\" = término de preposición), " +
    "SAdj, SAdv, SPro (núcleo pronombre: también el Ø, \"me\", \"lo\", \"tú\", \"alguien\"), SV.\n" +
    "Un nombre sin determinante también es SN (\"lana\" → N → SN). Con determinante se hace SD: D es el núcleo y el SN (\"guantes de lana marrones\") es su complemento.\n" +
    "PREDICADO EN CAPAS: el SV₁ es el verbo con sus complementos argumentales (CD, CI, CRV, Atr, C.Adv. reg. loc., PVO). " +
    "Los circunstanciales (CCT, CCL, CCM, CC Cantidad, CC Causa…) se añaden FUERA del SV₁: forman un SV₂ cuyo núcleo es el SV₁ (y SV₃ si hay otro). El SV más alto lleva función \"Pred\".\n" +
    "FUNCIONES (campo fun): Suj, Pred, CD, CI, CRV (= CP, complemento de régimen), Atr, PVO, C.Adv. reg. loc. (complemento adverbial regido locativo, p. ej. guardar algo EN EL ARMARIO), " +
    "CCT, CCL, CCM, CC Cant., CC Causa, CC Fin., CC Comp., CN (esp.) o CN (expl.), C.Adj, C.Adv, T.P, C.Ag, Vocativo; deja fun vacío cuando no tenga (núcleos y complemento de D).\n" +
    "ORACIÓN: la oración (cat \"O\") NO tiene núcleo: sus hijos son el sujeto (SD/SPro/SN/oración, fun \"Suj\") y el SV más alto (fun \"Pred\"); si es impersonal, solo el SV. " +
    "Las copulativas identificadoras (\"Los modelos son las fotos\") marcan las dos funciones dudosas como \"Suj/Atr\" y \"Atr/Suj\". " +
    "Si hay subordinadas, la oración principal es \"O. compuesta (o compleja)\"; si no, \"O. simple\".\n" +
    "SUBORDINADAS: son nodos cat \"O\" sin núcleo; sus hijos son el nexo (palabra \"que\" Conj, \"si\"…, sin función o con fun \"Nexo\"; si el nexo es un relativo tiene además su función: Suj, CD…), su sujeto y su SV. " +
    "Su campo nombre es el nombre completo como en clase: \"O. subordinada sustantiva enunciativa con V flexionado\", \"O. subordinada sustantiva enunciativa de infinitivo\", " +
    "\"O. subordinada adverbial propia de tiempo con V flexionado\", \"O. subordinada de relativo (adjetiva) especificativa\", etc. Su función es la que cumple (Suj, CD, T.P, CN, CCT…). " +
    "Las de infinitivo tienen sujeto Ø (SPro).\n" +
    "ESTRUCTURA: cada palabra y cada nodo tiene un padre (id del nodo que lo contiene; \"\" solo para la oración principal). " +
    "En cada sintagma marca EXACTAMENTE UN hijo como núcleo (nucleo true), menos en los nodos O, que no tienen ninguno. Los grupos deben ser continuos (palabras seguidas). " +
    "Las palabras van en el orden de la oración, sin signos de puntuación. Los id de nodo son cortos y únicos (n1, n2…).\n" +
    "EXPLICACIONES: escribe para alguien a quien el profesor no se lo explica bien: frases cortas, sencillas, sin rodeos. " +
    "En explicacion di por qué es esa categoría y esa función; en truco, la prueba práctica para reconocerlo (sustituir por \"lo/la\", por \"le\", preguntar \"¿qué?\" al verbo, concordancia de número con el verbo, convertir en pasiva, conmutar por \"eso\", por un adverbio, etc.). " +
    "En la palabra, explicacion es una línea con la categoría y un detalle útil (p. ej. \"Determinante artículo definido, masculino plural\"). " +
    "eob es la estructura oracional básica de la principal como en clase (p. ej. \"Alguien guarda algo en algún lugar\"). " +
    "resumen: 2-3 frases con lo más importante y los posibles despistes de examen. tipo: \"O. simple\" u \"O. compuesta (o compleja)\" y, si procede, el tipo por el verbo (copulativa, transitiva, pasiva…).",

  ESQUEMA: {
    type: "object", additionalProperties: false,
    required: ["tipo", "eob", "resumen", "palabras", "nodos"],
    properties: {
      tipo: { type: "string" }, eob: { type: "string" }, resumen: { type: "string" },
      palabras: { type: "array", items: { type: "object", additionalProperties: false,
        required: ["texto", "cat", "padre", "nucleo", "explicacion"],
        properties: { texto: { type: "string" }, cat: { type: "string" }, padre: { type: "string" }, nucleo: { type: "boolean" }, explicacion: { type: "string" } } } },
      nodos: { type: "array", items: { type: "object", additionalProperties: false,
        required: ["id", "cat", "fun", "nombre", "padre", "nucleo", "explicacion", "truco"],
        properties: { id: { type: "string" }, cat: { type: "string" }, fun: { type: "string" }, nombre: { type: "string" }, padre: { type: "string" },
          nucleo: { type: "boolean" }, explicacion: { type: "string" }, truco: { type: "string" } } } }
    }
  },

  analizar: function (oracion, previo, comentario) {
    var msg = "Analiza sintácticamente esta oración: " + oracion;
    if (previo && comentario) {
      msg += "\n\nYa la analizaste así (JSON):\n" + JSON.stringify({ palabras: previo.palabras, nodos: previo.nodos }) +
        "\n\nEl estudiante dice que su profesor lo haría distinto o que algo no cuadra: \"" + comentario + "\". Rehaz el análisis teniéndolo en cuenta (si el estudiante se equivoca, mantén lo correcto y explícalo en el resumen).";
    }
    return IA.pedir(this.SISTEMA, msg, this.ESQUEMA, 3000, "medium");
  },

  // ------------------------------------------------------------------ Árbol
  // Convierte la lista de la IA en un árbol. Corrige lo que venga mal (padres que no existen, ciclos, varias raíces).
  arbol: function (r) {
    var nodos = {}, raices = [];
    (r.nodos || []).forEach(function (n) { if (n.id && !nodos[n.id]) nodos[n.id] = { tipo: "n", id: n.id, d: n, hijos: [] }; });
    var palabras = (r.palabras || []).map(function (p, i) { return { tipo: "p", i: i, d: p, hijos: [] }; });
    // ¿Subir por los padres desde este nodo vuelve a él? → ciclo
    function ciclo(id) {
      var visto = {}, x = id;
      while (x && nodos[x]) { if (visto[x]) return true; visto[x] = 1; x = nodos[x].d.padre; }
      return false;
    }
    Object.keys(nodos).forEach(function (id) {
      var n = nodos[id], pa = n.d.padre;
      if (pa && pa !== id && nodos[pa] && !ciclo(id)) nodos[pa].hijos.push(n); else raices.push(n);
    });
    var sueltas = [];
    palabras.forEach(function (p) { if (nodos[p.d.padre]) nodos[p.d.padre].hijos.push(p); else sueltas.push(p); });
    // quita nodos vacíos (sin ninguna palabra debajo)
    function tienePalabras(e) { return e.tipo === "p" || e.hijos.some(tienePalabras); }
    raices = raices.filter(tienePalabras);
    var raiz;
    if (raices.length === 1 && !sueltas.length) raiz = raices[0];
    else raiz = { tipo: "n", id: "_raiz", d: { cat: "O", fun: "", nombre: r.tipo || "", nucleo: false }, hijos: raices.concat(sueltas), falsa: true };
    function preparar(e) {
      if (e.tipo === "p") { e.min = e.max = e.i; return; }
      e.hijos = e.hijos.filter(tienePalabras);
      e.hijos.forEach(preparar);
      e.min = Math.min.apply(null, e.hijos.map(function (h) { return h.min; }));
      e.max = Math.max.apply(null, e.hijos.map(function (h) { return h.max; }));
      e.hijos.sort(function (a, b) { return a.min - b.min; });
      var nucleos = e.hijos.filter(function (h) { return h.d.nucleo; });
      e.nucleo = /^O\b|^O\./.test(e.d.cat || "") ? null : (nucleos[0] || (e.hijos.length === 1 ? e.hijos[0] : null));
    }
    preparar(raiz);
    return { raiz: raiz, palabras: palabras };
  },

  // ------------------------------------------------------------------ Dibujo
  _medir: function (txt, fuente) {
    var c = this._lienzo || (this._lienzo = document.createElement("canvas").getContext("2d"));
    c.font = fuente;
    return c.measureText(txt).width;
  },

  dibujar: function (r) {
    var A = this.arbol(r), raiz = A.raiz, pal = A.palabras;
    var F_PAL = "600 16px Inter, system-ui, sans-serif", F_CAT = "500 11px Inter, system-ui, sans-serif";
    var Y_PAL = 22, Y_CAT = 40, Y0 = 47, GAP = 20, H = 24, M = 14;
    var svg = [], self = this;

    // Corchetes [ ] alrededor de las subordinadas, como en los apuntes
    var abre = {}, cierra = {};
    (function marcar(e, esRaiz) {
      if (e.tipo !== "n") return;
      if (!esRaiz && !e.nucleo && /^O/.test(e.d.cat || "")) { abre[e.min] = (abre[e.min] || "") + "["; cierra[e.max] = (cierra[e.max] || "") + "]"; }
      e.hijos.forEach(function (h) { marcar(h, false); });
    })(raiz, true);

    // Columnas: una por palabra, del ancho de la palabra o de su categoría
    var x = M, cx = [];
    pal.forEach(function (p) {
      var txt = (abre[p.i] || "") + p.d.texto + (cierra[p.i] || "");
      p.txt = txt;
      var w = Math.max(self._medir(txt, F_PAL), self._medir(p.d.cat || "", F_CAT), 30) + 26;
      cx.push(x + w / 2);
      x += w;
    });
    var ancho = x + M;

    function linea(x1, y1, x2, y2, clase) { svg.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"' + (clase ? ' class="' + clase + '"' : "") + "/>"); }
    function texto(tx, ty, s, clase, ancla, extra) {
      svg.push('<text x="' + tx + '" y="' + ty + '" class="' + clase + '"' + (ancla ? ' text-anchor="' + ancla + '"' : "") + (extra || "") + ">" + esc(s) + "</text>");
    }
    function flecha(xp, y, haciaIzq) {
      var d = haciaIzq ? 7 : -7;
      svg.push('<path class="sx-punta" d="M' + xp + " " + y + " L" + (xp + d) + " " + (y - 4) + " L" + (xp + d) + " " + (y + 4) + ' Z"/>');
    }
    // Etiqueta de un sintagma (SN, SP…) junto a su raya, justo debajo de donde se completa
    function fun(f) { return "(" + String(f).replace(/[()]/g, "").replace(/\s+/g, " ").trim() + ")"; }
    function etiqueta(L, e, izquierda) {
      if (e.tipo !== "n" || !e.d.cat) return;
      var y = L.ytop + 16, cat = e.d.cat;
      texto(izquierda ? L.ax - 5 : L.ax + 5, y, cat, "sx-sint", izquierda ? "end" : null, ' data-a="sx-ver" data-n="' + esc(e.id) + '"');
    }

    // Coloca cada elemento. Devuelve: ax = x de su raya, ytop = donde empieza a bajar su raya, yb = primera y libre debajo de su etiqueta
    function colocar(e) {
      if (e.tipo === "p") return { ax: cx[e.i], ytop: Y0, yb: Y0, e: e };
      var Ls = e.hijos.map(colocar);
      var nuc = e.nucleo ? Ls[e.hijos.indexOf(e.nucleo)] : null;
      if (nuc) {
        var hx = nuc.ax, cur = nuc.yb;
        if (nuc.e.tipo === "n") etiqueta(nuc, nuc.e, false);
        var deps = Ls.filter(function (L) { return L !== nuc; }).map(function (L) {
          var dist = L.e.max < e.nucleo.min ? e.nucleo.min - L.e.max : L.e.min - e.nucleo.max;
          return { L: L, dist: dist };
        }).sort(function (a, b) { return a.dist - b.dist; });
        deps.forEach(function (dp) {
          var L = dp.L, izq = L.e.max < e.nucleo.min;
          if (L.extremos) L.ax = izq ? L.extremos[1] : L.extremos[0];
          var y = Math.max(cur, L.yb) + GAP;
          linea(L.ax, L.ytop, L.ax, y);
          etiqueta(L, L.e, !!L.extremos && izq);
          linea(L.ax, y, hx, y);
          flecha(hx, y, !izq);
          var f = L.e.d.fun;
          if (f) texto((L.ax + hx) / 2, y - 5, fun(f), "sx-fun", "middle", L.e.tipo === "n" ? ' data-a="sx-ver" data-n="' + esc(L.e.id) + '"' : "");
          cur = y;
        });
        linea(hx, nuc.ytop, hx, cur);
        return { ax: hx, ytop: cur, yb: cur + H, e: e };
      }
      // Sin núcleo (oraciones): todas las rayas bajan a una línea común
      var yBr = Math.max.apply(null, Ls.map(function (L) { return L.yb; })) + GAP + 8;
      Ls.forEach(function (L) {
        if (L.extremos) L.ax = L.extremos[0];
        linea(L.ax, L.ytop, L.ax, yBr);
        etiqueta(L, L.e, false);
        if (L.e.d.fun) texto(L.ax + 5, yBr - 6, fun(L.e.d.fun), "sx-fun", null, L.e.tipo === "n" ? ' data-a="sx-ver" data-n="' + esc(L.e.id) + '"' : "");
      });
      var x1 = Ls[0].ax, x2 = Ls[Ls.length - 1].ax;
      linea(x1, yBr, x2, yBr, "sx-llave");
      return { ax: x1, extremos: [x1, x2], ytop: yBr, yb: yBr + H, e: e };
    }

    var L = colocar(raiz), alto;
    if (L.extremos) {
      var nombre = raiz.d.nombre || r.tipo || "Oración";
      var mx = (L.extremos[0] + L.extremos[1]) / 2;
      texto(mx, L.ytop + 22, nombre, "sx-raiz", "middle", raiz.falsa ? "" : ' data-a="sx-ver" data-n="' + esc(raiz.id) + '"');
      ancho = Math.max(ancho, self._medir(nombre, "700 14px Inter") + 2 * M);
      alto = L.ytop + 36;
    } else {
      linea(L.ax, L.ytop, L.ax, L.ytop + 14);
      texto(L.ax, L.ytop + 30, raiz.d.cat + (raiz.d.fun ? " (" + raiz.d.fun + ")" : ""), "sx-raiz", "middle");
      alto = L.ytop + 42;
    }

    // Palabras y categorías (encima de todo)
    pal.forEach(function (p) {
      texto(cx[p.i], Y_PAL, p.txt, "sx-pal" + (p.d.texto === "Ø" ? " sx-vacio" : ""), "middle", ' data-a="sx-pal" data-i="' + p.i + '"');
      texto(cx[p.i], Y_CAT, p.d.cat || "", "sx-cat", "middle");
    });

    return '<svg class="sx-svg" xmlns="http://www.w3.org/2000/svg" width="' + Math.ceil(ancho) + '" height="' + Math.ceil(alto) +
      '" viewBox="0 0 ' + Math.ceil(ancho) + " " + Math.ceil(alto) + '" role="img" aria-label="Análisis sintáctico">' + svg.join("") + "</svg>";
  },

  // Lista de explicaciones, de fuera hacia dentro (primero la oración, luego sus partes)
  explicaciones: function (r) {
    var A = this.arbol(r), pal = A.palabras, out = [];
    (function recorrer(e, nivel) {
      if (e.tipo !== "n") return;
      if (!e.falsa) {
        var trozo = pal.slice(e.min, e.max + 1).map(function (p) { return p.d.texto; }).join(" ");
        out.push({ id: e.id, d: e.d, trozo: trozo, nivel: nivel });
      }
      e.hijos.forEach(function (h) { recorrer(h, e.falsa ? nivel : nivel + 1); });
    })(A.raiz, 0);
    return out;
  }
};
