import { deckDay, hashStr, mulberry32 } from "../../shared/deck";
import { TELLS, detectTells, matchQuote, type DayRequest, type DayResponse, type ScanResponse } from "../../shared/tells";

async function post<T>(url: string, body: unknown, ms: number): Promise<T> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctrl.signal });
    if (!r.ok) throw new Error(`${r.status}`);
    return (await r.json()) as T;
  } finally { clearTimeout(t); }
}

const FALLBACK_TAUNTS = [
  "I read your applications. Tomorrow's offers are written just for you.",
  "You trust anything with a stipend. I can work with that.",
  "Same tricks, nicer fonts. Let's see if you notice.",
];

/** Next day's inbox from the AI adversary. Never fails: falls back to the adaptive deck. */
export async function fetchDay(req: DayRequest): Promise<DayResponse> {
  try {
    const res = await post<DayResponse>("/api/day", req, 16000);
    if (Array.isArray(res.posts) && res.posts.length) return res;
    throw new Error("empty");
  } catch {
    const rng = mulberry32(hashStr(`${req.day}-${Date.now()}`));
    return {
      taunt: FALLBACK_TAUNTS[req.day % FALLBACK_TAUNTS.length],
      posts: deckDay(rng, req.count, req.missed, new Set(req.avoidCompanies), `d${req.day}-local`),
      provider: "offline",
    };
  }
}

export async function scanMessage(text: string): Promise<ScanResponse> {
  try {
    return await post<ScanResponse>("/api/scan", { text }, 18000);
  } catch {
    const found = detectTells(text);
    const risk = Math.min(95, found.length * 30);
    return {
      verdict: risk >= 55 ? "likely_scam" : risk > 0 ? "suspicious" : "looks_ok", risk,
      flags: found.map((t) => ({ type: t, quote: matchQuote(text, t), explain: TELLS[t].label })),
      summary: "Offline pattern check (AI unavailable right now).",
      advice: ["Verify the role on the company's official careers page.", "Never pay any fee to get an internship.", "Report fraud at cybercrime.gov.in or call 1930."],
      provider: "offline",
    };
  }
}
