// Repetición espaciada con el algoritmo FSRS (versión 4.5, el que usa Anki hoy).
// Para cada tarjeta guarda: s = estabilidad (días que aguanta en la memoria),
// d = dificultad (1-10), due = cuándo toca repasarla, ult = última respuesta (1-4).
// Respuestas: 1 = No la sabía, 2 = Me costó, 3 = Bien, 4 = Fácil.
var FSRS = (function () {
  var w = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
  var DECAY = -0.5, FACTOR = 19 / 81, RETENCION = 0.9, MAX_DIAS = 365, DIA = 86400000;

  function limitarD(d) { return Math.min(10, Math.max(1, d)); }
  function d0(g) { return limitarD(w[4] - (g - 3) * w[5]); }
  function recuerdo(t, s) { return Math.pow(1 + FACTOR * t / s, DECAY); }
  function dias(s) {
    return Math.min(MAX_DIAS, Math.max(1, Math.round(s / FACTOR * (Math.pow(RETENCION, 1 / DECAY) - 1))));
  }

  function siguiente(srs, g, ahora) {
    ahora = ahora || Date.now();
    var r = { reps: (srs && srs.reps || 0) + 1, fallos: (srs && srs.fallos) || 0, last: ahora, ult: g };
    if (!srs || !srs.reps) {
      r.s = w[g - 1];
      r.d = d0(g);
    } else {
      var t = Math.max(0, (ahora - srs.last) / DIA);
      var R = recuerdo(t, srs.s);
      if (g === 1) {
        r.fallos++;
        r.s = Math.min(srs.s, w[11] * Math.pow(srs.d, -w[12]) * (Math.pow(srs.s + 1, w[13]) - 1) * Math.exp(w[14] * (1 - R)));
      } else {
        var extra = g === 2 ? w[15] : g === 4 ? w[16] : 1;
        r.s = srs.s * (Math.exp(w[8]) * (11 - srs.d) * Math.pow(srs.s, -w[9]) * (Math.exp(w[10] * (1 - R)) - 1) * extra + 1);
      }
      r.d = limitarD(w[7] * d0(4) + (1 - w[7]) * (srs.d - w[6] * (g - 3)));
    }
    // "No la sabía": vuelve a salir en 10 minutos (en la misma sesión)
    r.due = g === 1 ? ahora + 10 * 60000 : ahora + dias(r.s) * DIA;
    return r;
  }

  // Texto corto de cuándo volverá a salir con cada respuesta (para los botones)
  function vistaPrevia(srs) {
    var ahora = Date.now();
    return [1, 2, 3, 4].map(function (g) {
      var r = siguiente(srs, g, ahora);
      if (g === 1) return { g: g, texto: t("rep.en_min", { n: 10 }) };
      var n = Math.round((r.due - ahora) / DIA);
      return { g: g, texto: n === 1 ? t("rep.en_1dia") : t("rep.en_dias", { n: n }) };
    });
  }

  function toca(c, ahora) { return !c.srs || c.srs.due <= (ahora || Date.now()); }

  return { siguiente: siguiente, vistaPrevia: vistaPrevia, toca: toca };
})();
