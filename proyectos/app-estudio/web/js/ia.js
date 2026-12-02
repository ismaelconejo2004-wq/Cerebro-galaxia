// Inteligencia artificial (Claude) para pasar a limpio, crear tarjetas/test, leer fotos y el modo tutor.
// Dos formas de conectarla (Ajustes → IA):
//  - "servidor": la del servidor de la app (servidor/ia-worker.js), que guarda la clave a salvo.
//  - "clave": el estudiante pone su propia clave de Anthropic (modo pruebas).
var IA = {
  MODELO: "claude-opus-5-5",
  _sdk: null,

  config: function () {
    var c = E().ajustes.ia, servidor = c.servidor || CONFIG.IA_SERVIDOR;
    if (c.modo === "clave" && c.clave) return { apiKey: c.clave };
    if (c.modo === "servidor" && servidor) return { apiKey: "servidor", baseURL: servidor };
    return null;
  },
  activa: function () { return !!this.config(); },

  limiteAlcanzado: function () {
    var c = E().ajustes.ia;
    if (c.modo !== "servidor" || E().ajustes.plan !== "gratis") return false;
    this._mesActual();
    return E().iaUso.paginas >= CONFIG.LIMITE_GRATIS_PAGINAS;
  },
  _mesActual: function () {
    var mes = hoyISO().slice(0, 7);
    if (E().iaUso.mes !== mes) E().iaUso = { mes: mes, paginas: 0 };
  },
  _contar: function (caracteres) {
    this._mesActual();
    E().iaUso.paginas += Math.max(1, Math.ceil(caracteres / 3000));
    Datos.guardar();
  },

  cliente: async function () {
    var cfg = this.config();
    if (!cfg) throw new Error(t("ia.no_conectada"));
    if (this.limiteAlcanzado()) throw new Error(t("ia.limite"));
    if (!this._sdk) this._sdk = await import("https://esm.sh/@anthropic-ai/sdk");
    var Anthropic = this._sdk.default;
    return new Anthropic(Object.assign({ dangerouslyAllowBrowser: true, maxRetries: 2 }, cfg));
  },

  idioma: function () { return { es: "español", ca: "catalán", en: "inglés" }[E().ajustes.idioma] || "español"; },

  pedir: async function (sistema, contenido, esquema, caracteres, esfuerzo) {
    var client = await this.cliente();
    var params = {
      model: this.MODELO,
      max_tokens: 16000,
      system: sistema,
      messages: [{ role: "user", content: contenido }],
      output_config: { effort: esfuerzo || "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default"
    };
    if (esquema) params.output_config.format = { type: "json_schema", schema: esquema };
    var r;
    try {
      r = await client.beta.messages.create(params);
    } catch (e) {
      var Sdk = this._sdk.default;
      if (e instanceof Sdk.AuthenticationError) throw new Error(t("ia.err_clave"));
      if (e instanceof Sdk.RateLimitError) throw new Error(t("ia.err_ocupada"));
      if (e instanceof Sdk.APIConnectionError) throw new Error(t("ia.err_red"));
      throw new Error(t("ia.err_general") + " (" + (e.status || e.message) + ")");
    }
    if (r.stop_reason === "refusal") throw new Error(t("ia.rechazo"));
    var texto = r.content.filter(function (b) { return b.type === "text"; }).map(function (b) { return b.text; }).join("");
    this._contar(caracteres || texto.length);
    return esquema ? JSON.parse(texto) : texto;
  },

  limpiar: function (texto) {
    var sis = "Pasas a limpio los apuntes de un estudiante de bachillerato o universidad. " +
      "Devuelve SOLO el apunte en este formato: '# ' para el título de cada tema, '## ' para apartados, " +
      "listas con '- ', y los conceptos clave en **negrita**; cuando haya una definición, escríbela como '- **Concepto**: definición'. " +
      "Corrige errores evidentes de lectura de fotos, ordena y aclara, pero no inventes contenido que no esté en el texto. " +
      "Escribe en " + this.idioma() + ".";
    return this.pedir(sis, texto, null, texto.length);
  },

  generar: function (texto, titulo) {
    var sis = "Creas material de estudio activo a partir de los apuntes de un estudiante. " +
      "Haz tarjetas de memoria (una idea por tarjeta, pregunta clara y respuesta breve) y preguntas tipo test de 4 opciones con una sola correcta y distractores creíbles. " +
      "Cubre todos los conceptos importantes; usa solo lo que dicen los apuntes. En 'fuente' indica el apartado del apunte del que sale. " +
      "Escribe en " + this.idioma() + ".";
    var esquema = {
      type: "object", additionalProperties: false, required: ["tarjetas", "test"],
      properties: {
        tarjetas: { type: "array", items: { type: "object", additionalProperties: false, required: ["frente", "dorso", "fuente"],
          properties: { frente: { type: "string" }, dorso: { type: "string" }, fuente: { type: "string" } } } },
        test: { type: "array", items: { type: "object", additionalProperties: false, required: ["enunciado", "opciones", "correcta", "explicacion", "fuente"],
          properties: { enunciado: { type: "string" }, opciones: { type: "array", items: { type: "string" } },
            correcta: { type: "integer" }, explicacion: { type: "string" }, fuente: { type: "string" } } } }
      }
    };
    return this.pedir(sis, "Apuntes: " + titulo + "\n\n" + texto, esquema, texto.length);
  },

  tutor: function (fragmento, modo, contexto) {
    var como = { facil: "con palabras muy sencillas y una comparación de la vida diaria",
      pasos: "paso a paso, numerando cada paso", ejemplo: "con un ejemplo concreto resuelto" }[modo];
    var sis = "Eres un tutor paciente para un estudiante de 17-22 años. Explica el fragmento que no entiende " + como +
      ". Sé breve (máximo 150 palabras), sin rodeos. Puedes usar **negrita** para lo clave. Escribe en " + this.idioma() + ".";
    var msg = "Contexto del apunte:\n" + String(contexto || "").slice(0, 3000) + "\n\nFragmento que no entiendo:\n" + fragmento;
    return this.pedir(sis, msg, null, 800);
  },

  // Transcribe una foto (pizarra, apuntes a mano) o un PDF escaneado
  leerArchivo: function (base64, mime) {
    var bloque = mime === "application/pdf"
      ? { type: "document", source: { type: "base64", media_type: mime, data: base64 } }
      : { type: "image", source: { type: "base64", media_type: mime, data: base64 } };
    var sis = "Transcribes fielmente el texto de apuntes, pizarras o diapositivas. Devuelve solo el texto, respetando títulos y listas. " +
      "Si hay fórmulas, escríbelas en una línea con símbolos normales. Si algo no se lee, pon [ilegible].";
    return this.pedir(sis, [bloque, { type: "text", text: "Transcribe este material." }], null, 3000);
  }
};
