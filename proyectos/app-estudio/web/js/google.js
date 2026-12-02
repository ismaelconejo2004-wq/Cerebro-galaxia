// Conexión con Google: entrar con la cuenta, elegir archivos de Drive y copia de seguridad/sincronización.
// Solo pide el permiso "drive.file": la app ve únicamente los archivos que el estudiante elige
// y el archivo de datos que ella misma crea. Así no hace falta la auditoría de seguridad de Google.
var Google = {
  token: null,
  caduca: 0,
  usuario: null, // { nombre, email }
  estadoSync: "", // "", "ok", "subiendo", "error"
  _timer: null,
  ARCHIVO: "estudio-datos.json",
  ALCANCE: "https://www.googleapis.com/auth/drive.file openid email profile",

  disponible: function () { return !!CONFIG.GOOGLE_CLIENT_ID; },
  conectado: function () { return !!this.token && Date.now() < this.caduca; },

  _script: function (url) {
    return new Promise(function (ok, ko) {
      if (document.querySelector('script[src="' + url + '"]')) return ok();
      var s = document.createElement("script");
      s.src = url; s.async = true; s.onload = ok;
      s.onerror = function () { ko(new Error(t("err.descarga"))); };
      document.head.appendChild(s);
    });
  },

  entrar: async function (silencioso) {
    if (!this.disponible()) throw new Error(t("g.no_config"));
    await this._script("https://accounts.google.com/gsi/client");
    var self = this;
    await new Promise(function (ok, ko) {
      var cliente = google.accounts.oauth2.initTokenClient({
        client_id: CONFIG.GOOGLE_CLIENT_ID,
        scope: self.ALCANCE,
        callback: function (r) {
          if (r.error) return ko(new Error(r.error));
          self.token = r.access_token;
          self.caduca = Date.now() + (r.expires_in - 60) * 1000;
          ok();
        },
        error_callback: function (e) { ko(new Error(e.type || "google")); }
      });
      cliente.requestAccessToken({ prompt: silencioso ? "" : "consent" });
    });
    var info = await this._api("https://www.googleapis.com/oauth2/v3/userinfo");
    this.usuario = { nombre: info.name, email: info.email };
    localStorage.setItem("estudio-google", JSON.stringify(this.usuario));
    await this.sincronizar();
  },

  salir: function () {
    if (this.token && window.google) google.accounts.oauth2.revoke(this.token, function () {});
    this.token = null; this.usuario = null;
    localStorage.removeItem("estudio-google");
  },

  recordado: function () {
    try { return JSON.parse(localStorage.getItem("estudio-google")); } catch (e) { return null; }
  },

  _api: async function (url, opciones) {
    opciones = opciones || {};
    opciones.headers = Object.assign({ Authorization: "Bearer " + this.token }, opciones.headers || {});
    var r = await fetch(url, opciones);
    if (!r.ok) throw new Error("Google " + r.status);
    var tipo = r.headers.get("content-type") || "";
    return tipo.indexOf("json") >= 0 ? r.json() : r.blob();
  },

  // Selector oficial de archivos de Drive. Devuelve los archivos elegidos ya descargados.
  elegirArchivos: async function () {
    if (!this.conectado()) await this.entrar(true);
    await this._script("https://apis.google.com/js/api.js");
    await new Promise(function (ok) { gapi.load("picker", ok); });
    var self = this;
    var elegidos = await new Promise(function (ok) {
      var vista = new google.picker.DocsView(google.picker.ViewId.DOCS)
        .setMimeTypes("application/pdf,application/vnd.google-apps.document,application/vnd.google-apps.presentation,image/png,image/jpeg,text/plain")
        .setIncludeFolders(true);
      new google.picker.PickerBuilder()
        .addView(vista)
        .enableFeature(google.picker.Feature.MULTISELECT_ENABLED)
        .setOAuthToken(self.token)
        .setDeveloperKey(CONFIG.GOOGLE_API_KEY)
        .setAppId(CONFIG.GOOGLE_APP_ID)
        .setLocale(E().ajustes.idioma)
        .setCallback(function (d) {
          if (d.action === google.picker.Action.PICKED) ok(d.docs);
          else if (d.action === google.picker.Action.CANCEL) ok([]);
        })
        .build().setVisible(true);
    });
    var res = [];
    for (var i = 0; i < elegidos.length; i++) {
      var doc = elegidos[i], base = "https://www.googleapis.com/drive/v3/files/" + doc.id;
      var blob = /google-apps/.test(doc.mimeType)
        ? await this._api(base + "/export?mimeType=text/plain")
        : await this._api(base + "?alt=media");
      var tipo = /google-apps/.test(doc.mimeType) ? "text/plain" : doc.mimeType;
      res.push(new File([blob], doc.name, { type: tipo }));
    }
    return res;
  },

  // ---- Sincronización: un único archivo de datos en el Drive del estudiante (el más reciente gana)
  _buscarArchivo: async function () {
    var q = encodeURIComponent("name='" + this.ARCHIVO + "' and trashed=false");
    var r = await this._api("https://www.googleapis.com/drive/v3/files?q=" + q + "&fields=files(id,modifiedTime)&spaces=drive");
    return r.files && r.files[0];
  },

  sincronizar: async function () {
    if (!this.conectado()) return;
    try {
      this.estadoSync = "subiendo";
      var f = await this._buscarArchivo();
      if (f) {
        var blob = await this._api("https://www.googleapis.com/drive/v3/files/" + f.id + "?alt=media");
        var remoto = JSON.parse(await blob.text());
        if (remoto && remoto.v === 1 && remoto.actualizado > E().actualizado) {
          if (remoto.ajustes && remoto.ajustes.ia) remoto.ajustes.ia.clave = E().ajustes.ia.clave; // la clave nunca viaja
          Datos.reemplazar(remoto);
          this.estadoSync = "ok";
          if (window.App) App.render();
          return;
        }
      }
      await this.subir(f && f.id);
    } catch (e) {
      this.estadoSync = "error";
    }
  },

  subir: async function (id) {
    // la clave personal de IA no se copia a Drive
    var cuerpo = JSON.stringify(E(), function (k, v) { return k === "clave" ? "" : v; });
    if (!id) {
      var f = await this._buscarArchivo();
      id = f && f.id;
    }
    if (id) {
      await this._api("https://www.googleapis.com/upload/drive/v3/files/" + id + "?uploadType=media", {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: cuerpo
      });
    } else {
      var limite = "estudio" + Date.now();
      var meta = JSON.stringify({ name: this.ARCHIVO, mimeType: "application/json" });
      var multipart = "--" + limite + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" + meta +
        "\r\n--" + limite + "\r\nContent-Type: application/json\r\n\r\n" + cuerpo + "\r\n--" + limite + "--";
      await this._api("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart", {
        method: "POST", headers: { "Content-Type": "multipart/related; boundary=" + limite }, body: multipart
      });
    }
    this.estadoSync = "ok";
  },

  programarSync: function () {
    if (!this.conectado()) return;
    clearTimeout(this._timer);
    var self = this;
    this.estadoSync = "subiendo";
    this._timer = setTimeout(function () {
      self.subir().catch(function () { self.estadoSync = "error"; });
    }, 4000);
  }
};
