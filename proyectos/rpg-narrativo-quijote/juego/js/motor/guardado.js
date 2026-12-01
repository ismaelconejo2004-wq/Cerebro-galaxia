/* Guardado en localStorage con versión y manejo de errores.
   Nunca lanza excepciones hacia fuera: devuelve { ok, ... , error }. */
(function (Q) {
  "use strict";

  var G = Q.Guardado = {
    CLAVE: "qqq.partida",
    CLAVE_DANADA: "qqq.partida.danada",
    /** Almacén inyectable (las pruebas usan uno falso). null = usar localStorage. */
    almacen: null
  };

  function almacen() {
    if (G.almacen) return G.almacen;
    return window.localStorage; // puede lanzar SecurityError si el navegador lo bloquea
  }

  /** ¿Se puede escribir de verdad? (modo privado, cuota llena, bloqueo de cookies…) */
  G.disponible = function () {
    try {
      var a = almacen();
      if (!a) return false;
      a.setItem("qqq.prueba", "1");
      a.removeItem("qqq.prueba");
      return true;
    } catch (err) {
      return false;
    }
  };

  G.guardar = function (estado) {
    try {
      var paquete = { version: Q.VERSION_ESTADO, fecha: new Date().toISOString(), estado: estado };
      almacen().setItem(G.CLAVE, JSON.stringify(paquete));
      return { ok: true };
    } catch (err) {
      var cuota = err && (err.name === "QuotaExceededError" || err.code === 22);
      return { ok: false, error: cuota ? "cuota" : "bloqueado", detalle: String(err && err.message) };
    }
  };

  G.hayPartida = function () {
    try { return !!almacen().getItem(G.CLAVE); } catch (err) { return false; }
  };

  G.cargar = function () {
    var bruto;
    try {
      bruto = almacen().getItem(G.CLAVE);
    } catch (err) {
      return { ok: false, error: "bloqueado" };
    }
    if (!bruto) return { ok: false, error: "vacio" };
    return G.desempaquetar(bruto, true);
  };

  /** Interpreta un texto guardado. Si está dañado, aparta una copia para no perderlo. */
  G.desempaquetar = function (bruto, apartarSiDanado) {
    var paquete;
    try {
      paquete = JSON.parse(bruto);
      if (!paquete || typeof paquete !== "object") throw new Error("formato");
      var estado = G.migrar(paquete);
      if (!estado || !estado.habilidades || !estado.escena) throw new Error("incompleto");
      return { ok: true, estado: estado };
    } catch (err) {
      if (apartarSiDanado) {
        try { almacen().setItem(G.CLAVE_DANADA, bruto); } catch (e2) { /* nada más que hacer */ }
      }
      return { ok: false, error: err.message === "version-futura" ? "version-futura" : "danada" };
    }
  };

  /** Convierte partidas antiguas al formato actual, paso a paso. */
  G.MIGRACIONES = {
    // v0: el estado se guardaba sin envoltorio ni versión, y sin biblioteca interior.
    0: function (p) {
      var e = p.estado || p;
      e.ideas = e.ideas || {};
      e.anaqueles = e.anaqueles || 3;
      e.registro = e.registro || [];
      e.elegidas = e.elegidas || {};
      e.version = 1;
      return { version: 1, estado: e };
    }
  };

  G.migrar = function (paquete) {
    var p = paquete;
    var v = typeof p.version === "number" ? p.version : 0;
    if (v > Q.VERSION_ESTADO) throw new Error("version-futura");
    while (v < Q.VERSION_ESTADO) {
      var paso = G.MIGRACIONES[v];
      if (!paso) throw new Error("sin-migracion");
      p = paso(p);
      v = p.version;
    }
    return p.estado;
  };

  G.borrar = function () {
    try { almacen().removeItem(G.CLAVE); return true; } catch (err) { return false; }
  };

  /* Copia de seguridad como texto, por si el navegador no deja guardar. */
  G.exportar = function (estado) {
    var json = JSON.stringify({ version: Q.VERSION_ESTADO, estado: estado });
    return "QQQ1:" + btoa(unescape(encodeURIComponent(json)));
  };

  G.importar = function (texto) {
    try {
      var limpio = String(texto || "").trim();
      if (limpio.indexOf("QQQ1:") !== 0) return { ok: false, error: "danada" };
      var json = decodeURIComponent(escape(atob(limpio.slice(5))));
      return G.desempaquetar(json, false);
    } catch (err) {
      return { ok: false, error: "danada" };
    }
  };
})(window.QQQ);
