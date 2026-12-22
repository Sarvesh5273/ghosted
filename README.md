# GHOSTED
![GHOSTED: Seven days. One real internship. A student at a hostel desk at night, phone in hand, laptop open.](docs/media/banner.png)

**Would you pay a ₹1,999 "registration fee" for a ₹45,000-a-month internship?** Thousands of students do every placement season. The offer looks real, the HR is "on WhatsApp", and the money is gone the next morning.

GHOSTED is a browser game about that problem. You live a 2024 CS joinee's life from Kota coaching to a first job. Every choice moves your **Skill, Network, Savings and Hope**. In final year, placement season becomes an inbox where an **AI Scammer** studies the red flags you miss and rewrites tomorrow's offers to exploit them. The **Inspector** then checks the real message sitting in your DMs.

**[Play GHOSTED](https://ghosted-intern.vercel.app)** · runs in your browser without signing in.

[Run locally](#run-locally) · [The problem, as mechanics](#the-problem-as-mechanics) · [How the AI works](#how-the-ai-works) · [Architecture](#architecture) · [What a result means](#what-a-result-means)

## Story · From Kota to your first offer
![Story mode: Papa in the Kota coaching classroom. Two choices: take the CSE seat, or drop a year (Skill check, 30%).](docs/media/story.png)

**Try it:** Choose **Play today's season**. Read through **The Rank**, then pick a choice. Choices with a **🎲** badge show their odds before you commit; the odds come from your stats. Join the **Japanese club** in first year and pass the **Tokyo Email** interview to unlock a Tokyo internship: vegetarian food, indirect feedback and a return-offer conversation.

<details>
<summary><strong>The full life path</strong></summary>

| Stage | Place | Decision | What it changes |
| --- | --- | --- | --- |
| 12th grade, Kota | Coaching class | Take the CSE seat, or drop a year | A 30% roll: better branch, or a lost year |
| First year | College gate | LeetCode, fest committee, or enjoy | Skill, Network or Hope |
| First-year spring | Canteen | Japanese club, or more DSA | Unlocks the Tokyo branch |
| Second year | Canteen | ₹2,000 "placement guarantee", or coding club | Savings loss, or Skill + Network |
| Third year | Hackathon hall | Ship something real, or fake the demo | Skill, or a 35% luck roll |
| Third-year winter | Hostel room | Apply to Tokyo | Odds from Skill + Network + Japanese |
| Final year | Hostel room | **Placement season** (7 days) | Skill and Network raise hiring odds by up to 20% |
| Internship, graduation | Office, campus | Ask early, or pretend | Conversion roll, then one of six endings |

</details>

## Placement season · Spot the scam before it costs you
![Placement season: a LinkedIn post open on the laptop, APPLY / SKIP / REPORT stamps, and the Scammer's taunt at the top.](docs/media/inbox.png)

**Try it:** Posts land on the **laptop** (LinkedIn, email) and the **phone** (WhatsApp, Telegram). Click any field that looks wrong to **🚩 flag** it, then press **A** to apply, **S** to skip or **D** to report. Consequences arrive later, like real life: the fee demand, the "Seen ✓✓", the online test invite.

![Day debrief: every post revealed as REAL, GHOST POST or SCAM, with the red flags you caught and missed.](docs/media/debrief.png)

While you read the debrief, the Scammer writes tomorrow's inbox around what you missed.

## Inspector · Check a real offer
![The Inspector: a pasted message marked LIKELY SCAM, risk 92, with the fee, urgency and Telegram contact highlighted.](docs/media/scanner.png)

**Try it:** From the home screen choose **Scan a real offer → a scam sample → Scan it**. Every flag quotes the exact words from the message. Paste your own message to check it.

## The problem, as mechanics
| Game element | The problem | How you solve it |
| --- | --- | --- |
| **Placement clock** | The season is ending and batchmates are posting offers | Triage fast. Skip dead ends |
| **Red-flag inspection** | ₹1,999 fees, gmail HR, Telegram-only recruiters, "fresher with 3 years of experience" | Check the contact, fee, stipend and requirements before you apply |
| **APPLY / SKIP / REPORT** | Applying to everything burns money and hope | Apply to real openings, skip ghost posts, report scams |
| **Delayed consequences** | You only find out days later | Learn from what comes back |
| **Savings + Hope** | Scams cost money, ghosting costs motivation | Avoid scams; real progress refills hope |
| **The Scammer (AI)** | Scams evolve faster than you learn | It targets your blind spots until you stop falling for them |
| **The Inspector (AI)** | A real message you can't judge | Paste it. Get evidence, not vibes |

## What a result means
| On screen | What it tells you |
| --- | --- |
| **REAL** | Official domain or careers page, a real interview process, no fees. Applying can lead to an OA, an interview and an offer. |
| **GHOST POST** | Looks legitimate, but nobody will reply: months old, thousands of applicants, or a "talent pool". Skipping is correct. |
| **SCAM** | At least one scam red flag: a fee, ID or bank details, chat-app-only HR, a lookalike link. Report it. |
| **LIKELY SCAM / SUSPICIOUS / LOOKS OK** | The Inspector's verdict on a pasted message. The Inspector can't verify companies online, so **LOOKS OK** still means *check the official careers page*. |

## How the AI works
- **[`/api/day`](api/day.ts): the Scammer.** After each day, the game sends which red-flag types you missed and caught to **Groq (`openai/gpt-oss-120b`)**, with **Gemini Flash** as a fallback ([`api/_lib/llm.ts`](api/_lib/llm.ts)). It returns strict JSON: the next day's posts, each labelled `real` / `ghost` / `scam`, every planted red flag listed as ground truth, and one taunt.
- **The game doesn't trust the model blindly.** [`shared/tells.ts`](shared/tells.ts) rejects a "real" post that contains a fee, a gmail HR or a chat-app contact. It drops red-flag labels it can prove are absent and adds back obvious ones the model forgot. Scoring runs on these validated labels.
- **[`/api/scan`](api/scan.ts): the Inspector.** Low temperature, same red-flag catalogue. Every flag must quote the pasted text; a flag whose quote isn't found is dropped. Regex pattern checks are merged in.
- **Never breaks.** Keys stay server-side, with a per-IP rate limit. If both models are slow or down, the game uses a hand-written deck that is *still adaptive* ([`shared/deck.ts`](shared/deck.ts)), and the scanner falls back to pattern rules.

## Architecture
```mermaid
flowchart TB
    accTitle: How GHOSTED generates and checks each day
    accDescr: The browser game sends missed and caught red flags to the day endpoint. Groq or Gemini writes posts; the validator checks them before the game scores the player. The scanner endpoint quote-checks every flag.
    game["Browser game: story, inbox, debrief"] -->|"missed + caught red flags"| day["/api/day: the Scammer"]
    day --> llm["Groq gpt-oss-120b, Gemini Flash fallback"]
    llm --> validator["Validator: shared/tells.ts"]
    validator -->|"labelled posts"| game
    day -.->|"if the models fail"| deck["Adaptive fallback deck"]
    inspector["Inspector page"] -->|"pasted message"| scan["/api/scan"]
    scan --> llm
    scan --> quotes["Quote check + pattern rules"]
```

The [season engine](src/game/engine.ts) resolves stamps and schedules delayed consequences. The [story](src/game/story.ts) holds the chapters, choices, odds and endings. The [3D places](src/ui/Place3D.tsx) and the [hostel room](src/ui/Room3D.tsx) are built in Three.js, with no model files.

## Run locally
Use **Node.js 22** or newer and npm:

```sh
npm install
echo "GROQ_API_KEY=..." >> .env.local
echo "GEMINI_API_KEY=..." >> .env.local
npm run dev
```

Open **http://localhost:5173**. The game also runs without keys: it falls back to the hand-written deck and pattern rules.

## Stack
Vite, React, TypeScript, Three.js, Motion, Web Audio, Vercel serverless functions. No database: the Daily Season is seeded by date, so everyone gets the same Day 1.

All companies in the game are fictional. If you've been scammed in India, report it at [cybercrime.gov.in](https://cybercrime.gov.in) or call **1930**.
