// Plan de estudio: reparte los temas de un examen en bloques de ~25 minutos
// entre hoy y la víspera del examen, y lo reajusta si un día no se cumple.
var Plan = {
  capacidad: function () { return Math.max(1, Math.floor(E().ajustes.minutosDia / 25)); },

  tareas: function (ex) {
    var lista = [];
    ex.temaIds.forEach(function (tid) {
      ["leer", "tarjetas", "test"].forEach(function (tipo) { lista.push({ tipo: tipo, temaId: tid }); });
    });
    lista.push({ tipo: "repaso", temaId: null });
    lista.push({ tipo: "simulacro", temaId: null });
    return lista;
  },

  // Reparte las tareas en orden y de forma uniforme entre los días disponibles
  repartir: function (ex, tareas, desde) {
    var ultimo = sumarDias(ex.fecha, -1);
    var nDias = Math.max(1, diasEntre(desde, ultimo) + 1);
    return tareas.map(function (tarea, i) {
      var dia = Math.floor(i * nDias / tareas.length);
      return {
        id: tarea.id || uid(), examenId: ex.id, asigId: ex.asigId, temaId: tarea.temaId,
        tipo: tarea.tipo, fecha: sumarDias(desde, dia), hecho: false
      };
    });
  },

  crear: function (ex) {
    var s = E();
    s.bloques = s.bloques.filter(function (b) { return b.examenId !== ex.id; });
    if (ex.tipo !== "examen" || !ex.temaIds.length) return;
    var hoy = hoyISO();
    if (ex.fecha <= hoy) return;
    s.bloques = s.bloques.concat(this.repartir(ex, this.tareas(ex), hoy));
  },

  // ¿Hay días con más bloques de los que caben? (para avisar "va justo")
  vaJusto: function (exId) {
    var cap = this.capacidad(), porDia = {};
    E().bloques.forEach(function (b) { if (!b.hecho) porDia[b.fecha] = (porDia[b.fecha] || 0) + 1; });
    return E().bloques.some(function (b) { return b.examenId === exId && !b.hecho && porDia[b.fecha] > cap; });
  },

  // Al abrir la app: lo que quedó sin hacer en días pasados se reparte en los días que quedan.
  reajustar: function () {
    var s = E(), hoy = hoyISO(), movidos = 0, self = this;
    s.examenes.forEach(function (ex) {
      var atrasados = s.bloques.filter(function (b) { return b.examenId === ex.id && !b.hecho && b.fecha < hoy; });
      if (!atrasados.length) return;
      if (ex.fecha <= hoy) {
        // el examen ya pasó o es hoy: se descartan los bloques atrasados
        s.bloques = s.bloques.filter(function (b) { return atrasados.indexOf(b) < 0; });
        return;
      }
      movidos += atrasados.length;
      var pendientes = s.bloques.filter(function (b) { return b.examenId === ex.id && !b.hecho; })
        .sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
      var nuevos = self.repartir(ex, pendientes, hoy);
      s.bloques = s.bloques.filter(function (b) { return !(b.examenId === ex.id && !b.hecho); }).concat(nuevos);
    });
    // limpia bloques de exámenes borrados
    s.bloques = s.bloques.filter(function (b) { return examen(b.examenId); });
    if (movidos) {
      s.aviso = { fecha: hoy, n: movidos };
      Datos.guardar();
    }
  },

  posponer: function (b) {
    var ex = examen(b.examenId), manana = sumarDias(hoyISO(), 1);
    if (ex && manana < ex.fecha) { b.fecha = manana; return true; }
    return false;
  },

  delDia: function (fecha) {
    return E().bloques.filter(function (b) { return b.fecha === fecha; });
  },

  texto: function (b) {
    var tm = b.temaId ? tema(b.asigId, b.temaId) : null, n = tm ? tm.nombre : "";
    return t("blq." + b.tipo, { tema: n });
  }
};
