// A 2024 college joinee's life, from Kota to a first job. Choices move four life stats;
// some choices are dice checks whose odds come from those stats; flags open or close branches.

export type Who = "you" | "mom" | "rohit" | "tpo" | "ai" | "unknown" | "narrator" | "dad" | "sir" | "senior" | "tanaka";
export type Place = "room" | "coaching" | "campus" | "canteen" | "hackathon" | "narita" | "tokyo" | "office";
export interface Line { who: Who; text: string }
export interface Effect { savings?: number; hope?: number; skill?: number; network?: number; flag?: string }
export interface Life { skill: number; network: number; savings: number; hope: number; flags: string[]; offerCompany?: string }
export interface Outcome { effect: Effect; reply: Line[] }
export interface Option {
  label: string;
  effect?: Effect;
  reply?: Line[];
  check?: { stat: string; chance: (l: Life) => number; success: Outcome; fail: Outcome };
}
export interface Chapter {
  id: string; day: number; title: string; eyebrow?: string; place?: Place;
  requires?: (l: Life) => boolean;
  lines: Line[] | ((l: Life) => Line[]);
  choice?: { prompt: string; options: Option[] };
}

export const NAMES: Record<Who, string> = {
  you: "You", mom: "Mom", rohit: "Rohit (batchmate)", tpo: "Mrs. Iyer, Placement Cell", ai: "HireBot 4.0", unknown: "Unknown caller",
  narrator: "", dad: "Papa", sir: "Sharma Sir, Physics", senior: "Aditi didi (senior)", tanaka: "Tanaka-san (mentor, Tokyo)",
};

const has = (l: Life, f: string) => l.flags.includes(f);
const pct = (n: number) => Math.max(5, Math.min(95, Math.round(n)));
export const linesOf = (c: Chapter, l: Life) => (typeof c.lines === "function" ? c.lines(l) : c.lines);

