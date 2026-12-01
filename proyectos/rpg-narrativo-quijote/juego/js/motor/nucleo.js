/* Núcleo: espacio de nombres común y utilidades.
   Los scripts son clásicos (no módulos) para que el juego funcione abriendo
   index.html con doble clic, sin servidor. El orden de carga importa:
   nucleo → i18n → datos → motor → interfaz → main. */
window.QQQ = window.QQQ || {};

(function (Q) {
  "use strict";

  Q.DATOS = Q.DATOS || { escenas: {} };
  Q.DATOS.primeraEscena = "aposento";
  Q.I18N = Q.I18N || {};
  Q.idioma = "es";

  /** Texto de interfaz traducido. Si falta en el idioma activo, cae al castellano. */
  Q.t = function (clave, vars) {
    var dic = Q.I18N[Q.idioma] || {};
    var txt = dic[clave];
    if (txt === undefined) txt = (Q.I18N.es && Q.I18N.es[clave]) || clave;
    if (vars) {
      txt = txt.replace(/\{(\w+)\}/g, function (m, k) {
        return vars[k] !== undefined ? vars[k] : m;
      });
    }
    return txt;
  };

  Q.limitar = function (v, min, max) { return Math.max(min, Math.min(max, v)); };
  Q.clonar = function (o) { return JSON.parse(JSON.stringify(o)); };

  /** Fuente de azar. Las pruebas la sustituyen para obtener resultados fijos. */
  Q.azar = function () { return Math.random(); };

  /** Formatea un número con signo: +2, −1 (con signo menos tipográfico). */
  Q.conSigno = function (n) { return n > 0 ? "+" + n : n < 0 ? "−" + Math.abs(n) : "±0"; };
})(window.QQQ);
