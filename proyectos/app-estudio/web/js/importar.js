// Leer el texto de PDFs y fotos. Sin IA se usa:
//  - pdf.js (PDFs con texto) y Tesseract (fotos / PDFs escaneados), ambos gratis y dentro del navegador.
// Con IA activa, las fotos y PDFs escaneados los lee Claude, que entiende mucho mejor la letra a mano.
var Importar = {
  _cargar: function (url, global) {
    if (window[global]) return Promise.resolve(window[global]);
    return new Promise(function (ok, ko) {
      var s = document.createElement("script");
      s.src = url;
      s.onload = function () { ok(window[global]); };
      s.onerror = function () { ko(new Error(t("err.descarga"))); };
      document.head.appendChild(s);
    });
  },
  pdfjs: function () {
    return this._cargar("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js", "pdfjsLib").then(function (lib) {
      lib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      return lib;
    });
  },
  tesseract: function () {
    return this._cargar("https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js", "Tesseract");
  },

  base64: function (blob) {
    return new Promise(function (ok, ko) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result).split(",")[1]); };
      r.onerror = ko;
      r.readAsDataURL(blob);
    });
  },

  ocr: async function (imagen, progreso) {
    var T = await this.tesseract();
    var lang = { es: "spa", ca: "cat+spa", en: "eng" }[E().ajustes.idioma] || "spa";
    var r = await T.recognize(imagen, lang, {
      logger: function (m) { if (m.status === "recognizing text" && progreso) progreso(t("imp.leyendo_foto") + " " + Math.round(m.progress * 100) + " %"); }
    });
    return r.data.text;
  },

  foto: async function (archivo, progreso) {
    if (IA.activa()) {
      progreso(t("imp.ia_leyendo"));
      var img = await this.reducirImagen(archivo);
      return IA.leerArchivo(img.base64, img.mime);
    }
    progreso(t("imp.leyendo_foto"));
    return this.ocr(archivo, progreso);
  },

  // Reduce fotos grandes del móvil (más rápidas de enviar y de leer)
  reducirImagen: function (archivo) {
    var self = this;
    return new Promise(function (ok, ko) {
      var img = new Image();
      img.onload = function () {
        var max = 1600, esc = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement("canvas");
        c.width = Math.round(img.width * esc); c.height = Math.round(img.height * esc);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) { self.base64(b).then(function (d) { ok({ base64: d, mime: "image/jpeg" }); }); }, "image/jpeg", 0.85);
        URL.revokeObjectURL(img.src);
      };
      img.onerror = function () { ko(new Error(t("err.imagen"))); };
      img.src = URL.createObjectURL(archivo);
    });
  },

  pdf: async function (archivo, progreso) {
    progreso(t("imp.abriendo_pdf"));
    var lib = await this.pdfjs();
    var datos = await archivo.arrayBuffer();
    var doc = await lib.getDocument({ data: datos.slice(0) }).promise;
    var paginas = [];
    for (var i = 1; i <= doc.numPages; i++) {
      progreso(t("imp.pagina", { i: i, n: doc.numPages }));
      var pag = await doc.getPage(i);
      var cont = await pag.getTextContent();
      var linea = "", lineas = [];
      cont.items.forEach(function (it) {
        linea += it.str;
        if (it.hasEOL) { lineas.push(linea); linea = ""; } else if (it.str && !/\s$/.test(it.str)) linea += " ";
      });
      if (linea) lineas.push(linea);
      paginas.push(lineas.join("\n"));
    }
    var texto = paginas.join("\n\n");
    // ¿PDF escaneado (casi sin texto)? → hay que leerlo como imagen
    if (texto.replace(/\s/g, "").length < 40 * doc.numPages) {
      if (IA.activa() && datos.byteLength < 20 * 1024 * 1024) {
        progreso(t("imp.ia_leyendo"));
        return IA.leerArchivo(await this.base64(new Blob([datos], { type: "application/pdf" })), "application/pdf");
      }
      var trozos = [], n = Math.min(doc.numPages, 15);
      for (var j = 1; j <= n; j++) {
        progreso(t("imp.pagina", { i: j, n: n }) + " · " + t("imp.leyendo_foto"));
        var p = await doc.getPage(j), vista = p.getViewport({ scale: 2 });
        var lienzo = document.createElement("canvas");
        lienzo.width = vista.width; lienzo.height = vista.height;
        await p.render({ canvasContext: lienzo.getContext("2d"), viewport: vista }).promise;
        trozos.push(await this.ocr(lienzo));
      }
      return trozos.join("\n\n");
    }
    return texto;
  },

  // Decide cómo leer cualquier archivo (del móvil o descargado de Drive)
  archivo: function (archivo, progreso) {
    var tipo = archivo.type || "";
    if (tipo === "application/pdf" || /\.pdf$/i.test(archivo.name || "")) return this.pdf(archivo, progreso);
    if (tipo.indexOf("image/") === 0) return this.foto(archivo, progreso);
    if (tipo.indexOf("text/") === 0) return archivo.text();
    return Promise.reject(new Error(t("err.formato")));
  }
};
