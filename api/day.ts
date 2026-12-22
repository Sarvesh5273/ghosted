import { chatJSON, json, rateLimited } from "./_lib/llm.js";
import { TELLS, TELL_TYPES, fallbackTaunt, validatePost, type DayRequest, type DayResponse, type Post, type TellType } from "../shared/tells.js";
import { deckDay, mulberry32, hashStr } from "../shared/deck.js";

const catalog = TELL_TYPES.map((t) => `- ${t} [${TELLS[t].group}, field=${TELLS[t].field}]: ${TELLS[t].hint}`).join("\n");

const SYSTEM = `You are THE SCAMMER, the adversary in GHOSTED, a game about Indian students hunting internships.
You write the next day's inbox: realistic internship posts/messages seen by a CS student in India (LinkedIn posts, emails, WhatsApp and Telegram messages).
Each post is one of:
- "real": a legitimate opening. ZERO red flags. channel MUST be "linkedin" or "email". Contact is an official company-domain email or careers page. Sane stipend (₹8k-40k/month), a real interview process (OA, interview rounds), no fees, no phone numbers.
- "ghost": looks legit (official domain, linkedin or email) but nobody will ever reply. Must contain 1+ ghost tells (stale_post via meta like "Reposted · 4 months ago", mass_applicants via meta like "2,300 applicants", exp_mismatch, talent_pool) and NO scam tells.
- "scam": fraud. Must contain 1+ scam tells. Set "fee" (₹999-₹4999) to what the victim would lose.
Red-flag catalog (use these exact ids in "tells"):
${catalog}
Rules:
- personal_email means a gmail/yahoo/outlook/hotmail address; offplatform_chat means the contact is a Telegram/WhatsApp handle or link; sketchy_link means bit.ly/forms.gle/tinyurl. Only label these when that literal text is present.
- Scams should use varied channels (whatsapp, telegram, email, linkedin).
- Every red flag you plant MUST be listed in "tells" with a one-line "explain" a student would learn from. Never list a tell you did not plant.
- Make red flags visible in the text of the matching field (e.g. fee wording in body, gmail address in contact, "3 months ago" in meta).
- Use fictional company names only. Never use real brands (no Google, TCS, Amazon, Infosys etc).
- Use Indian context: ₹, cities like Pune/Bengaluru/Hyderabad, "freshers", Naukri, PPO, OA rounds.
- Keep fields short: role<=60 chars, requirements<=140, body<=300, meta<=60 (e.g. "Posted 2 days ago · 84 applicants").
- "taunt": ONE sentence (<=130 chars), smug, second person, about the specific habits you are exploiting tomorrow. No profanity.
Return ONLY JSON: {"taunt": string, "posts": [{"channel":"linkedin|email|whatsapp|telegram","company":"","role":"","stipend":"","requirements":"","contact":"","body":"","meta":"","kind":"real|ghost|scam","fee":0,"tells":[{"type":"","explain":""}]}]}`;

function top(rec: Partial<Record<TellType, number>>) {
  return (Object.entries(rec) as [TellType, number][]).filter(([t, n]) => TELL_TYPES.includes(t) && n > 0).sort((a, b) => b[1] - a[1]).map(([t, n]) => `${t} (x${n})`);
}

export async function POST(req: Request): Promise<Response> {
  if (rateLimited(req, 15)) return json({ error: "slow down" }, 429);
  let body: DayRequest;
  try { body = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  const day = Math.max(1, Math.min(30, Number(body.day) || 1));
  const count = Math.max(4, Math.min(10, Number(body.count) || 7));
  const missed = top(body.missed || {}), caught = top(body.caught || {});
  const avoid = (Array.isArray(body.avoidCompanies) ? body.avoidCompanies : []).slice(0, 40).map(String);

  const difficulty = day <= 2 ? "easy: scams have 3+ obvious tells" : day <= 4 ? "medium: scams have 2 tells, one subtle" : "hard: scams have 1-2 subtle tells and otherwise look professional";
  const nScam = Math.max(2, Math.round(count * 0.4)), nGhost = Math.max(1, Math.round(count * 0.25)), nReal = count - nScam - nGhost;
  const user = `Write day ${day}: exactly ${count} posts: EXACTLY ${nScam} scam, ${nGhost} ghost, ${nReal} real, in random order. Difficulty: ${difficulty}.
Player MISSED these tells before (exploit them, most scams should rely on these): ${missed.join(", ") || "none yet, probe with varied tells"}.
Player CAUGHT these reliably (avoid them or hide them better): ${caught.join(", ") || "none yet"}.
Do not reuse these companies: ${avoid.join(", ") || "none"}.`;

  const rng = mulberry32(hashStr(`${day}-${Date.now()}`));
  let posts: Post[] = [];
  let taunt = "";
  let provider = "deck";
  try {
    const { data, provider: p } = await chatJSON({ system: SYSTEM, user, maxTokens: 3500 });
    provider = p;
    taunt = typeof data.taunt === "string" ? data.taunt.slice(0, 160) : "";
    const raw = Array.isArray(data.posts) ? data.posts : [];
    posts = raw.map((r: any, i: number) => validatePost(r, `d${day}-ai${i}-${Math.floor(rng() * 1e6)}`)).filter(Boolean) as Post[];
  } catch (e) {
    console.error("day generation failed:", (e as Error).message);
  }
  if (posts.length < count) {
    const used = new Set([...avoid, ...posts.map((p) => p.company + p.role)]);
    posts = [...posts, ...deckDay(rng, count - posts.length, body.missed || {}, used, `d${day}-deck${Math.floor(rng() * 1e6)}`)];
  }
  const res: DayResponse = { taunt: taunt || fallbackTaunt(body.missed || {}), posts: posts.slice(0, count), provider };
  return json(res);
}
