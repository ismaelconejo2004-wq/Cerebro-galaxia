// Configuración que se rellena una sola vez (la pone el creador de la app, no el estudiante).
// Mientras esté vacía, la app funciona igual pero sin Google y con la IA solo si el estudiante pone su clave.
var CONFIG = {
  // Google Cloud → APIs y servicios → Credenciales (ID de cliente OAuth de tipo "Aplicación web")
  GOOGLE_CLIENT_ID: "",
  // Google Cloud → Credenciales → Clave de API (restringida a la API de Google Picker)
  GOOGLE_API_KEY: "",
  // Número del proyecto de Google Cloud (para el selector de archivos de Drive)
  GOOGLE_APP_ID: "",
  // Dirección del servidor intermedio de IA (servidor/ia-worker.js), para que el estudiante no necesite clave
  IA_SERVIDOR: "",
  // Límite mensual de páginas con IA en el plan gratis (cuando se usa el servidor de la app)
  LIMITE_GRATIS_PAGINAS: 50
};