// ---------------- PROLOGUE: 12th grade to third year ----------------
export const PROLOGUE: Chapter[] = [
  {
    id: "p1", day: 0, title: "The Rank", eyebrow: "2024 · 12TH GRADE · KOTA", place: "coaching",
    lines: [
      { who: "narrator", text: "Kota. 6:40 AM. Batch 7 of 9. The tube light above row three has flickered for a year." },
      { who: "sir", text: "62 days to JEE. Those who sleep now will sleep forever. Those who practice will see IIT." },
      { who: "you", text: "I haven't seen home in eight months. I've seen this whiteboard every single day." },
      { who: "narrator", text: "Result day. All India Rank 48,213." },
      { who: "dad", text: "Arre, no problem beta. Drop a year and try again? Or take CS somewhere. CS is safe." },
    ],
    choice: {
      prompt: "Counselling closes tonight.",
      options: [
        { label: "Take the CSE seat at a private college", effect: { hope: 4 }, reply: [{ who: "dad", text: "Good. Four years go fast. Make them count." }] },
        { label: "Drop a year and write JEE again", check: { stat: "Skill", chance: () => 30,
          success: { effect: { skill: 8, hope: 6, flag: "dropper" }, reply: [{ who: "narrator", text: "One more year in Kota. AIR 9,870. Same city, better branch: core CSE." }] },
          fail: { effect: { hope: -8, flag: "dropper" }, reply: [{ who: "narrator", text: "One more year in Kota. AIR 47,990. Same college. One year older." }] } } },
      ],
    },
  },
  {
    id: "p2", day: 0, title: "The Seat", eyebrow: "2024 · FIRST YEAR", place: "campus",
    lines: [
      { who: "narrator", text: "August 2024. A college you'd never heard of. CSE. Your name is on the hostel list." },
      { who: "senior", text: "Welcome to SVIT, juniors. Rule one: 75% attendance. Rule two: nobody from here gets placed by sitting in class." },
      { who: "you", text: "Then how do people get placed?" },
      { who: "senior", text: "DSA. Projects. People. And luck. Mostly the first three." },
    ],
    choice: {
      prompt: "First semester. Where do your evenings go?",
      options: [
        { label: "LeetCode every night", effect: { skill: 10, hope: -2 }, reply: [{ who: "you", text: "Two Sum took me two hours. Day 40, I did it in four minutes." }] },
        { label: "Join the tech fest committee", effect: { network: 12, hope: 4 }, reply: [{ who: "senior", text: "You know half the college now. That matters more than people admit." }] },
        { label: "It's first year. Enjoy it.", effect: { hope: 8, skill: -2 }, reply: [{ who: "narrator", text: "Best semester of your life. The CGPA disagrees." }] },
      ],
    },
  },
  {
    id: "p2b", day: 0, title: "Konnichiwa?", eyebrow: "2025 · FIRST YEAR, SPRING", place: "canteen",
    lines: [
      { who: "narrator", text: "A poster on the canteen notice board: JAPANESE LANGUAGE CLUB · JLPT N5 IN 6 MONTHS · FREE." },
      { who: "rohit", text: "Japanese? Bro, why. Just learn React." },
      { who: "senior", text: "Two of our seniors interned in Tokyo last year. Both had cleared N5." },
    ],
    choice: {
      prompt: "Saturday mornings, for six months.",
      options: [
        { label: "Sign up. Hajimemashite.", effect: { flag: "japanese", skill: 2, hope: -1 }, reply: [{ who: "you", text: "Hiragana week one. My notebook looks like a ransom note." }] },
        { label: "Skip it. More DSA.", effect: { skill: 5 }, reply: [{ who: "rohit", text: "Correct decision. Probably." }] },
      ],
    },
  },
  {
    id: "p3", day: 0, title: "The Guarantee", eyebrow: "2025 · SECOND YEAR", place: "canteen",
    lines: [
      { who: "narrator", text: "Second year. The canteen becomes your office. Chai is ₹10. Udhaar is not allowed." },
      { who: "rohit", text: "Bro, a senior got a 12 LPA internship after one 'certified' online course. ₹14,999. 100% placement guarantee." },
      { who: "you", text: "A course that guarantees placement. Either it's magic or it's a scam." },
      { who: "senior", text: "Nobody can guarantee you a job. People who say they can are selling the guarantee, not the job." },
    ],
    choice: {
      prompt: "The course has a ₹2,000 'seat booking' offer ending tonight.",
      options: [
        { label: "Book the seat for ₹2,000", effect: { savings: -2000, hope: -4 }, reply: [{ who: "narrator", text: "The 'mentor' stopped joining calls in week two. The refund policy was a PDF with no email on it." }] },
        { label: "Join the coding club instead", effect: { skill: 8, network: 5 }, reply: [{ who: "senior", text: "Good. Free, and the people there actually ship things." }] },
      ],
    },
  },
  {
    id: "p4", day: 0, title: "The AI Year", eyebrow: "2026 · THIRD YEAR", place: "hackathon",
    lines: [
      { who: "narrator", text: "Third year. ChatGPT writes half the assignments. Every LinkedIn bio says 'AI Engineer'." },
      { who: "rohit", text: "Bro, why even learn anything now? AI will do it." },
      { who: "you", text: "If AI does everything, what exactly am I bringing to the interview?" },
      { who: "narrator", text: "Your first hackathon. 24 hours. It's 3:41 AM and the demo is at 9." },
    ],
    choice: {
      prompt: "Your project half works.",
      options: [
        { label: "Ship something small that really works", effect: { skill: 10, hope: 6 }, reply: [{ who: "you", text: "We didn't win. But I can explain every line of it." }] },
        { label: "Paste a template and fake the demo", check: { stat: "Luck", chance: () => 35,
          success: { effect: { network: 10, hope: -3 }, reply: [{ who: "narrator", text: "Nobody noticed. Second place. It feels like nothing." }] },
          fail: { effect: { hope: -8 }, reply: [{ who: "narrator", text: "A judge asked one question. You couldn't answer it." }] } } },
      ],
    },
  },
  {
    id: "p5", day: 0, title: "The Tokyo Email", eyebrow: "2026 · THIRD YEAR, WINTER", place: "room",
    lines: (l) => [
      { who: "tpo", text: "Forwarding: Sakura Systems, Tokyo. 3-month summer internship. Two seats. Visa, flights and stay paid." },
      { who: "you", text: has(l, "japanese") ? "I have N5. I can read the job post. Mostly." : "Tokyo. I can say 'arigato'. That's it." },
      { who: "rohit", text: "Bro, 600 people will apply. Don't waste your time." },
    ],
    choice: {
      prompt: "The interview is next week, in English and a little Japanese.",
      options: [
        { label: "Apply and prepare like crazy", check: { stat: "Skill + Network + Japanese",
          chance: (l) => pct(8 + l.skill * 0.55 + l.network * 0.25 + (has(l, "japanese") ? 25 : 0)),
          success: { effect: { flag: "japan", hope: 12 }, reply: [{ who: "narrator", text: "They ended the interview with 'yoroshiku onegaishimasu'. You're going to Tokyo." }] },
          fail: { effect: { hope: -6 }, reply: [{ who: "narrator", text: "Rejected. They picked someone with JLPT N4 and two internships." }] } } },
        { label: "Skip it. Focus on India placements.", effect: { skill: 4 }, reply: [{ who: "you", text: "Maybe next year. Maybe never." }] },
      ],
    },
  },
];

