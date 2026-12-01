/* Ajustes de accesibilidad: se guardan aparte de la partida y se aplican
   como atributos en <html>, que la hoja de estilos interpreta. */
(function (Q) {
  "use strict";

  var CLAVE = "qqq.ajustes";
  var A = Q.Ajustes = {
    TAMANOS: [90, 100, 115, 130, 150],
    PAUSAS: { instantaneo: 0, rapido: 220, pausado: 650 },
    valores: {
      tamano: 100,
      contraste: false,
      fuente: false,
      velocidad: "rapido",
      movimiento: false,
      foco: true,
      fondo: false
    }
  };

  A.cargar = function () {
    try {
      var a = (Q.Guardado.almacen || window.localStorage);
      var bruto = a.getItem(CLAVE);
      if (bruto) {
        var guardados = JSON.parse(bruto);
        Object.keys(A.valores).forEach(function (k) {
          if (guardados[k] !== undefined) A.valores[k] = guardados[k];
        });
      }
    } catch (err) { /* sin almacenamiento: se usan los valores por defecto */ }
    // Respeta la preferencia del sistema si el jugador no ha dicho nada.
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      A.valores.movimiento = true;
    }
    A.aplicar();
  };

  A.guardar = function () {
    try {
      (Q.Guardado.almacen || window.localStorage).setItem(CLAVE, JSON.stringify(A.valores));
    } catch (err) { /* no es grave: los ajustes durarán esta sesión */ }
  };

  A.cambiar = function (clave, valor) {
    A.valores[clave] = valor;
    A.aplicar();
    A.guardar();
  };

  A.aplicar = function () {
    var raiz = document.documentElement;
    raiz.style.setProperty("--escala", A.valores.tamano / 100);
    raiz.setAttribute("data-contraste", A.valores.contraste ? "alto" : "normal");
    raiz.setAttribute("data-fuente", A.valores.fuente ? "legible" : "clasica");
    raiz.setAttribute("data-movimiento", A.valores.movimiento ? "reducido" : "normal");
    raiz.setAttribute("data-fondo", A.valores.fondo ? "liso" : "papel");
  };

  A.pausa = function () {
    return A.PAUSAS[A.valores.velocidad] !== undefined ? A.PAUSAS[A.valores.velocidad] : 220;
  };
})(window.QQQ);
