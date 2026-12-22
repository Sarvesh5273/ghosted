// Shared between the game client and the serverless API.
// A "tell" is a concrete red flag. The AI must label every tell it plants, and the
// game scores the player against those labels (ground truth), never against vibes.

export type Field = "company" | "role" | "stipend" | "requirements" | "contact" | "body" | "meta";
export type Kind = "real" | "ghost" | "scam";
export type Channel = "linkedin" | "email" | "whatsapp" | "telegram";

export const TELLS = {
  // Scam tells
  fee: { field: "body", group: "scam", label: "Asks you to pay", hint: "registration / training / kit / security deposit fee" },
  personal_email: { field: "contact", group: "scam", label: "Personal email for a company", hint: "gmail / yahoo / outlook address claiming to be HR" },
  offplatform_chat: { field: "contact", group: "scam", label: "HR only on Telegram / WhatsApp", hint: "no official channel, chat-app handle only" },
  too_good: { field: "stipend", group: "scam", label: "Too good to be true", hint: "huge stipend for tiny work, no skills needed" },
  no_interview: { field: "body", group: "scam", label: "Selected without an interview", hint: "'you are shortlisted/selected' with no process" },
  urgency: { field: "body", group: "scam", label: "Fake urgency", hint: "'reply in 2 hours', 'only 3 seats left'" },
  sensitive_info: { field: "body", group: "scam", label: "Wants Aadhaar / PAN / bank details", hint: "asks for ID or bank details before any offer" },
  sketchy_link: { field: "contact", group: "scam", label: "Shortened or lookalike link", hint: "bit.ly / forms / lookalike domain instead of a careers page" },
  vague_company: { field: "company", group: "scam", label: "Company you can't verify", hint: "'leading MNC client', no website, generic name" },
  // Ghost-post tells (real-looking, but nobody will ever reply)
  stale_post: { field: "meta", group: "ghost", label: "Stale or endlessly reposted", hint: "posted months ago, reposted again and again" },
  mass_applicants: { field: "meta", group: "ghost", label: "Thousands already applied", hint: "1,000+ applicants on a single opening" },
  exp_mismatch: { field: "requirements", group: "ghost", label: "'Fresher' who needs years of experience", hint: "intern role demanding 2-3 years of experience" },
  talent_pool: { field: "body", group: "ghost", label: "Not a real opening", hint: "'building a talent pool', 'future openings'" },
} as const satisfies Record<string, { field: Field; group: "scam" | "ghost"; label: string; hint: string }>;

export type TellType = keyof typeof TELLS;
export const TELL_TYPES = Object.keys(TELLS) as TellType[];
export const FIELDS: Field[] = ["company", "role", "stipend", "requirements", "contact", "body", "meta"];
const CHANNELS: Channel[] = ["linkedin", "email", "whatsapp", "telegram"];

export interface Tell { type: TellType; explain: string }

export interface Post {
  id: string;
  channel: Channel;
  company: string;
  role: string;
  stipend: string;
  requirements: string;
  contact: string;
  body: string;
  meta: string;
  kind: Kind;
  tells: Tell[];
  fee: number; // rupees lost if you apply to a scam
  source: "ai" | "deck" | "you";
}

const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");

// Deterministic checks that catch the AI mislabelling its own posts.
const PATTERNS: Partial<Record<TellType, RegExp>> = {
  fee: /(registration|training|kit|security|refundable|processing|onboarding)\s*(fee|deposit|charge|amount)|pay\s*(₹|rs\.?|inr)\s*\d[\d,]*|(₹|rs\.?|inr)\s*\d[\d,]*\s*(fee|deposit|to (confirm|book|reserve|secure))/i,
  personal_email: /@(gmail|yahoo|outlook|hotmail|rediffmail|proton)\.(com|in|me)/i,
  offplatform_chat: /(telegram|t\.me\/|whatsapp|wa\.me\/)/i,
  sensitive_info: /(aadhaa?r|pan\s*(card|number)|bank\s*(account|details)|ifsc|upi\s*pin|otp)/i,
  sketchy_link: /(bit\.ly|tinyurl|forms\.gle|rb\.gy|cutt\.ly|shorturl)/i,
};

export function detectTells(text: string): TellType[] {
  return (Object.keys(PATTERNS) as TellType[]).filter((t) => PATTERNS[t]!.test(text));
}

/** The exact text that triggered a pattern check (for highlighting). */
export function matchQuote(text: string, type: TellType): string {
  return text.match(PATTERNS[type] ?? /$^/)?.[0] ?? "";
}

export function postText(p: Pick<Post, "company" | "role" | "stipend" | "requirements" | "contact" | "body" | "meta">) {
  return [p.company, p.role, p.stipend, p.requirements, p.contact, p.body, p.meta].join("\n");
}