// ---------------- JAPAN ARC (only if you passed the Tokyo check) ----------------
export const JAPAN: Chapter[] = [
  {
    id: "j1", day: 0, title: "First Time Abroad", eyebrow: "SUMMER 2026 · NARITA", place: "narita", requires: (l) => has(l, "japan"),
    lines: [
      { who: "narrator", text: "Narita, 6:10 AM. The train is scheduled for 6:12. It arrives at 6:12. Exactly." },
      { who: "you", text: "Nobody is talking. Not even on phones. My suitcase wheels are the loudest thing in Japan." },
      { who: "tanaka", text: "Welcome! Small things: no eating while walking, stand on the left, and trash goes in four different bins." },
    ],
    choice: {
      prompt: "Tanaka-san introduces you to the team.",
      options: [
        { label: "Bow and say 'yoroshiku onegaishimasu'", check: { stat: "Japanese", chance: (l) => (has(l, "japanese") ? 90 : 45),
          success: { effect: { network: 8, hope: 4 }, reply: [{ who: "tanaka", text: "Perfect! Everyone is calling you 'the polite one' now." }] },
          fail: { effect: { hope: -2 }, reply: [{ who: "narrator", text: "You bowed straight into the door frame. Polite laughter. Very polite." }] } } },
        { label: "Go for a handshake", effect: { network: 2 }, reply: [{ who: "narrator", text: "Tanaka-san shakes your hand, slightly surprised, and then bows anyway." }] },
      ],
    },
  },
  {
    id: "j2", day: 0, title: "The Food Problem", eyebrow: "TOKYO · WEEK 1", place: "tokyo", requires: (l) => has(l, "japan"),
    lines: [
      { who: "you", text: "I'm vegetarian. Everything here has dashi. Dashi is fish. The 'vegetable' sandwich has ham." },
      { who: "narrator", text: "Day 4. You have eaten eleven onigiri and one very sad banana." },
    ],
    choice: {
      prompt: "Dinner with the team at an izakaya tonight.",
      options: [
        { label: "Learn to say 'niku nashi, sakana nashi' (no meat, no fish)", check: { stat: "Japanese", chance: (l) => (has(l, "japanese") ? 80 : 40),
          success: { effect: { hope: 8, network: 6 }, reply: [{ who: "narrator", text: "The chef made you a special plate of grilled vegetables and tofu. You almost cried." }] },
          fail: { effect: { hope: -6 }, reply: [{ who: "narrator", text: "They brought 'vegetarian' ramen. Pork broth. You ate the noodles and smiled." }] } } },
        { label: "Find the one Indian restaurant in Shinjuku", effect: { savings: -1500, hope: 6 }, reply: [{ who: "you", text: "₹1,500 for dal makhani. Worth every yen." }] },
        { label: "Survive on konbini onigiri", effect: { savings: 600, hope: -5 }, reply: [{ who: "narrator", text: "Cheap. Efficient. Spiritually empty." }] },
      ],
    },
  },
  {
    id: "j3", day: 0, title: "'Interesting'", eyebrow: "TOKYO · WEEK 3", place: "office", requires: (l) => has(l, "japan"),
    lines: [
      { who: "narrator", text: "Your first code review comes back: 'This is interesting. Maybe consider another approach.'" },
      { who: "you", text: "Interesting is good, right?" },
      { who: "tanaka", text: "In Japan, 'interesting' means... please rewrite. Gently." },
    ],
    choice: {
      prompt: "The design meeting is tomorrow.",
      options: [
        { label: "Ask directly in the meeting", check: { stat: "Network", chance: (l) => pct(35 + l.network * 0.6),
          success: { effect: { skill: 6, network: 4 }, reply: [{ who: "narrator", text: "Silence. Then your manager nods. After the meeting she says, quietly, 'good question'." }] },
          fail: { effect: { hope: -5 }, reply: [{ who: "narrator", text: "A very long silence. Someone coughs. The meeting moves on." }] } } },
        { label: "Talk to Tanaka-san over lunch first (nemawashi)", effect: { network: 8, skill: 4 }, reply: [{ who: "tanaka", text: "Now everyone already agrees. The meeting will take four minutes." }] },
        { label: "Rewrite it alone, stay till 10 PM", effect: { skill: 8, hope: -6 }, reply: [{ who: "narrator", text: "The overtime culture got you too. The code is better. You are not." }] },
      ],
    },
  },
  {
    id: "j4", day: 0, title: "Sayonara", eyebrow: "TOKYO · LAST DAY", place: "tokyo", requires: (l) => has(l, "japan"),
    lines: [
      { who: "narrator", text: "Last day. The team gives you a card signed by everyone, and a box of KitKats in twelve flavours." },
      { who: "tanaka", text: "The manager wants to talk to you. About next year." },
    ],
    choice: {
      prompt: "Return offer conversation.",
      options: [
        { label: "Walk in", check: { stat: "Skill + Network", chance: (l) => pct(15 + l.skill * 0.5 + l.network * 0.35),
          success: { effect: { flag: "ppo_japan", hope: 18 }, reply: [{ who: "narrator", text: "Pre-placement offer. Sakura Systems, Tokyo, after graduation." }] },
          fail: { effect: { network: 10, hope: 2 }, reply: [{ who: "narrator", text: "No return offer this year. But your LinkedIn now says 'Tokyo', and recruiters notice." }] } } },
      ],
    },
  },
];

