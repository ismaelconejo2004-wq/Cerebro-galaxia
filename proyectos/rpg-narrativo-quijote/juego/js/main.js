/* Arranque del juego. */
(function (Q) {
  "use strict";
  function iniciar() {
    var app = document.getElementById("app");
    try {
      Q.Interfaz.montar(app);
    } catch (err) {
      app.textContent = "No se ha podido arrancar el juego: " + err.message;
      throw err;
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})(window.QQQ);
