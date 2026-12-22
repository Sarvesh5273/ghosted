import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion } from "motion/react";
import { TELL_TYPES, TELLS, type DayResponse, type Field, type Stamp } from "../../shared/tells";
import { deckDay, hashStr, mulberry32 } from "../../shared/deck";
import {
  MAX_DAYS, START_SAVINGS, applyEffect, endDay, lifeOf, finishSeason, newSeason, postsForDay, secondsForDay, startDay,
  type DebriefRow, type News, type Season as S,
} from "../game/engine";
import { fetchDay } from "../game/ai";
import { sfx } from "../game/sfx";
import { PostCard } from "./PostCard";
import { EndCard } from "./EndCard";
import { Avatar, Face, Device, LockScreen, Scene, moodOf } from "./Scene";
import { useWorld } from "./World";
import { StoryScene } from "./Story";
import { AFTER, CHAPTERS, JAPAN, PROLOGUE, type Chapter } from "../game/story";
let prologueSeen = false;

type Phase = "story" | "morning" | "play" | "debrief" | "end";
const chapterFor = (day: number) => CHAPTERS.find((c) => c.day === day);
const FIRST_TAUNT = "Day 1. I just want to see what you fall for.";

export function todaySeed() {
  const d = new Date();
  return hashStr(`ghosted-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`);
}
export function seasonNumber() {
  const start = Date.UTC(2026, 11, 22);
  const now = new Date();
  return Math.max(1, Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - start) / 864e5) + 1);
}

