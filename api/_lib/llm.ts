// Minimal LLM client: Groq first (fast), Gemini as fallback. Keys stay server-side.

type Msg = { system: string; user: string; maxTokens: number; temperature?: number };

async function withTimeout<T>(ms: number, fn: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try { return await fn(ctrl.signal); } finally { clearTimeout(t); }
}

function parseJSON(text: string) {
  const s = text.indexOf("{"), e = text.lastIndexOf("}");
  if (s < 0 || e < s) throw new Error("no JSON object in model output");
  return JSON.parse(text.slice(s, e + 1));
}

async function groq({ system, user, maxTokens, temperature = 0.9 }: Msg) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY missing");
  return withTimeout(15000, async (signal) => {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST", signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        messages: [{ role: "system", content: system }, { role: "user", content: user }],
        temperature, max_completion_tokens: maxTokens + 1500, reasoning_effort: "low", response_format: { type: "json_object" },
      }),
    });
    if (!r.ok) throw new Error(`groq ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const j = await r.json();
    return parseJSON(j.choices?.[0]?.message?.content ?? "");
  });
}

async function gemini({ system, user, maxTokens, temperature = 0.9 }: Msg) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing");
  const model = process.env.GEMINI_MODEL || "gemini-flash-latest";
  return withTimeout(12000, async (signal) => {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST", signal,
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: { temperature, maxOutputTokens: maxTokens + 4000, responseMimeType: "application/json" },
      }),
    });
    if (!r.ok) throw new Error(`gemini ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const j = await r.json();
    return parseJSON(j.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join("") ?? "");
  });
}

export async function chatJSON(msg: Msg): Promise<{ data: any; provider: string }> {
  const errors: string[] = [];
  for (const [name, fn] of [["groq", groq], ["gemini", gemini]] as const) {
    try { return { data: await fn(msg), provider: name }; }
    catch (e: any) { errors.push(`${name}: ${e?.message || e}`); }
  }
  throw new Error(errors.join(" | "));
}

// Best-effort per-instance rate limit so a public link can't burn the free tier in a minute.
const hits = new Map<string, number[]>();
export function rateLimited(req: Request, limit = 20, windowMs = 60_000) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(ip, list);
  return list.length > limit;
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
