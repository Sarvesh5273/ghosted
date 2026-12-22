import { chatJSON, json, rateLimited } from "./_lib/llm.js";
import { TELLS, TELL_TYPES, detectTells, matchQuote, type ScanFlag, type ScanResponse, type TellType } from "../shared/tells.js";

const catalog = TELL_TYPES.map((t) => `- ${t}: ${TELLS[t].label} (${TELLS[t].hint})`).join("\n");

const SYSTEM = `You are the GHOSTED inspector. A student in India pastes an internship/job message they received.
Find concrete red flags. Use these ids when they fit, otherwise "other":
${catalog}
Rules:
- Every flag MUST include "quote": an exact substring copied from the message that shows the flag. No quote, no flag.
- Do not invent facts about real companies. You cannot verify anything online; say so in advice if relevant.
- verdict: "likely_scam" (clear fraud signals like fees, ID/bank requests, chat-app-only HR), "suspicious" (ghost/low-quality signals or one weak scam signal), "looks_ok" (no meaningful flags).
- risk: 0-100.
- summary: one plain sentence. advice: 2-4 short, practical steps (e.g. verify on the official careers page, never pay, report at cybercrime.gov.in or call 1930).
Return ONLY JSON: {"verdict":"","risk":0,"summary":"","flags":[{"type":"","quote":"","explain":""}],"advice":[""]}`;

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

function heuristic(text: string): Omit<ScanResponse, "provider"> {
  const found = detectTells(text);
  const flags: ScanFlag[] = found.map((t) => ({ type: t, quote: matchQuote(text, t), explain: TELLS[t].label }));
  const risk = Math.min(95, found.length * 30);
  return {
    verdict: risk >= 55 ? "likely_scam" : risk > 0 ? "suspicious" : "looks_ok",
    risk, flags, summary: found.length ? "Pattern checks found known scam signals." : "No known scam patterns found by the offline checks.",
    advice: ["Verify the role on the company's official careers page.", "Never pay any fee to get an internship.", "Report fraud at cybercrime.gov.in or call 1930."],
  };
}

export async function POST(req: Request): Promise<Response> {
  if (rateLimited(req, 10)) return json({ error: "slow down" }, 429);
  let text = "";
  try { text = String((await req.json()).text || "").slice(0, 4000); } catch { return json({ error: "bad json" }, 400); }
  if (text.trim().length < 20) return json({ error: "Paste the full message (at least a couple of lines)." }, 400);

  const offline = heuristic(text);
  try {
    const { data, provider } = await chatJSON({ system: SYSTEM, user: `Message:\n"""\n${text}\n"""`, maxTokens: 900, temperature: 0.2 });
    const hay = norm(text);
    // Anti-hallucination: keep only flags whose quote really appears in the message.
    const flags: ScanFlag[] = (Array.isArray(data.flags) ? data.flags : [])
      .map((f: any) => ({
        type: (TELL_TYPES.includes(f?.type) ? f.type : "other") as TellType | "other",
        quote: String(f?.quote || "").slice(0, 160),
        explain: String(f?.explain || "").slice(0, 200),
      }))
      .filter((f: ScanFlag) => f.quote.length >= 3 && hay.includes(norm(f.quote)))
      .slice(0, 8);
    // Pattern checks the model missed are added back.
    for (const t of detectTells(text)) if (!flags.some((f) => f.type === t)) flags.push({ type: t, quote: matchQuote(text, t), explain: TELLS[t].label });
    const hardScam = flags.some((f) => ["fee", "sensitive_info", "offplatform_chat"].includes(f.type));
    let risk = Math.max(0, Math.min(100, Math.round(Number(data.risk) || 0)));
    if (hardScam) risk = Math.max(risk, 70);
    if (!flags.length) risk = Math.min(risk, 25);
    const verdict: ScanResponse["verdict"] = risk >= 65 ? "likely_scam" : risk >= 30 ? "suspicious" : "looks_ok";
    const advice = (Array.isArray(data.advice) ? data.advice : []).map(String).filter(Boolean).slice(0, 4);
    const res: ScanResponse = {
      verdict, risk, flags,
      summary: String(data.summary || offline.summary).slice(0, 220),
      advice: advice.length ? advice : offline.advice,
      provider,
    };
    return json(res);
  } catch (e) {
    console.error("scan failed:", (e as Error).message);
    return json({ ...offline, provider: "offline" } satisfies ScanResponse);
  }
}
