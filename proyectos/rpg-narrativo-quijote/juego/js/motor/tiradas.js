/* Tiradas con baraja española de 40 cartas.
   Se roban 2 cartas (As=1 … 7, Sota=8, Caballo=9, Rey=10).
   Éxito si  suma de cartas + habilidad + modificadores ≥ dificultad.
   Dos ases: fallo siempre ("Fortuna adversa"). Dos reyes: éxito siempre ("Fortuna próspera"). */
(function (Q) {
  "use strict";

  var PALOS = ["oros", "copas", "espadas", "bastos"];
  var TOTAL_PARES = 40 * 39; // robos ordenados sin reposición

  Q.Baraja = {
    PALOS: PALOS,

    cartas: function () {
      var c = [];
      PALOS.forEach(function (palo) {
        for (var v = 1; v <= 10; v++) c.push({ valor: v, palo: palo });
      });
      return c;
    },

    nombre: function (carta) {
      var v = carta.valor;
      var n = v === 1 ? Q.t("carta.as") : v === 8 ? Q.t("carta.sota") :
        v === 9 ? Q.t("carta.caballo") : v === 10 ? Q.t("carta.rey") : String(v);
      return Q.t("carta.de", { valor: n, palo: Q.t("palo." + carta.palo) });
    },

    /** Probabilidad exacta de éxito cuando las cartas deben sumar al menos "necesario". */
    probabilidad: function (necesario) {
      var exitos = 0;
      for (var a = 1; a <= 10; a++) {
        for (var b = 1; b <= 10; b++) {
          var pares = a === b ? 4 * 3 : 4 * 4;
          var ok;
          if (a === 10 && b === 10) ok = true;
          else if (a === 1 && b === 1) ok = false;
          else ok = a + b >= necesario;
          if (ok) exitos += pares;
        }
      }
      return exitos / TOTAL_PARES;
    },

    robar: function () {
      var mazo = Q.Baraja.cartas();
      var i = Math.floor(Q.azar() * 40);
      var primera = mazo.splice(i, 1)[0];
      var j = Math.floor(Q.azar() * 39);
      return [primera, mazo[j]];
    }
  };

  Q.DIFICULTADES = [
    { valor: 8, clave: "dif.trivial" },
    { valor: 10, clave: "dif.facil" },
    { valor: 12, clave: "dif.media" },
    { valor: 14, clave: "dif.dificil" },
    { valor: 16, clave: "dif.heroica" },
    { valor: 18, clave: "dif.imposible" }
  ];

  Q.nombreDificultad = function (valor) {
    var elegida = Q.DIFICULTADES[0];
    Q.DIFICULTADES.forEach(function (d) { if (valor >= d.valor) elegida = d; });
    return Q.t(elegida.clave);
  };

  /** Calcula todo lo necesario para mostrar una tirada antes de hacerla. */
  Q.prepararTirada = function (e, t) {
    var base = Q.habilidadEfectiva(e, t.habilidad);
    var mods = (t.modificadores || []).filter(function (m) { return Q.cumple(e, m.si); })
      .map(function (m) { return { texto: m.texto, valor: m.valor }; });
    var extra = mods.reduce(function (s, m) { return s + m.valor; }, 0);
    var necesario = t.dificultad - base - extra;
    return {
      id: t.id,
      habilidad: t.habilidad,
      base: base,
      mods: mods,
      dificultad: t.dificultad,
      necesario: necesario,
      probabilidad: Q.Baraja.probabilidad(necesario)
    };
  };

  /** Resuelve la tirada. "forzar" ("exito" | "fallo") solo se usa en las pruebas. */
  Q.resolverTirada = function (e, t, forzar) {
    var r = Q.prepararTirada(e, t);
    var cartas;
    if (forzar) {
      cartas = forzar === "exito"
        ? [{ valor: 10, palo: "oros" }, { valor: 10, palo: "copas" }]
        : [{ valor: 1, palo: "espadas" }, { valor: 1, palo: "bastos" }];
    } else {
      cartas = Q.Baraja.robar();
    }
    var a = cartas[0].valor, b = cartas[1].valor;
    r.cartas = cartas;
    r.suma = a + b;
    r.total = r.suma + r.base + r.mods.reduce(function (s, m) { return s + m.valor; }, 0);
    r.fortuna = a === 10 && b === 10 ? "prospera" : a === 1 && b === 1 ? "adversa" : null;
    r.exito = r.fortuna === "prospera" ? true : r.fortuna === "adversa" ? false : r.suma >= r.necesario;
    return r;
  };
})(window.QQQ);
