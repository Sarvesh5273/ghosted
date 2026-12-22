// The story of one placement season in the AI era. One chapter plays the night before each day.

export type Who = "you" | "mom" | "rohit" | "tpo" | "ai" | "unknown" | "narrator" | "dad" | "sir" | "senior";
export type Place = "room" | "coaching" | "campus" | "canteen" | "hackathon";
export interface Line { who: Who; text: string }
export interface Effect { savings?: number; hope?: number }
export interface Option { label: string; effect: Effect; reply: Line[] }
export interface Chapter { id: string; day: number; title: string; eyebrow?: string; place?: Place; lines: Line[]; choice?: { prompt: string; options: Option[] } }

export const NAMES: Record<Who, string> = {
  you: "You", mom: "Mom", rohit: "Rohit (batchmate)", tpo: "Mrs. Iyer, Placement Cell", ai: "HireBot 4.0", unknown: "Unknown caller", narrator: "", dad: "Papa", sir: "Sharma Sir, Physics", senior: "Aditya bhaiya (senior)",
};

export const CHAPTERS: Chapter[] = [
  {
    id: "d1", day: 1, title: "The Sheet", eyebrow: "FINAL YEAR · PLACEMENT SEASON",
    lines: [
      { who: "narrator", text: "Final year. 11:48 PM. The placement group pings." },
      { who: "tpo", text: "Placement season is open. Three companies are visiting campus this year. 412 students have registered." },
      { who: "you", text: "Three companies. Four hundred and twelve of us. Off-campus it is." },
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
        { label: "Rewrite it honestly, project by project", effect: { hope: 4 }, reply: [{ who: "you", text: "Slower. But every line on it is real now." }] },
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
        { label: "\"Bro, that's a scam. Ask for a refund now.\"", effect: { hope: 4 }, reply: [{ who: "rohit", text: "...they blocked me. Okay. You were right." }] },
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
        { label: "Just talk about what you built", effect: { hope: 6 }, reply: [{ who: "ai", text: "Thank you. Your response has been forwarded to a human reviewer." }] },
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
    lines: [
      { who: "mom", text: "Beta, how are the interviews going? Everyone is asking." },
    ],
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

export const EPILOGUE: Record<string, string> = {
  won: "Mom forwards your offer letter to the family group. Sharma ji reacts with 👍.",
  broke: "You call home for money. Mom doesn't ask why. That's somehow worse.",
  burnout: "You close LinkedIn. You open it again ten minutes later.",
  timeout: "Off-campus season starts next month. The Scammer is already writing your inbox.",
  playing: "",
};

// Before final year: how a student gets here.
export const PROLOGUE: Chapter[] = [
  {
    id: "p1", day: 0, title: "The Rank", eyebrow: "PROLOGUE · 12TH GRADE · KOTA", place: "coaching",
    lines: [
      { who: "narrator", text: "Kota. 6:40 AM. Batch 7 of 9. The tube light above row three has flickered for a year." },
      { who: "sir", text: "62 days to JEE. Those who sleep now will sleep forever. Those who practice will see IIT." },
      { who: "you", text: "I haven't seen home in eight months. I've seen this whiteboard every single day." },
      { who: "narrator", text: "Result day. All India Rank 48,213." },
      { who: "dad", text: "Arre, no problem beta. Engineering is engineering. Take computer science. CS is safe." },
    ],
  },
  {
    id: "p2", day: 0, title: "The Seat", eyebrow: "PROLOGUE · FIRST YEAR", place: "campus",
    lines: [
      { who: "narrator", text: "Counselling round 4. A private college you'd never heard of. CSE seat confirmed." },
      { who: "senior", text: "Welcome to SVIT, juniors. Rule one: 75% attendance. Rule two: nobody from here gets placed by sitting in class." },
      { who: "you", text: "Then how do people get placed?" },
      { who: "senior", text: "DSA. Projects. LinkedIn. And a lot of luck. Mostly the first three." },
    ],
    choice: {
      prompt: "Your first night in the hostel. The laptop is open.",
      options: [
        { label: "Start LeetCode from day one", effect: { hope: 5 }, reply: [{ who: "you", text: "Two Sum took me two hours. It's a start." }] },
        { label: "It's first year. Enjoy it.", effect: { hope: -2 }, reply: [{ who: "narrator", text: "You'll start next semester. Probably." }] },
      ],
    },
  },
  {
    id: "p3", day: 0, title: "The Guarantee", eyebrow: "PROLOGUE · SECOND YEAR", place: "canteen",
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
        { label: "Join the coding club instead", effect: { hope: 4 }, reply: [{ who: "senior", text: "Good. Free, and the people there actually ship things." }] },
      ],
    },
  },
  {
    id: "p4", day: 0, title: "The AI Year", eyebrow: "PROLOGUE · THIRD YEAR", place: "hackathon",
    lines: [
      { who: "narrator", text: "Third year. ChatGPT writes half the assignments. Every LinkedIn bio says 'AI Engineer'." },
      { who: "rohit", text: "Bro, why even learn anything now? AI will do it." },
      { who: "you", text: "If AI does everything, what exactly am I bringing to the interview?" },
      { who: "narrator", text: "Your first hackathon. 24 hours. It's 3:41 AM and the demo is at 9." },
    ],
    choice: {
      prompt: "Your project half works.",
      options: [
        { label: "Ship something small that really works", effect: { hope: 6 }, reply: [{ who: "you", text: "We didn't win. But I can explain every line of it." }] },
        { label: "Paste a template and fake the demo", effect: { hope: -5 }, reply: [{ who: "narrator", text: "A judge asked one question. You couldn't answer it." }] },
      ],
    },
  },
];
