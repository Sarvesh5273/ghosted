# GHOSTED

**Play:** https://ghosted-intern.vercel.app

I'm a CS student hunting internships right now. Most of what lands in my inbox is either a ghost post nobody reads or a scam asking for a "registration fee". GHOSTED turns that week into a game: spot the scams, skip the ghosts, land one real offer before your savings or your hope hit zero. Then it gives you a scanner for the sketchy offer that's actually sitting in your DMs.

## The problem, as mechanics

| Game element | The problem | How you solve it |
|---|---|---|
| **Placement clock** (7 days, timed inbox) | The season is ending and batchmates are posting offers | Triage fast. Don't waste time on dead ends |
| **Red-flag inspection** (click any field to 🚩 flag it) | Fake internships: "₹1,999 registration fee", gmail HR, Telegram-only recruiters, "fresher with 3 years of experience" | Check the contact, the fee, the stipend and the requirements before you apply |
| **Stamps: APPLY / SKIP / REPORT** | Applying to everything burns money and hope | Apply to real openings, skip ghost posts, report scams |
| **Delayed consequences** | You only find out days later: the fee demand, the "Seen ✓✓", the OA invite | Same as real life: learn from what comes back |
| **Savings + Hope meters** | Scams cost money, ghosting costs motivation | Avoid scams; real progress (OA → interview → offer) refills hope |
| **The Scammer (AI adversary)** | Scams evolve faster than you learn | It reads the red flags you missed and rewrites tomorrow's inbox to exploit them |
| **The Inspector (real-life mode)** | A real message you can't judge | Paste it. Get a verdict, the exact lines that gave it away, and what to do |

## How the AI works

- **`/api/day`: the Scammer.** After every day the game sends what you missed and what you caught (per red-flag type) to an LLM (Groq, Llama 3.3 70B; Gemini Flash as fallback). It returns strict JSON: the next day's posts, each labelled `real` / `ghost` / `scam`, with every planted red flag listed as ground truth, plus one taunt.
- **The game never trusts the AI blindly.** `shared/tells.ts` validates every post: a "real" post that contains a fee, a gmail HR or a Telegram contact is rejected; a "scam" with no scam tell is rejected; obvious tells the model forgot to label are added back. Scoring uses these labels, so the game is fair even when the model is wrong.
- **`/api/scan`: the Inspector.** Same red-flag catalog, low temperature. Every flag must quote the pasted message; flags whose quote isn't found in the text are dropped (anti-hallucination). Deterministic pattern checks are merged in.
- **Never breaks.** Keys stay server-side (Vercel functions). Per-IP rate limit. If both models are down or slow, the game falls back to a hand-written deck that is *still adaptive* (it picks scams built on the tells you miss most), and the scanner falls back to pattern rules.

## Stack

Vite + React + TypeScript, Motion for animation, Web Audio for sound, Vercel serverless functions. No database: the daily season is seeded by date so everyone gets the same Day 1.

## Run locally

```
npm install
echo "GROQ_API_KEY=..." >> .env.local
echo "GEMINI_API_KEY=..." >> .env.local
npm run dev
```

All companies in the game are fictional. If you've been scammed in India, report it at cybercrime.gov.in or call 1930.

## Art and interface

The title screen, Narita station, character portraits and Scammer mascot are original AI-generated illustrations made with OpenAI image generation, encoded as AVIF. The remaining locations use procedural Three.js scenes. The debrief counts posts by their actual source, labels the backup deck and identifies returning tactics after the player has made a decision.
