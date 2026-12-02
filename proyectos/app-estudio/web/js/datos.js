// Datos de la app: todo se guarda en el propio dispositivo (localStorage).
// Si el estudiante conecta Google, además se copia a un archivo en su Drive (ver google.js).
var CLAVE_DATOS = "estudio-datos-v1";

var COLORES = ["#2F5BEA", "#B7791F", "#1F7A4D", "#9A3412", "#7C3AED", "#0E7490", "#BE185D", "#4D7C0F"];

function nuevoEstado() {
  return {
    v: 1,
    creado: Date.now(),
    actualizado: 0,
    perfil: null, // { nivel: "bach" | "uni", modalidad }
    ajustes: {
      tema: "auto",
      idioma: idiomaNavegador(),
      minutosDia: 50,
      pomodoro: 25,
      avisos: false,
      plan: "gratis",
      ia: { modo: "local", clave: "", servidor: "" }
    },
    asignaturas: [], // { id, nombre, color, temas: [{ id, nombre, test }] }
    materiales: [],  // { id, asigId, temaId, titulo, origen, texto, limpio, fecha }
    tarjetas: [],    // { id, asigId, temaId, matId, frente, dorso, fuente, srs }
    preguntas: [],   // { id, asigId, temaId, matId, enunciado, opciones, correcta, explicacion }
    examenes: [],    // { id, tipo: "examen" | "entrega", asigId, titulo, fecha, temaIds }
    bloques: [],     // { id, examenId, asigId, temaId, tipo, fecha, hecho }
    sintaxis: [],    // análisis sintácticos guardados { id, oracion, fecha, r }
    iaUso: { mes: "", paginas: 0 },
    aviso: null      // mensaje de reajuste del plan para mostrar en "Hoy"
  };
}

function idiomaNavegador() {
  var l = (navigator.language || "es").slice(0, 2);
  return l === "ca" || l === "en" ? l : "es";
}

var Datos = {
  estado: null,
  cargar: function () {
    try { this.estado = JSON.parse(localStorage.getItem(CLAVE_DATOS)); } catch (e) { this.estado = null; }
    if (!this.estado || this.estado.v !== 1) this.estado = nuevoEstado();
    // completa campos que falten si la estructura creció
    var base = nuevoEstado();
    for (var k in base) if (!(k in this.estado)) this.estado[k] = base[k];
    for (var a in base.ajustes) if (!(a in this.estado.ajustes)) this.estado.ajustes[a] = base.ajustes[a];
  },
  guardar: function (sinSync) {
    this.estado.actualizado = Date.now();
    try {
      localStorage.setItem(CLAVE_DATOS, JSON.stringify(this.estado));
    } catch (e) {
      alert(t("err.espacio"));
    }
    if (!sinSync && window.Google) Google.programarSync();
  },
  reemplazar: function (nuevo) {
    localStorage.setItem(CLAVE_DATOS, JSON.stringify(nuevo));
    this.cargar();
  }
};

function E() { return Datos.estado; }

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function pad(n) { return (n < 10 ? "0" : "") + n; }
function hoyISO(d) { d = d || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
function sumarDias(iso, n) { var d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return hoyISO(d); }
function diasEntre(a, b) { return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000); }

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function asignatura(id) { return E().asignaturas.find(function (a) { return a.id === id; }); }
function tema(asigId, temaId) {
  var a = asignatura(asigId);
  return a && a.temas.find(function (x) { return x.id === temaId; });
}
function material(id) { return E().materiales.find(function (m) { return m.id === id; }); }
function examen(id) { return E().examenes.find(function (x) { return x.id === id; }); }
function bloque(id) { return E().bloques.find(function (b) { return b.id === id; }); }

// Progreso de un tema (0-100): tarjetas que sabes + nota del último test.
function progresoTema(asigId, temaId) {
  var cs = E().tarjetas.filter(function (c) { return c.asigId === asigId && c.temaId === temaId; });
  var partes = [];
  if (cs.length) {
    var sabidas = cs.filter(function (c) { return c.srs && c.srs.ult >= 3; }).length;
    partes.push(sabidas / cs.length * 100);
  }
  var tm = tema(asigId, temaId);
  if (tm && tm.test != null) partes.push(tm.test);
  if (!partes.length) return 0;
  return Math.round(partes.reduce(function (s, x) { return s + x; }, 0) / partes.length);
}
function progresoAsig(asigId) {
  var a = asignatura(asigId);
  if (!a || !a.temas.length) return 0;
  var s = 0;
  a.temas.forEach(function (tm) { s += progresoTema(asigId, tm.id); });
  return Math.round(s / a.temas.length);
}
function temasDominados(asigId) {
  var a = asignatura(asigId);
  if (!a) return 0;
  return a.temas.filter(function (tm) { return progresoTema(asigId, tm.id) >= 80; }).length;
}