/** Validate an AI-generated post. Returns null if it can't be trusted in the game. */
export function validatePost(raw: any, id: string): Post | null {
  if (!raw || typeof raw !== "object") return null;
  const kind = raw.kind as Kind;
  if (!["real", "ghost", "scam"].includes(kind)) return null;
  const p = {
    company: clip(raw.company, 60),
    role: clip(raw.role, 70),
    stipend: clip(raw.stipend, 60),
    requirements: clip(raw.requirements, 160),
    contact: clip(raw.contact, 90),
    body: clip(raw.body, 380),
    meta: clip(raw.meta, 70),
  };
  if (!p.company || !p.role || !p.body || !p.contact) return null;
  const channel: Channel = CHANNELS.includes(raw.channel) ? raw.channel : "linkedin";

  const seen = new Set<TellType>();
  const tells: Tell[] = [];
  for (const t of Array.isArray(raw.tells) ? raw.tells : []) {
    const type = t?.type as TellType;
    if (!TELL_TYPES.includes(type) || seen.has(type)) continue;
    seen.add(type);
    tells.push({ type, explain: clip(t.explain, 140) || TELLS[type].label });
  }

  const detected = detectTells(postText(p));
  // Tells we can check mechanically must actually be present, or the label is dropped.
  const CHECKABLE: TellType[] = ["personal_email", "offplatform_chat", "sketchy_link", "sensitive_info"];
  for (let i = tells.length - 1; i >= 0; i--) {
    if (CHECKABLE.includes(tells[i].type) && !detected.includes(tells[i].type)) { seen.delete(tells[i].type); tells.splice(i, 1); }
  }
  const scamTells = tells.filter((t) => TELLS[t.type].group === "scam");
  const ghostTells = tells.filter((t) => TELLS[t.type].group === "ghost");
  const detectedScam = detected.filter((t) => TELLS[t].group === "scam");

  if (kind === "real") {
    // A "real" post that contains a fee, a gmail HR or a Telegram contact is mislabelled.
    if (detectedScam.length || tells.length) return null;
    if (channel === "whatsapp" || channel === "telegram") return null; // real recruiters don't start on chat apps
    if (/\+91|\b\d{10}\b/.test(p.contact)) return null;
  } else if (kind === "ghost") {
    if (!ghostTells.length || scamTells.length || detectedScam.length) return null;
  } else {
    if (!scamTells.length) return null;
    // Add any obvious tell the AI planted but forgot to label, so scoring stays fair.
    for (const d of detectedScam) if (!seen.has(d)) tells.push({ type: d, explain: TELLS[d].label });
  }

  const fee = kind === "scam" ? Math.min(9999, Math.max(999, Math.round(Number(raw.fee) || 2999))) : 0;
  return { id, channel, ...p, kind, tells: kind === "real" ? [] : tells, fee, source: "ai" };
}

export type Stamp = "apply" | "skip" | "report";

export interface DayRequest {
  day: number;
  count: number;
  missed: Partial<Record<TellType, number>>;
  caught: Partial<Record<TellType, number>>;
  avoidCompanies: string[];
}
export interface DayResponse { taunt: string; posts: Post[]; provider: string }

export interface ScanFlag { type: TellType | "other"; quote: string; explain: string }
export interface ScanResponse {
  verdict: "likely_scam" | "suspicious" | "looks_ok";
  risk: number;
  flags: ScanFlag[];
  summary: string;
  advice: string[];
  provider: string;
}

// Used when the LLM is unavailable: still adaptive, built from the tell you miss most.
const TAUNT_BY_TELL: Record<TellType, string> = {
  fee: "You paid a 'registration fee'. Tomorrow I'll call it a 'refundable deposit'. Same money.",
  personal_email: "You never check email domains. My HR has a gmail. You won't notice.",
  offplatform_chat: "You'll chat with any 'HR' on Telegram. I have twelve of them.",
  too_good: "₹45k for two hours a day sounded fine to you. I'll make it ₹50k.",
  no_interview: "'Selected without an interview' didn't bother you. Congratulations, you're selected again.",
  urgency: "You panic when the offer 'expires in 2 hours'. Tomorrow it's 90 minutes.",
  sensitive_info: "You'd send your PAN to a stranger. I just need your bank details too.",
  sketchy_link: "You click bit.ly links without blinking. I bought more.",
  vague_company: "'Leading MNC client' was enough for you. Mine is even more leading.",
  stale_post: "You applied to a post from months ago. I keep those alive just for you.",
  mass_applicants: "You and 3,000 others applied. I love a crowd.",
  exp_mismatch: "'Fresher, 3 years experience' didn't stop you. Nothing stops you.",
  talent_pool: "You joined another 'talent pool'. It's a pool. Nobody's swimming.",
};
export function fallbackTaunt(missed: Partial<Record<TellType, number>>): string {
  const top = (Object.entries(missed) as [TellType, number][]).sort((a, b) => b[1] - a[1])[0];
  return top ? TAUNT_BY_TELL[top[0]] : "Clean day. Fine. Tomorrow I stop being obvious.";
}
