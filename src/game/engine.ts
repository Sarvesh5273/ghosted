import { TELLS, type Field, type Post, type Stamp, type TellType } from "../../shared/tells";
import { hashStr, mulberry32 } from "../../shared/deck";

export const MAX_DAYS = 7;
export const START_SAVINGS = 9000;
export const DAILY_COST = 350;

export type NewsKind = "scam_hit" | "ghosted" | "oa" | "interview" | "offer" | "rejected" | "daily";
export interface News { id: string; kind: NewsKind; due: number; company: string; text: string; savings: number; hope: number; stipend?: string }

export interface Stats {
  applied: number; ghosted: number; scamsFell: number; scamsDodged: number; reportedReal: number;
  realMissed: number; oas: number; interviews: number; flagsRight: number; flagsWrong: number; lost: number;
}

export interface DebriefRow { post: Post; stamp: Stamp; correct: boolean; flagged: Field[]; caughtTells: TellType[]; note: string; hope: number }

export type Status = "playing" | "won" | "broke" | "burnout" | "timeout";

export interface Season {
  mode: "daily" | "endless";
  seed: number;
  day: number;
  savings: number;
  hope: number;
  posts: Post[];
  stamps: Record<string, Stamp>;
  flags: Record<string, Field[]>;
  pending: News[];
  morning: News[];
  feed: News[];
  taunt: string;
  stats: Stats;
  missed: Partial<Record<TellType, number>>;
  caught: Partial<Record<TellType, number>>;
  usedCompanies: string[];
  offer: { company: string; stipend: string } | null;
  status: Status;
  skill: number;
  network: number;
  lifeFlags: string[];
}

const emptyStats = (): Stats => ({ applied: 0, ghosted: 0, scamsFell: 0, scamsDodged: 0, reportedReal: 0, realMissed: 0, oas: 0, interviews: 0, flagsRight: 0, flagsWrong: 0, lost: 0 });

export function newSeason(mode: Season["mode"], seed: number): Season {
  return {
    mode, seed, day: 0, savings: START_SAVINGS, hope: 100, posts: [], stamps: {}, flags: {}, pending: [], morning: [], feed: [],
    taunt: "", stats: emptyStats(), missed: {}, caught: {}, usedCompanies: [], offer: null, status: "playing",
    skill: 20, network: 10, lifeFlags: [],
  };
}

export const postsForDay = (day: number) => Math.min(10, 5 + day);
export const secondsForDay = (day: number) => Math.round(postsForDay(day) * Math.max(6.5, 10.5 - day * 0.6));

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function statusOf(s: Season): Status {
  if (s.offer) return "won";
  if (s.savings <= 0) return "broke";
  if (s.hope <= 0) return "burnout";
  return "playing";
}

/** Morning: deliver everything due today, charge daily costs, load today's posts. */
export function startDay(prev: Season, posts: Post[], taunt: string): Season {
  const s: Season = { ...prev, day: prev.day + 1, posts, stamps: {}, flags: {}, taunt };
  const due = s.pending.filter((n) => n.due <= s.day);
  s.pending = s.pending.filter((n) => n.due > s.day);
  if (s.day > 1) {
    due.push({ id: `daily-${s.day}`, kind: "daily", due: s.day, company: "", text: `Mess bill + rent: −₹${DAILY_COST}. Three batchmates posted offers on LinkedIn.`, savings: -DAILY_COST, hope: -3 });
  }
  applyNews(s, due);
  s.morning = due;
  s.usedCompanies = [...s.usedCompanies, ...posts.map((p) => p.company + p.role)].slice(-60);
  s.status = statusOf(s);
  return s;
}

function applyNews(s: Season, list: News[]) {
  for (const n of list) {
    s.savings = Math.max(0, s.savings + n.savings);
    s.hope = clamp(s.hope + n.hope, 0, 100);
    if (n.savings < 0 && n.kind === "scam_hit") s.stats.lost += -n.savings;
    if (n.kind === "offer" && !s.offer) s.offer = { company: n.company, stipend: n.stipend || "" };
    if (n.kind === "oa") s.stats.oas++;
    if (n.kind === "interview") s.stats.interviews++;
    if (n.kind === "ghosted") s.stats.ghosted++;
  }
  s.feed = [...list.filter((n) => n.kind !== "daily"), ...s.feed].slice(0, 30);
}

