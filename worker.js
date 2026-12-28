const SITE_ORIGIN = "https://sandrovmjunior05-dev.github.io";
const DEFAULT_MODEL = "@cf/google/gemma-4-26b-a4b-it";
const ALLOWED_MODELS = new Set([
  "@cf/google/gemma-4-26b-a4b-it",
  "@cf/zai-org/glm-4.7-flash"
]);

function headersFor(origin) {
  return {
    "Access-Control-Allow-Origin": origin === SITE_ORIGIN ? SITE_ORIGIN : "null",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
    "Cache-Control": "no-store"
  };
}
function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
  });
}
function authorized(request, env) {
  const supplied = request.headers.get("Authorization") || "";
  return Boolean(env.MARQUES_ACCESS_KEY) && supplied === "Bearer " + env.MARQUES_ACCESS_KEY;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = headersFor(origin);
    if (origin !== SITE_ORIGIN) return json({ error: "Origem não autorizada." }, 403, headers);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });

    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET") {
      if (!authorized(request, env)) return json({ error: "Código de acesso inválido." }, 401, headers);
      return json({ ok: true, model: DEFAULT_MODEL }, 200, headers);
    }
    if (url.pathname !== "/chat" || request.method !== "POST") {
      return json({ error: "Rota não encontrada." }, 404, headers);
    }
    if (!authorized(request, env)) return json({ error: "Código de acesso inválido." }, 401, headers);
    if (!env.AI) return json({ error: "A conexão de IA não foi ativada no servidor." }, 503, headers);

    try {
      const raw = await request.text();
      if (raw.length > 80000) return json({ error: "A mensagem ficou grande demais. Reduza o histórico e tente novamente." }, 413, headers);
      const body = JSON.parse(raw);
      if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 16) {
        return json({ error: "Histórico de conversa inválido." }, 400, headers);
      }
      const messages = body.messages.filter((m) =>
        m && ["system", "user", "assistant"].includes(m.role) &&
        typeof m.content === "string" && m.content.length <= 8000
      );
      if (!messages.length || !messages.some((m) => m.role === "user")) {
        return json({ error: "Envie uma mensagem de texto válida." }, 400, headers);
      }

      const model = ALLOWED_MODELS.has(body.model) ? body.model : DEFAULT_MODEL;
      const temperature = Math.max(0.1, Math.min(1.1, Number(body.temperature) || 0.7));
      const result = await env.AI.run(model, {
        messages,
        temperature,
        max_tokens: 800,
        stream: false,
        chat_template_kwargs: { enable_thinking: false }
      });
      const reply = result?.choices?.[0]?.message?.content || result?.response || result?.output_text || "";
      if (typeof reply !== "string" || !reply.trim()) {
        return json({ error: "O modelo não retornou texto. Tente novamente." }, 502, headers);
      }
      return json({ reply: reply.trim(), model }, 200, headers);
    } catch (error) {
      return json({ error: "Falha ao gerar resposta. O modelo pode estar ocupado ou a cota gratuita pode ter acabado." }, 502, headers);
    }
  }
};