// ---------------- FINAL YEAR: placement season (the inbox game), one chapter per day ----------------
export const CHAPTERS: Chapter[] = [
  {
    id: "d1", day: 1, title: "The Sheet", eyebrow: "FINAL YEAR · PLACEMENT SEASON",
    lines: (l) => [
      { who: "narrator", text: "Final year. 11:48 PM. The placement group pings." },
      { who: "tpo", text: "Placement season is open. Three companies are visiting campus this year. 412 students have registered." },
      has(l, "ppo_japan")
        ? { who: "you", text: "I have the Tokyo PPO. But it's conditional on graduating, and Mom wants me 'nearby'. One Indian offer as backup." }
        : { who: "you", text: "Three companies. Four hundred and twelve of us. Off-campus it is." },
      { who: "mom", text: "Beta, Sharma ji's son got placed in Bangalore. You also try properly, ok? Eat something." },
      { who: "you", text: "Seven days. One real offer. And an inbox that is mostly lies." },
    ],
  },
  {
    id: "d2", day: 2, title: "Rejected in 4 Seconds",
    lines: [
      { who: "narrator", text: "2:14 AM. Your phone lights up." },
      { who: "unknown", text: "\"Thank you for your interest. After careful review, we have decided not to move forward.\"" },
      { who: "you", text: "I applied four seconds ago. Who reviewed it carefully?" },
      { who: "rohit", text: "Bro, nobody. It's an AI screener. It reads keywords, not people." },
    ],
    choice: {
      prompt: "Rohit has a 'resume hack': paste the job description in white text so the AI reads it.",
      options: [
        { label: "Do the white-text hack", effect: { hope: -4 }, reply: [{ who: "you", text: "The hack got flagged. Now a human did read it." }] },
        { label: "Rewrite it honestly, project by project", effect: { hope: 4, skill: 2 }, reply: [{ who: "you", text: "Slower. But every line on it is real now." }] },
      ],
    },
  },
  {
    id: "d3", day: 3, title: "The Senior's Referral",
    lines: [
      { who: "rohit", text: "Bro bro bro. My senior got me a WFH internship. ₹45k a month. Two hours a day." },
      { who: "rohit", text: "Just a ₹1,999 'kit fee'. Refundable. I already paid. Want the link?" },
      { who: "you", text: "Refundable kit fee. For a job. That pays ₹45k for two hours." },
    ],
    choice: {
      prompt: "Rohit is waiting on WhatsApp.",
      options: [
        { label: "Send the link, pay ₹1,999", effect: { savings: -1999, hope: -6 }, reply: [{ who: "narrator", text: "The 'HR' number stopped replying an hour later. So did Rohit's." }] },
        { label: "\"Bro, that's a scam. Ask for a refund now.\"", effect: { hope: 4, network: 3 }, reply: [{ who: "rohit", text: "...they blocked me. Okay. You were right." }] },
      ],
    },
  },
  {
    id: "d4", day: 4, title: "The Interviewer Has No Face",
    lines: [
      { who: "ai", text: "Hello candidate. Please explain your best project in 60 seconds. Eye contact and filler words are being scored." },
      { who: "you", text: "I'm being interviewed by a model trained on people who already got the job." },
    ],
    choice: {
      prompt: "A ChatGPT answer is open in the other tab.",
      options: [
        { label: "Read the ChatGPT answer", effect: { hope: -5 }, reply: [{ who: "ai", text: "Reading behaviour detected. Authenticity score: 31%." }] },
        { label: "Just talk about what you built", check: { stat: "Skill", chance: (l) => pct(40 + l.skill * 0.6),
          success: { effect: { hope: 8, skill: 3 }, reply: [{ who: "ai", text: "Thank you. Your response has been forwarded to a human reviewer." }] },
          fail: { effect: { hope: -2 }, reply: [{ who: "you", text: "I blanked on my own project. Honest, though." }] } } },
      ],
    },
  },
  {
    id: "d5", day: 5, title: "Deepfake HR",
    lines: [
      { who: "unknown", text: "Hi! HR from Nexabyte here, on video. Congratulations, you're selected. My camera is a bit laggy, haha." },
      { who: "you", text: "The lips are half a second behind the voice. And nobody at Nexabyte interviewed me." },
      { who: "unknown", text: "Please share your Aadhaar and PAN so we can generate the offer letter. It expires in 30 minutes." },
    ],
    choice: {
      prompt: "The offer letter PDF is already in your inbox. It looks very real.",
      options: [
        { label: "Share Aadhaar + PAN", effect: { savings: -2500, hope: -8 }, reply: [{ who: "narrator", text: "Two days later, a loan app you never installed sends a repayment reminder." }] },
        { label: "Hang up, report it at cybercrime.gov.in", effect: { hope: 5 }, reply: [{ who: "you", text: "Hung up. Reported. Hands still shaking a bit." }] },
      ],
    },
  },
  {
    id: "d6", day: 6, title: "Mom Calls Again",
    lines: [{ who: "mom", text: "Beta, how are the interviews going? Everyone is asking." }],
    choice: {
      prompt: "She sounds hopeful.",
      options: [
        { label: "\"Going great, Mom! Almost there.\"", effect: { hope: -3 }, reply: [{ who: "mom", text: "I knew it! I'll tell Sharma aunty." }, { who: "you", text: "Now it has to be true." }] },
        { label: "Tell her the truth", effect: { hope: 8 }, reply: [{ who: "mom", text: "Arre, it's okay. One good one is enough. Come home for the weekend if you want." }] },
      ],
    },
  },
  {
    id: "d7", day: 7, title: "Last Day",
    lines: [
      { who: "rohit", text: "GOT IT. A real one. Took me 140 applications and zero kit fees." },
      { who: "you", text: "Last day of the season. The inbox is louder than ever." },
      { who: "narrator", text: "The Scammer knows exactly what you fall for now. So do you." },
    ],
  },
];