/** Evening: resolve every stamp. Consequences are scheduled for later days, like real life. */
export function endDay(prev: Season): { season: Season; rows: DebriefRow[] } {
  const s: Season = { ...prev, stats: { ...prev.stats }, missed: { ...prev.missed }, caught: { ...prev.caught }, pending: [...prev.pending] };
  const rows: DebriefRow[] = [];
  const bump = (rec: Partial<Record<TellType, number>>, t: TellType) => (rec[t] = (rec[t] || 0) + 1);

  for (const post of s.posts) {
    const stamp = s.stamps[post.id] ?? "skip";
    const flagged = s.flags[post.id] ?? [];
    const rng = mulberry32(s.seed ^ hashStr(post.id));
    const tellFields = new Set<Field>(post.tells.map((t) => TELLS[t.type].field));
    const caughtTells = post.tells.filter((t) => flagged.includes(TELLS[t.type].field)).map((t) => t.type);
    s.stats.flagsRight += flagged.filter((f) => tellFields.has(f)).length;
    s.stats.flagsWrong += flagged.filter((f) => !tellFields.has(f)).length;

    let correct = false, note = "", hope = 0;
    const d = s.day;
    if (post.kind === "scam") {
      if (stamp === "apply") {
        s.stats.applied++; s.stats.scamsFell++;
        s.pending.push({ id: post.id + "-hit", kind: "scam_hit", due: d + 1, company: post.company, savings: -post.fee, hope: -8,
          text: `${post.company} asked for ₹${post.fee.toLocaleString("en-IN")} "to confirm your seat". You paid. They blocked you.` });
        note = `Scam. You'll lose ₹${post.fee.toLocaleString("en-IN")} tomorrow.`;
      } else {
        correct = true; s.stats.scamsDodged++;
        if (stamp === "report") { hope = 4; note = "Scam reported. Good catch."; } else note = "Scam avoided. Reporting it would've helped others.";
      }
    } else if (post.kind === "ghost") {
      if (stamp === "apply") {
        s.stats.applied++;
        s.pending.push({ id: post.id + "-ghost", kind: "ghosted", due: d + 2, company: post.company, savings: 0, hope: -10,
          text: `${post.company}: Seen ✓✓. No reply. There was never a job.` });
        note = "Ghost post. Nobody is reading these applications.";
      } else { correct = true; hope = stamp === "skip" ? 2 : 1; note = stamp === "skip" ? "Ghost post skipped. Time saved." : "Ghost post. Skipping is enough, but fine."; }
    } else {
      if (stamp === "apply") {
        correct = true; s.stats.applied++;
        scheduleReal(s, post, rng);
        note = "Real opening. Applied.";
      } else if (stamp === "report") {
        s.stats.reportedReal++; hope = -8; note = "That was a real recruiter. Reporting them hurt.";
      } else { s.stats.realMissed++; note = "That one was real. Missed chance."; }
    }
    s.hope = clamp(s.hope + hope, 0, 100);
    if (post.kind !== "real") {
      if (!correct) post.tells.forEach((t) => bump(s.missed, t.type));
      else caughtTells.forEach((t) => bump(s.caught, t));
    }
    rows.push({ post, stamp, correct, flagged, caughtTells, note, hope });
  }
  s.status = statusOf(s);
  return { season: s, rows };
}

function scheduleReal(s: Season, post: Post, rng: () => number) {
  const d = s.day;
  const boost = Math.min(0.2, s.skill * 0.002 + s.network * 0.001); // what you built in college pays off here
  if (rng() < 0.62 + boost) {
    s.pending.push({ id: post.id + "-oa", kind: "oa", due: d + 1, company: post.company, savings: 0, hope: 6, text: `${post.company} sent you an online assessment. Cleared it.` });
    if (rng() < 0.68 + boost) {
      s.pending.push({ id: post.id + "-int", kind: "interview", due: d + 2, company: post.company, savings: 0, hope: 10, text: `${post.company} interview went well. Waiting on results...` });
      if (rng() < 0.55 + boost) s.pending.push({ id: post.id + "-offer", kind: "offer", due: d + 3, company: post.company, savings: 0, hope: 30, stipend: post.stipend, text: `OFFER from ${post.company}! ${post.stipend}` });
      else s.pending.push({ id: post.id + "-rej", kind: "rejected", due: d + 3, company: post.company, savings: 0, hope: -8, text: `${post.company}: "We've decided to move forward with other candidates."` });
    } else {
      s.pending.push({ id: post.id + "-rej", kind: "rejected", due: d + 2, company: post.company, savings: 0, hope: -6, text: `${post.company}: rejected after the OA.` });
    }
  } else {
    s.pending.push({ id: post.id + "-ghost", kind: "ghosted", due: d + 2, company: post.company, savings: 0, hope: -6, text: `${post.company} never replied. Even real companies ghost.` });
  }
}

/** Called after the last day: deliver results still in flight, then decide. */
export function finishSeason(prev: Season): Season {
  const s: Season = { ...prev, stats: { ...prev.stats } };
  const due = s.pending.filter((n) => n.due <= s.day + 1);
  s.pending = [];
  applyNews(s, due);
  s.morning = due;
  s.status = s.offer ? "won" : s.savings <= 0 ? "broke" : s.hope <= 0 ? "burnout" : "timeout";
  return s;
}

export function worstHabit(s: Season): TellType | null {
  const e = Object.entries(s.missed) as [TellType, number][];
  return e.length ? e.sort((a, b) => b[1] - a[1])[0][0] : null;
}

/** Story choices change your meters right away. */
export function applyEffect(prev: Season, e: { savings?: number; hope?: number; skill?: number; network?: number; flag?: string }, label: string): Season {
  const s: Season = { ...prev, stats: { ...prev.stats }, lifeFlags: [...prev.lifeFlags] };
  if (e.skill) s.skill = clamp(s.skill + e.skill, 0, 100);
  if (e.network) s.network = clamp(s.network + e.network, 0, 100);
  if (e.flag && !s.lifeFlags.includes(e.flag)) s.lifeFlags.push(e.flag);
  if (e.savings) { s.savings = Math.max(0, s.savings + e.savings); if (e.savings < 0) s.stats.lost += -e.savings; }
  if (e.hope) s.hope = clamp(s.hope + e.hope, 0, 100);
  if (e.savings || e.hope) s.feed = [{ id: `story-${s.day}-${s.feed.length}-${label.length}-${e.savings ?? 0}-${e.hope ?? 0}`, kind: e.savings && e.savings < 0 ? "scam_hit" : (e.hope ?? 0) >= 0 ? "oa" : "rejected", due: s.day, company: "", text: label, savings: e.savings ?? 0, hope: e.hope ?? 0 }, ...s.feed];
  s.status = statusOf(s);
  return s;
}

export const lifeOf = (s: Season) => ({ skill: s.skill, network: s.network, savings: s.savings, hope: s.hope, flags: s.lifeFlags, offerCompany: s.offer?.company });
