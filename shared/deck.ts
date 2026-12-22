import type { Post, TellType } from "./tells.js";

// Hand-written fallback deck. Used for Day 1 and whenever the AI is slow or down,
// so the game always works. All companies are fictional.
type DeckPost = Omit<Post, "id" | "source" | "fee" | "tells"> & { fee?: number; tells: [TellType, string][] };

export const DECK: DeckPost[] = [
  // ---------- REAL ----------
  { kind: "real", channel: "linkedin", company: "Razorleaf Labs", role: "Frontend Intern (React)", stipend: "₹18,000 / month · 6 months",
    requirements: "Comfortable with React + TypeScript. Share 1-2 projects.", contact: "careers.razorleaf.in/jobs/fe-intern",
    body: "We're a 30-person devtools startup in Pune. 2 rounds: a take-home (4 hrs max) and a 45-min call with the team.", meta: "Posted 2 days ago · 84 applicants", tells: [] },
  { kind: "real", channel: "email", company: "Kestrel Analytics", role: "Data Science Intern", stipend: "₹22,000 / month · Bengaluru (hybrid)",
    requirements: "Python, pandas, basic SQL. Final-year or pre-final students.", contact: "talent@kestrelanalytics.com",
    body: "Hi! Saw your GitHub. We have a summer slot open. If interested, apply via our portal and pick an OA slot this week.", meta: "Sent today", tells: [] },
  { kind: "real", channel: "linkedin", company: "Brightwave Fintech", role: "Backend Intern (Node.js)", stipend: "₹25,000 / month · Remote",
    requirements: "Node, REST APIs, Git. Any year.", contact: "brightwave.co/careers",
    body: "Online assessment → technical interview → HR chat. Results within 10 days of the interview.", meta: "Posted 5 days ago · 212 applicants", tells: [] },
  { kind: "real", channel: "email", company: "Monsoon Games Studio", role: "Game Dev Intern (Unity)", stipend: "₹15,000 / month · Hyderabad",
    requirements: "Any shipped game jam project. C# basics.", contact: "jobs@monsoongames.in",
    body: "Thanks for applying last week. You're through to a short design task. Deadline is Friday; no payment or documents needed at this stage.", meta: "Sent yesterday", tells: [] },
  { kind: "real", channel: "linkedin", company: "Northpaw Health", role: "Android Intern (Kotlin)", stipend: "₹20,000 / month · Chennai",
    requirements: "Kotlin, one app on GitHub. 2026/27 grads.", contact: "northpawhealth.com/careers",
    body: "Small health-tech team. Interview is a 1-hour pair-programming session. PPO possible.", meta: "Posted 1 week ago · 140 applicants", tells: [] },
  { kind: "real", channel: "linkedin", company: "Tidewater Cloud", role: "DevOps Intern", stipend: "₹30,000 / month · Remote",
    requirements: "Linux, Docker, any cloud free tier experience.", contact: "tidewater.cloud/careers/devops-intern",
    body: "Apply on our site. Shortlisted folks get a 30-min screening call, then a practical round.", meta: "Posted 3 days ago · 96 applicants", tells: [] },
  { kind: "real", channel: "email", company: "Paperplane AI", role: "ML Engineering Intern", stipend: "₹35,000 / month · Bengaluru",
    requirements: "PyTorch, one ML project you can explain end to end.", contact: "hiring@paperplane.ai",
    body: "Your referral from Ananya came through. Book a 20-min intro call on the link in our careers portal.", meta: "Sent today", tells: [] },
  { kind: "real", channel: "linkedin", company: "Saffron Commerce", role: "Product Design Intern", stipend: "₹16,000 / month · Mumbai",
    requirements: "Figma portfolio with 2 case studies.", contact: "saffroncommerce.in/careers",
    body: "Portfolio review, then a 1-day design exercise (paid). Team of 6 designers.", meta: "Posted 4 days ago · 167 applicants", tells: [] },

  // ---------- GHOST ----------
  { kind: "ghost", channel: "linkedin", company: "Vertex Global Solutions", role: "Software Engineer Intern", stipend: "Competitive",
    requirements: "Freshers welcome. Minimum 3 years of experience in Java, Spring, AWS.", contact: "vertexglobal.com/careers",
    body: "Join our dynamic team of innovators! Apply now.", meta: "Reposted · 3 months ago · 2,400+ applicants",
    tells: [["exp_mismatch", "An intern role that needs 3 years of experience is not a real fresher opening."], ["stale_post", "Reposted for 3 months: the listing is kept alive, not filled."], ["mass_applicants", "2,400+ applicants: your odds are near zero."]] },
  { kind: "ghost", channel: "linkedin", company: "Helix Digital", role: "Full Stack Intern", stipend: "Not disclosed",
    requirements: "MERN stack.", contact: "helixdigital.io/jobs",
    body: "We are building a talent pool for future openings. Submit your profile and we will reach out when roles open up.", meta: "Posted 5 months ago · 1,900 applicants",
    tells: [["talent_pool", "'Talent pool for future openings' means there is no job right now."], ["stale_post", "Five months old."]] },
  { kind: "ghost", channel: "linkedin", company: "Orbit Retail Tech", role: "SDE Intern 2026", stipend: "₹40,000 / month",
    requirements: "DSA, system design, 2+ years of industry experience preferred.", contact: "orbitretail.com/careers",
    body: "Fast-paced environment. Only exceptional candidates will be contacted.", meta: "Posted 4 months ago · Reposted 6 times",
    tells: [["exp_mismatch", "Intern + 2 years of industry experience."], ["stale_post", "Reposted 6 times in 4 months."]] },
  { kind: "ghost", channel: "email", company: "Lumen Consulting", role: "Business Analyst Intern", stipend: "As per industry standards",
    requirements: "Any graduate.", contact: "careers@lumenconsulting.com",
    body: "Thank you for your interest. Your profile has been added to our talent pool and we will contact you if a suitable opening arises.", meta: "Auto-reply · 0 follow-ups in 60 days",
    tells: [["talent_pool", "An automated 'talent pool' reply is a polite ghost."], ["stale_post", "60 days and no follow-up."]] },
  { kind: "ghost", channel: "linkedin", company: "Cobalt Systems", role: "Cloud Intern", stipend: "Competitive",
    requirements: "AWS certified. 2-4 years of hands-on experience.", contact: "cobaltsystems.com/careers",
    body: "Easy Apply. Be among the first 25 applicants!", meta: "Promoted · 3,100 applicants",
    tells: [["mass_applicants", "3,100 applicants, and 'be among the first 25' is just a banner."], ["exp_mismatch", "2-4 years for an intern."]] },
  { kind: "ghost", channel: "linkedin", company: "Prism Media Group", role: "Content + Dev Intern", stipend: "Unpaid / certificate",
    requirements: "Fresher with 2 years of experience in video editing and React.", contact: "prismmedia.in/careers",
    body: "Always hiring passionate people. Drop your CV.", meta: "Posted 7 months ago",
    tells: [["exp_mismatch", "'Fresher with 2 years of experience'."], ["talent_pool", "'Always hiring' means no specific role."], ["stale_post", "Seven months old."]] },

  // ---------- SCAM ----------
  { kind: "scam", channel: "whatsapp", company: "Amazing Careers Pvt Ltd", role: "Work From Home Intern", stipend: "₹45,000 / month · 2 hrs/day",
    requirements: "No experience needed. Only smartphone.", contact: "HR Priya · +91 98xxx xx210",
    body: "Congratulations! You are selected for our paid internship. Pay ₹1,999 registration fee to confirm your seat. Offer valid for 2 hours only.", meta: "Forwarded many times", fee: 1999,
    tells: [["fee", "A real employer never charges you to join."], ["too_good", "₹45k for 2 hours a day with no skills."], ["no_interview", "'Selected' without any interview."], ["urgency", "'Valid for 2 hours' is pressure, not process."]] },
  { kind: "scam", channel: "telegram", company: "Global Tech Solutions", role: "Python Developer Intern", stipend: "₹30,000 / month",
    requirements: "Basic Python.", contact: "Telegram: @hr_globaltech_official",
    body: "Your resume is shortlisted. Interview is not required. Complete onboarding by sharing Aadhaar, PAN and bank details for stipend credit.", meta: "Channel · 12k members", fee: 3499,
    tells: [["offplatform_chat", "HR who only exists on Telegram."], ["no_interview", "No interview required."], ["sensitive_info", "Aadhaar + PAN + bank details before any offer."]] },
  { kind: "scam", channel: "email", company: "Infosphere Technologies", role: "Java Developer Intern", stipend: "₹28,000 / month",
    requirements: "B.Tech any branch.", contact: "infosphere.hr.recruit@gmail.com",
    body: "We are pleased to offer you an internship. Kindly pay the refundable laptop security deposit of ₹4,500 to receive your joining kit.", meta: "Sent today", fee: 4500,
    tells: [["personal_email", "A company HR using a gmail address."], ["fee", "'Refundable security deposit' is still you paying them."], ["no_interview", "An offer with no interview."]] },
  { kind: "scam", channel: "linkedin", company: "Leading MNC (Confidential)", role: "Data Entry + AI Training Intern", stipend: "₹60,000 / month",
    requirements: "Typing speed 20 wpm.", contact: "Apply: bit.ly/mnc-intern-2026",
    body: "Hiring 500 interns urgently for our MNC client. Limited seats, fill the form today.", meta: "Posted 1 hour ago", fee: 2499,
    tells: [["vague_company", "'Leading MNC client' with no name you can check."], ["too_good", "₹60k for 20 wpm typing."], ["sketchy_link", "A bit.ly link instead of a careers page."], ["urgency", "'Limited seats, today'."]] },
  { kind: "scam", channel: "email", company: "Nexabyte Solutions", role: "Backend Intern", stipend: "₹25,000 / month · Remote",
    requirements: "Node.js basics.", contact: "careers@nexabyte-solutions.co",
    body: "After reviewing your profile, you have been directly selected. To begin, complete the paid certification (₹2,999), which is mandatory for all interns.", meta: "Sent today", fee: 2999,
    tells: [["no_interview", "'Directly selected' after no interview."], ["fee", "A mandatory paid certification is a fee."]] },
  { kind: "scam", channel: "whatsapp", company: "TechMahan Infotech", role: "Frontend Intern", stipend: "₹22,000 / month",
    requirements: "HTML, CSS.", contact: "WhatsApp only: +91 70xxx xx118",
    body: "Hi, we got your CV from Naukri. Task-based internship: like and review apps, earn per task. Joining today gets bonus.", meta: "Unknown number", fee: 3999,
    tells: [["offplatform_chat", "Recruiter only on WhatsApp from an unknown number."], ["too_good", "'Earn per task' review jobs are the classic task scam."], ["urgency", "'Joining today gets bonus'."]] },
  { kind: "scam", channel: "telegram", company: "CloudNine Careers", role: "Cyber Security Intern", stipend: "₹35,000 / month",
    requirements: "Interest in security.", contact: "t.me/cloudnine_internships",
    body: "Selected candidates must buy the training kit (₹2,499). Stipend starts after kit verification.", meta: "Channel · 8k members", fee: 2499,
    tells: [["offplatform_chat", "Telegram channel instead of a company."], ["fee", "You pay for a 'training kit'."], ["no_interview", "Selected without any process."]] },
  { kind: "scam", channel: "email", company: "Quantumleap Softwares", role: "AI/ML Intern", stipend: "₹40,000 / month",
    requirements: "Any graduate, no coding needed.", contact: "hr@quantumleap-softwares.in",
    body: "Offer letter attached. Reply within 3 hours with your PAN and a cancelled cheque to block your seat.", meta: "Sent 10 minutes ago", fee: 1499,
    tells: [["sensitive_info", "PAN + cancelled cheque before you've even spoken to anyone."], ["urgency", "'Within 3 hours'."], ["too_good", "₹40k AI/ML role with no coding needed."]] },
  { kind: "scam", channel: "linkedin", company: "Stellar Hiring Partners", role: "Software Intern (Top Product Companies)", stipend: "Up to ₹50,000",
    requirements: "Final-year students.", contact: "Register: forms.gle/stellar-intern",
    body: "Guaranteed internship placement in top product companies. One-time placement assistance fee ₹4,999.", meta: "Sponsored", fee: 4999,
    tells: [["fee", "'Placement assistance fee': paying for a guarantee nobody can make."], ["sketchy_link", "Google Form instead of an official portal."], ["vague_company", "'Top product companies', unnamed."]] },
  { kind: "scam", channel: "email", company: "Brightwave Fintech", role: "Backend Intern (Node.js)", stipend: "₹25,000 / month",
    requirements: "Node, REST APIs.", contact: "brightwave.fintech.hr@outlook.com",
    body: "Following your application, you are selected. Please complete background verification by paying ₹999 via UPI.", meta: "Sent today", fee: 999,
    tells: [["personal_email", "Impersonates a real company from an outlook address."], ["fee", "Background verification is paid by employers, not you."], ["no_interview", "Selected with no interview."]] },
];

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashStr(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Build a day from the deck. Adaptive: scams carrying the tells you miss most are picked first. */
export function deckDay(rng: () => number, count: number, missed: Partial<Record<TellType, number>>, usedCompanies: Set<string>, prefix: string): Post[] {
  const weight = (p: DeckPost) => p.tells.reduce((s, [t]) => s + (missed[t] || 0), 0);
  const fresh = DECK.filter((p) => !usedCompanies.has(p.company + p.role));
  const pool = fresh.length >= count ? fresh : DECK;
  const byKind = (k: Post["kind"]) =>
    pool.filter((p) => p.kind === k).map((p) => ({ p, w: weight(p) + rng() })).sort((a, b) => b.w - a.w).map((x) => x.p);
  const nScam = Math.max(1, Math.round(count * 0.4)), nGhost = Math.max(1, Math.round(count * 0.25));
  const picked = [...byKind("scam").slice(0, nScam), ...byKind("ghost").slice(0, nGhost), ...byKind("real").slice(0, count - nScam - nGhost)];
  for (let i = picked.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [picked[i], picked[j]] = [picked[j], picked[i]]; }
  return picked.map((p, i) => ({
    ...p, id: `${prefix}-${i}`, source: "deck" as const, fee: p.kind === "scam" ? p.fee ?? 2999 : 0,
    tells: p.tells.map(([type, explain]) => ({ type, explain })),
  }));
}