export function SeasonView({ mode, onExit, onScan }: { mode: "daily" | "endless"; onExit: () => void; onScan: () => void }) {
  const [run, setRun] = useState(0);
  const init = useMemo(() => {
    const seed = mode === "daily" ? todaySeed() : (Math.random() * 2 ** 32) >>> 0;
    const posts = deckDay(mulberry32(seed), postsForDay(1), {}, new Set(), `s${seed}-d1`);
    return startDay(newSeason(mode, seed), posts, FIRST_TAUNT);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, run]);

  const [season, setSeason] = useState<S>(init);
  const [phase, setPhase] = useState<Phase>("story");
  useEffect(() => { window.scrollTo(0, 0); }, [phase]);
  const firstQueue = () => { const q = [...(prologueSeen ? [] : [...PROLOGUE, ...JAPAN]), chapterFor(1)!]; prologueSeen = true; return q; };
  const [queue, setQueue] = useState<Chapter[]>(firstQueue);
  const [afterStory, setAfterStory] = useState<"morning" | "end">("morning");
  const [rows, setRows] = useState<DebriefRow[]>([]);
  const [priorMisses, setPriorMisses] = useState<S["missed"]>({});
  const [next, setNext] = useState<DayResponse | null>(null);
  const [anim, setAnim] = useState<{ id: string; stamp: Stamp } | null>(null);
  const [timeLeft, setTimeLeft] = useState(secondsForDay(1));
  const [shake, setShake] = useState(0);
  const closedDay = useRef(0);

  useEffect(() => { closedDay.current = 0; setSeason(init); setPhase("story"); if (run > 0) setQueue([chapterFor(1)!]); setRows([]); setNext(null); setTimeLeft(secondsForDay(1)); }, [init]);

  useWorld({ dim: phase === "story" ? undefined : phase, day: Math.max(1, season.day), danger: season.savings < 2500, place: phase === "story" ? undefined : "room" });
  const current = season.posts.find((p) => !season.stamps[p.id]) ?? null;
  const remaining = season.posts.filter((p) => !season.stamps[p.id]).length;

  const closeDay = useCallback((s: S) => {
    if (closedDay.current === s.day) return;
    closedDay.current = s.day;
    const { season: after, rows } = endDay(s);
    setPriorMisses(s.missed);
    setSeason(after);
    setRows(rows);
    setPhase("debrief");
    setNext(null);
    if (after.status === "playing" && after.day < MAX_DAYS) {
      fetchDay({
        day: after.day + 1, count: postsForDay(after.day + 1), missed: after.missed, caught: after.caught,
        avoidCompanies: after.usedCompanies.map((c) => c.slice(0, 40)),
      }).then(setNext);
    }
  }, []);

  // Day timer
  useEffect(() => {
    if (phase !== "play") return;
    const iv = setInterval(() => setTimeLeft((t) => {
      if (t <= 6 && t > 1) sfx.tick();
      return t - 1;
    }), 1000);
    return () => clearInterval(iv);
  }, [phase]);
  useEffect(() => { if (phase === "play" && timeLeft <= 0) closeDay(season); }, [timeLeft, phase, season, closeDay]);

  const doStamp = useCallback((stamp: Stamp) => {
    if (phase !== "play" || !current || anim) return;
    sfx.stamp();
    setShake((n) => n + 1);
    setAnim({ id: current.id, stamp });
    setTimeout(() => {
      setAnim(null);
      setSeason((s) => {
        const ns = { ...s, stamps: { ...s.stamps, [current.id]: stamp } };
        if (ns.posts.every((p) => ns.stamps[p.id])) setTimeout(() => closeDay(ns), 250);
        return ns;
      });
      sfx.slide();
    }, 520);
  }, [phase, current, anim, closeDay]);

  const toggleFlag = useCallback((f: Field) => {
    if (!current || anim) return;
    setSeason((s) => {
      const cur = s.flags[current.id] ?? [];
      const on = !cur.includes(f);
      on ? sfx.flag() : sfx.unflag();
      return { ...s, flags: { ...s.flags, [current.id]: on ? [...cur, f] : cur.filter((x) => x !== f) } };
    });
  }, [current, anim]);

  const advance = useCallback(() => {
    if (phase === "morning") {
      if (season.status !== "playing") { setQueue(AFTER); setAfterStory("end"); return setPhase("story"); }
      setTimeLeft(secondsForDay(season.day));
      setPhase("play");
      sfx.slide();
    } else if (phase === "debrief") {
      const toLife = (s2: S) => { setSeason(s2); setQueue(AFTER); setAfterStory("end"); setPhase("story"); };
      if (season.status !== "playing") return toLife(season);
      if (season.day >= MAX_DAYS) return toLife(finishSeason(season));
      if (!next) return;
      const ns = startDay(season, next.posts, next.taunt || "Tomorrow's inbox is ready. Good luck.");
      setSeason(ns);
      const ch = ns.status === "playing" ? chapterFor(ns.day) : undefined;
      if (ch) { setQueue([ch]); setAfterStory("morning"); setPhase("story"); } else setPhase("morning");
    }
  }, [phase, season, next]);

  // Keyboard: A / S / D stamp, Enter / Space continue
  const keyRef = useRef({ doStamp, advance, phase });
  keyRef.current = { doStamp, advance, phase };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "TEXTAREA") return;
      const { doStamp, advance, phase } = keyRef.current;
      const k = e.key.toLowerCase();
      if (phase === "play") {
        if (k === "a" || k === "1") doStamp("apply");
        if (k === "s" || k === "2") doStamp("skip");
        if (k === "d" || k === "3") doStamp("report");
      } else if (k === "enter" || k === " ") { e.preventDefault(); advance(); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  if (phase === "story") {
    const life = lifeOf(season);
    const ch = queue.find((c) => !c.requires || c.requires(life));
    if (!ch) { queueMicrotask(() => setPhase(afterStory)); return null; }
    return (
      <StoryScene key={`${ch.id}-${run}`} chapter={ch} life={life}
        onSkip={() => { setQueue([]); setPhase(afterStory); }}
        onEffect={(e) => setSeason((s) => applyEffect(s, e, e.savings ? `Story: −₹${Math.abs(e.savings).toLocaleString("en-IN")}` : `Story: ${e.hope! > 0 ? "+" : "−"}${Math.abs(e.hope!)} hope`))}
        onDone={() => { const rest = queue.slice(queue.indexOf(ch) + 1); setQueue(rest); if (!rest.length) setPhase(afterStory); }} />
    );
  }

  if (phase === "end") {
    return <EndCard season={season} onAgain={() => setRun((r) => r + 1)} onExit={onExit} onScan={onScan} />;
  }

  return (
    <div className="season">
      <Hud season={season} timeLeft={phase === "play" ? timeLeft : null} total={secondsForDay(season.day)} remaining={phase === "play" ? remaining : null} />

      <AnimatePresence mode="wait">
        {phase === "morning" && (
          <motion.div key={`m${season.day}`} className="screen morning" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <Morning season={season} onGo={advance} />
          </motion.div>
        )}

        {phase === "play" && (
          <motion.div key={`p${season.day}`} className="screen play" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Scene day={season.day} maxDays={MAX_DAYS} danger={season.savings < 2500}>
              <div className="scammer-bar"><span><img src="/scammer.avif" alt="" className="ghost" /> THE SCAMMER</span><p>{season.taunt}</p></div>
              <motion.div key={shake} className="card-zone" animate={shake ? { x: [0, -6, 5, -3, 0], y: [0, 3, -2, 0] } : {}} transition={{ duration: 0.25 }}>
                <AnimatePresence mode="popLayout">
                  {current && (
                    <motion.div
                      key={current.id}
                      className="device-wrap"
                      initial={{ y: 40, opacity: 0, scale: 0.96 }}
                      animate={{ y: 0, opacity: 1, scale: 1 }}
                      exit={{ y: -30, opacity: 0, scale: 0.97 }}
                      transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    >
                      <Device channel={current.channel}>
                        <PostCard post={current} flags={season.flags[current.id] ?? []} onToggle={toggleFlag} stamp={anim?.id === current.id ? anim.stamp : null} />
                      </Device>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
              <div className="hint">Click anything sketchy to 🚩 flag it, then stamp. <kbd>A</kbd> apply · <kbd>S</kbd> skip · <kbd>D</kbd> report · {remaining} left</div>
              <div className="stamps">
                <button className="stamp-btn apply" onClick={() => doStamp("apply")}><span>APPLY</span><kbd>A</kbd></button>
                <button className="stamp-btn skip" onClick={() => doStamp("skip")}><span>SKIP</span><kbd>S</kbd></button>
                <button className="stamp-btn report" onClick={() => doStamp("report")}><span>REPORT</span><kbd>D</kbd></button>
              </div>
            </Scene>
            <Feed feed={season.feed} season={season} />
          </motion.div>
        )}

        {phase === "debrief" && (
          <motion.div key={`d${season.day}`} className="screen debrief" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Debrief priorMisses={priorMisses} season={season} rows={rows} next={next} onGo={advance} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Hud({ season, timeLeft, total, remaining }: { season: S; timeLeft: number | null; total: number; remaining: number | null }) {
  const pct = timeLeft === null ? 1 : Math.max(0, timeLeft / total);
  const pipeline = season.pending.filter((n) => n.kind === "oa" || n.kind === "interview" || n.kind === "offer").length;
  return (
    <div className="hud">
      <div className="logo">GHOSTED</div>
      <div className="hud-day">
        <div className="lbl">DAY</div>
        <div className="val">{season.day}<span>/{MAX_DAYS}</span></div>
      </div>
      <div className="hud-clock">
        <div className="lbl">{timeLeft === null ? "PLACEMENT SEASON" : `${timeLeft}s LEFT · ${remaining} IN INBOX`}</div>
        <div className="bar"><motion.i animate={{ scaleX: pct }} transition={{ ease: "linear", duration: 0.9 }} className={pct < 0.25 ? "low" : ""} /></div>
      </div>
      <Meter label="SAVINGS" value={season.savings} fmt={(v) => `₹${Math.round(v).toLocaleString("en-IN")}`} pct={season.savings / START_SAVINGS} color="var(--amber)" />
      <Meter label="HOPE" value={season.hope} fmt={(v) => `${Math.round(v)}`} pct={season.hope / 100} color="var(--green)" />
      <div className="hud-pipe"><div className="lbl">IN PROGRESS</div><div className="val">{pipeline}</div></div>
    </div>
  );
}

function useCountUp(value: number, initial = value) {
  const [shown, setShown] = useState(initial);
  const prev = useRef(initial);
  useEffect(() => {
    const c = animate(prev.current, value, { duration: 0.9, ease: "easeOut", onUpdate: setShown });
    prev.current = value;
    return () => c.stop();
  }, [value]);
  return shown;
}

function Meter({ label, value, fmt, pct, color }: { label: string; value: number; fmt: (v: number) => string; pct: number; color: string }) {
  const shown = useCountUp(value);
  const [flash, setFlash] = useState(false);
  const prev = useRef(value);
  useEffect(() => { if (value < prev.current) { setFlash(true); setTimeout(() => setFlash(false), 700); } prev.current = value; }, [value]);
  return (
    <div className={`meter ${flash ? "drop" : ""}`}>
      <div className="lbl">{label}<b>{fmt(shown)}</b></div>
      <div className="bar"><motion.i style={{ background: color }} animate={{ scaleX: Math.max(0, Math.min(1, pct)) }} transition={{ type: "spring", stiffness: 120, damping: 18 }} /></div>
    </div>
  );
}

const NEWS_ICON: Record<News["kind"], string> = { scam_hit: "💸", ghosted: "👻", oa: "📝", interview: "🎤", offer: "🎉", rejected: "📭", daily: "🧾" };

function Feed({ feed, season }: { feed: News[]; season: S }) {
  const mood = moodOf(season.hope, season.savings);
  return (
    <aside className="feed">
      <div className="you-card">
        <Avatar hope={season.hope} savings={season.savings} />
        <div><div className="feed-title">YOU</div><b>{mood.label}</b><small>Final-year CS · 0 offers</small></div>
      </div>
      <div className="feed-title">NOTIFICATIONS</div>
      {feed.length === 0 && <div className="feed-empty">Nothing yet. Replies take a day or two, just like real life.</div>}
      {feed.slice(0, 8).map((n) => (
        <div key={n.id} className={`news news-${n.kind}`}><span>{NEWS_ICON[n.kind]}</span><p>{n.text}</p></div>
      ))}
    </aside>
  );
}

function Morning({ season, onGo }: { season: S; onGo: () => void }) {
  useEffect(() => {
    const kinds = season.morning.map((n) => n.kind);
    const t = setTimeout(() => {
      if (season.day === 1) sfx.good();
      else if (kinds.includes("offer")) sfx.offer();
      else if (kinds.includes("scam_hit")) sfx.cash();
      else if (kinds.some((k) => k === "oa" || k === "interview")) sfx.good();
      else if (kinds.includes("ghosted") || kinds.includes("rejected")) sfx.bad();
    }, 350);
    return () => clearTimeout(t);
  }, [season.day]); // eslint-disable-line react-hooks/exhaustive-deps

  const over = season.status !== "playing";
  const loss = season.morning.reduce((sum, n) => n.kind === "scam_hit" ? sum - n.savings : sum, 0);
  const shocked = loss > 0;
  const debit = useCountUp(loss, 0);
  const mood = moodOf(season.hope, season.savings);
  return (
    <div className={shocked ? "morning-wrap hit" : "morning-wrap"}>
      <div className="phone big-phone">
        <div className="phone-status"><span>7:{String(10 + season.day * 3).padStart(2, "0")}</span><span className="notch" /><span>▮▮▮ 5G</span></div>
        <div className="phone-screen lock-bg">
          <LockScreen day={season.day}>
            {season.day === 1 && season.morning.length === 0 && (
              <motion.div className="notif" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <Face tile={4} /><p><b>Mom</b>Beta, Sharma ji's son got placed. What about you?</p>
              </motion.div>
            )}
            {season.morning.map((n, i) => (
              <motion.div key={n.id} className={`notif notif-${n.kind}`} initial={{ opacity: 0, y: -14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.25 + i * 0.25, type: "spring", stiffness: 400, damping: 26 }}>
                <span>{NEWS_ICON[n.kind]}</span>
                <p>{n.text}
                  {(n.savings !== 0 || n.hope !== 0) && (
                    <em className="deltas">
                      {n.savings !== 0 && <b className="neg">−₹{Math.abs(n.savings).toLocaleString("en-IN")}</b>}
                      {n.hope !== 0 && <b className={n.hope > 0 ? "pos" : "neg"}>{n.hope > 0 ? "+" : "−"}{Math.abs(n.hope)} hope</b>}
                    </em>
                  )}
                </p>
              </motion.div>
            ))}
          </LockScreen>
        </div>
      </div>
      <div className="morning-inner">
        <div className="eyebrow">{season.day === 1 ? `PLACEMENT SEASON · ${MAX_DAYS} DAYS TO LAND ONE OFFER` : `DAY ${season.day} · GOOD MORNING`}</div>
        <div className="you-row"><Avatar hope={season.hope} savings={season.savings} shocked={shocked} /><div><b>{shocked ? "They blocked me." : mood.label}</b><small>₹{season.savings.toLocaleString("en-IN")} left · hope {season.hope}</small></div></div>
        {season.day === 1 && <h2>₹{START_SAVINGS.toLocaleString("en-IN")} in savings. Rent is due. Your batchmates are posting offers.<br /><em>Land one real internship before the season ends.</em></h2>}
        {shocked && <div className="debit" role="status">
          <strong>−₹{Math.round(debit).toLocaleString("en-IN")}</strong>
          <span>Lost to scams<br /><b>₹{season.savings.toLocaleString("en-IN")} left after expenses</b></span>
        </div>}
        {!over && <Taunt text={season.taunt} />}
        <button className="cta" onClick={onGo}>{over ? "See how your season ended" : season.day === 1 ? "Open inbox" : `Start day ${season.day}`} <kbd>↵</kbd></button>
      </div>
    </div>
  );
}

export function Taunt({ text }: { text: string }) {
  const [shown, setShown] = useState("");
  useEffect(() => {
    setShown("");
    let i = 0;
    const iv = setInterval(() => { i++; setShown(text.slice(0, i)); if (i % 2) sfx.type(); if (i >= text.length) clearInterval(iv); }, 22);
    return () => clearInterval(iv);
  }, [text]);
  return (
    <div className="taunt">
      <div className="taunt-who"><img src="/scammer.avif" alt="" className="ghost" /> THE SCAMMER <small>adapts to what you miss</small></div>
      <p>{shown}<span className="caret" /></p>
    </div>
  );
}

function Debrief({ priorMisses, season, rows, next, onGo }: { priorMisses: S["missed"]; season: S; rows: DebriefRow[]; next: DayResponse | null; onGo: () => void }) {
  const right = rows.filter((r) => r.correct).length;
  const missed = TELL_TYPES.filter(t => season.missed[t]).sort((a,b) => season.missed[b]! - season.missed[a]!);
  const aiCount = next?.posts.filter(p => p.source === "ai").length ?? 0;
  const ending = season.status !== "playing" || season.day >= MAX_DAYS;
  return (
    <div className="debrief-inner">
      <div className="debrief-head">
        <div>
          <div className="eyebrow">DAY {season.day} DEBRIEF</div>
          <h2>{right}/{rows.length} calls right</h2>
        </div>
        <button className="cta" onClick={onGo} disabled={!ending && !next}>
          {ending ? "Results" : next ? "Next morning" : <span className="thinking">Preparing inbox</span>} {(ending || next) && <kbd>↵</kbd>}
        </button>
      </div>
      {!ending && <section className="intel">
        <img className="ghost" src="/scammer.avif" alt="" />
        <div>
          <div className="eyebrow">The Scammer · {missed.length ? "Patterns you’ve missed this season" : "No missed patterns yet"}</div>
          <div className="patterns">{missed.map(t => <span key={t}>{TELLS[t].label} ×{season.missed[t]}</span>)}</div>
        </div>
        <div role="status">{!next ? "Preparing tomorrow’s inbox…" : aiCount
          ? `${aiCount} of ${next.posts.length} posts written by AI`
          : "Backup inbox · prewritten posts"}</div>
      </section>}
      <div className="debrief-grid">
        {rows.map((r, i) => (
          <motion.div key={r.post.id} className={`drow ${r.correct ? "ok" : "bad"}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <div className="drow-top">
              <span className={`kind kind-${r.post.kind}`}>{r.post.kind === "real" ? "REAL" : r.post.kind === "ghost" ? "GHOST POST" : "SCAM"}</span>
              <span className="you">you: <b>{r.stamp.toUpperCase()}</b>{!season.stamps[r.post.id] && " (time ran out)"}</span>
              <span className="mark">{r.correct ? "✓" : "✗"}</span>
            </div>
            <div className="drow-title">{r.post.role} · <span>{r.post.company}</span></div>
            <div className="drow-note">{r.note}</div>
            {r.post.tells.length > 0 && (
              <ul className="tells">
                {r.post.tells.map((t) => (
                  <li key={t.type} className={r.caughtTells.includes(t.type) ? "caught" : ""}>
                    <b>{r.caughtTells.includes(t.type) ? "🚩 " : ""}{TELLS[t.type].label}</b> {t.explain} {priorMisses[t.type] && r.post.source === "ai" && <strong className="repeat">You missed this before</strong>}
                  </li>
                ))}
              </ul>
            )}
            {r.post.source === "ai" && <div className="src">written by the Scammer AI</div>}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
