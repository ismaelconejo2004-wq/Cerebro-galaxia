// Servidor intermedio de IA para Brain (la app de estudio) (Cloudflare Workers, plan gratuito).
// Para qué sirve: la app llama aquí en vez de a Anthropic directamente, y este servidor
// añade la clave secreta. Así la clave nunca está en el móvil de los estudiantes.
//
// Cómo ponerlo en marcha (una sola vez):
//  1. Crear cuenta en https://dash.cloudflare.com → Workers → "Create Worker" y pegar este archivo.
//  2. En Settings → Variables, añadir el secreto ANTHROPIC_API_KEY con la clave de https://console.anthropic.com
//  3. Copiar la dirección del worker (https://….workers.dev) en web/js/config.js → IA_SERVIDOR.
//
// Solo deja pasar peticiones que vengan de la web de la app y solo al modelo y tamaño que usa la app.
const ORIGENES = ["https://ismaelconejo2004-wq.github.io", "http://localhost:8765"];
const MODELOS = ["claude-opus-5-5"];

export default {
  async fetch(request, env) {
    const origen = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": ORIGENES.includes(origen) ? origen : ORIGENES[0],
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "*",
      "Access-Control-Max-Age": "86400"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    const url = new URL(request.url);
    if (request.method !== "POST" || url.pathname !== "/v1/messages" || !ORIGENES.includes(origen)) {
      return new Response("No permitido", { status: 403, headers: cors });
    }
    let cuerpo;
    try { cuerpo = await request.json(); } catch { return new Response("JSON no válido", { status: 400, headers: cors }); }
    if (!MODELOS.includes(cuerpo.model) || (cuerpo.max_tokens || 0) > 16000) {
      return new Response("Petición no permitida", { status: 400, headers: cors });
    }

    const cabeceras = {
      "content-type": "application/json",
      "x-api-key": env.ANTHROPIC_API_KEY,
      "anthropic-version": request.headers.get("anthropic-version") || "2023-06-01"
    };
    const beta = request.headers.get("anthropic-beta");
    if (beta) cabeceras["anthropic-beta"] = beta;

    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: cabeceras, body: JSON.stringify(cuerpo) });
    return new Response(r.body, { status: r.status, headers: { ...cors, "content-type": r.headers.get("content-type") || "application/json" } });
  }
};