// ---------------- AFTER THE SEASON: internship, graduation, first job ----------------
export const AFTER: Chapter[] = [
  {
    id: "a1", day: 0, title: "Day One", eyebrow: "2027 · THE INTERNSHIP", place: "office", requires: (l) => !!l.offerCompany,
    lines: (l) => [
      { who: "narrator", text: `First day at ${l.offerCompany}. A laptop, an ID card, and 400 Slack channels.` },
      { who: "senior", text: "Small tip from someone who survived: the interns who convert are the ones who ask early, not the ones who pretend." },
    ],
    choice: {
      prompt: "Your first ticket is in a codebase older than you.",
      options: [
        { label: "Ask questions all week, ship one small fix", check: { stat: "Skill + Network", chance: (l) => pct(30 + l.skill * 0.45 + l.network * 0.35),
          success: { effect: { flag: "fulltime", hope: 15 }, reply: [{ who: "narrator", text: "Week 10. Your manager: 'We'd like to make you a full-time offer.'" }] },
          fail: { effect: { hope: -4 }, reply: [{ who: "narrator", text: "Good feedback. No headcount. 'Market is tough this year.'" }] } } },
        { label: "Pretend you understand everything", effect: { hope: -6 }, reply: [{ who: "narrator", text: "The ticket took six weeks. Nobody said anything. That's how you knew." }] },
      ],
    },
  },
  {
    id: "a2", day: 0, title: "Convocation", eyebrow: "2028 · GRADUATION", place: "campus",
    lines: (l) => [
      { who: "narrator", text: "Convocation. Papa is wearing the suit from his wedding. It still fits. Almost." },
      { who: "dad", text: "Four years. From Kota to this. Proud of you, beta." },
      { who: "mom", text: has(l, "ppo_japan") ? "Tokyo is so far... but okay. Send photos. Eat properly. Find vegetarian food." : "Sharma ji's son? Who is Sharma ji? Today is your day." },
    ],
  },
];

export interface Ending { title: string; line: string; tone: "won" | "lost" }
export function lifeEnding(l: Life, seasonWon: boolean): Ending {
  if (has(l, "ppo_japan")) return { title: "TOKYO", line: "Software Engineer, Sakura Systems. You still bow into door frames sometimes.", tone: "won" };
  if (has(l, "fulltime")) return { title: "HIRED", line: `Full-time at ${l.offerCompany}. Your first salary goes to a new phone for Papa.`, tone: "won" };
  if (seasonWon) return { title: "INTERN, STILL HUNTING", line: "No conversion, but you can spot a scam in two seconds now. That's a skill.", tone: "won" };
  if (l.skill >= 45) return { title: "OFF-CAMPUS", line: "No campus offer. Six months later, a startup hires you off a GitHub project.", tone: "won" };
  if (has(l, "japan")) return { title: "SEASON TWO", line: "The Tokyo line on your resume gets you callbacks. Next season is yours.", tone: "lost" };
  return { title: "SEASON TWO", line: "Off-campus season starts next month. The Scammer is already writing your inbox.", tone: "lost" };
}

export const EPILOGUE: Record<string, string> = {
  won: "Mom forwards your offer letter to the family group. Sharma ji reacts with 👍.",
  broke: "You call home for money. Mom doesn't ask why. That's somehow worse.",
  burnout: "You close LinkedIn. You open it again ten minutes later.",
  timeout: "Off-campus season starts next month. The Scammer is already writing your inbox.",
  playing: "",
};
