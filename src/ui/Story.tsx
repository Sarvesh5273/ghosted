import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { NAMES, linesOf, type Chapter, type Effect, type Life, type Line, type Who } from "../game/story";
import { sfx } from "../game/sfx";
import { Avatar } from "./Scene";
import { useWorld } from "./World";

function Portrait({ who, hope, savings }: { who: Who; hope: number; savings: number }) {
  if (who === "you") return <Avatar hope={hope} savings={savings} />;
  if (who === "narrator") return null;
  return (
    <svg viewBox="0 0 100 100" className="avatar">
      <circle cx="50" cy="50" r="48" fill={who === "ai" ? "#12233f" : who === "unknown" ? "#2a1418" : "#2a2433"} />
      {who === "mom" && (<>
        <path d="M16 100 q4 -28 34 -28 q30 0 34 28z" fill="#c2185b" /><path d="M30 78 q20 14 40 0 l4 22 h-48z" fill="#f5a524" />
        <ellipse cx="50" cy="50" rx="21" ry="24" fill="#c98a62" /><path d="M28 50 q-3 -28 22 -28 q25 0 22 28 q-4 -14 -22 -14 q-17 0 -22 14z" fill="#1d1a22" />
        <circle cx="50" cy="20" r="8" fill="#1d1a22" /><circle cx="50" cy="40" r="2.2" fill="#e5484d" />
        <circle cx="42" cy="50" r="2.6" fill="#1d1a22" /><circle cx="58" cy="50" r="2.6" fill="#1d1a22" /><path d="M42 62 q8 7 16 0" stroke="#7a3b2e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </>)}
      {who === "rohit" && (<>
        <path d="M18 100 q4 -26 32 -26 q28 0 32 26z" fill="#30c27a" />
        <ellipse cx="50" cy="52" rx="21" ry="24" fill="#d9a074" /><path d="M27 42 q2 -20 23 -20 q22 0 24 20 z" fill="#e5484d" /><path d="M70 40 h16 v5 h-18z" fill="#e5484d" />
        <circle cx="42" cy="52" r="2.6" fill="#1d1a22" /><circle cx="58" cy="52" r="2.6" fill="#1d1a22" /><path d="M40 63 q10 9 20 0" stroke="#7a3b2e" strokeWidth="3" fill="none" strokeLinecap="round" />
      </>)}
      {who === "tpo" && (<>
        <path d="M18 100 q4 -26 32 -26 q28 0 32 26z" fill="#4b4655" />
        <ellipse cx="50" cy="52" rx="21" ry="24" fill="#e0b08a" /><path d="M27 50 q-2 -26 23 -26 q25 0 23 26 q-5 -12 -23 -12 q-18 0 -23 12z" fill="#9a96a3" />
        <circle cx="42" cy="52" r="6" fill="none" stroke="#1d1a22" strokeWidth="2" /><circle cx="58" cy="52" r="6" fill="none" stroke="#1d1a22" strokeWidth="2" /><path d="M48 52 h4" stroke="#1d1a22" strokeWidth="2" />
        <circle cx="42" cy="52" r="2" fill="#1d1a22" /><circle cx="58" cy="52" r="2" fill="#1d1a22" /><path d="M43 65 h14" stroke="#7a3b2e" strokeWidth="2.5" strokeLinecap="round" />
      </>)}
      {who === "ai" && (<>
        <rect x="22" y="24" width="56" height="44" rx="10" fill="#0b1426" stroke="#4c8dff" strokeWidth="3" />
        <rect x="34" y="40" width="10" height="6" rx="2" fill="#6ec6ff" /><rect x="56" y="40" width="10" height="6" rx="2" fill="#6ec6ff" />
        <path d="M38 56 h24" stroke="#6ec6ff" strokeWidth="3" strokeLinecap="round" /><path d="M50 24 v-8" stroke="#4c8dff" strokeWidth="3" /><circle cx="50" cy="14" r="4" fill="#e5484d" />
        <path d="M26 100 q4 -24 24 -24 q20 0 24 24z" fill="#1d2a44" />
      </>)}
      {who === "dad" && (<>
        <path d="M18 100 q4 -26 32 -26 q28 0 32 26z" fill="#f6f1e7" />
        <ellipse cx="50" cy="52" rx="21" ry="24" fill="#c98a62" /><path d="M29 44 q2 -20 21 -20 q20 0 22 20 q-6 -8 -22 -8 q-15 0 -21 8z" fill="#8a8590" />
        <circle cx="42" cy="50" r="2.6" fill="#1d1a22" /><circle cx="58" cy="50" r="2.6" fill="#1d1a22" /><path d="M38 60 q12 -6 24 0 q-12 4 -24 0z" fill="#3a3540" /><path d="M43 66 q7 4 14 0" stroke="#7a3b2e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </>)}
      {who === "sir" && (<>
        <path d="M18 100 q4 -26 32 -26 q28 0 32 26z" fill="#e9e2d6" /><path d="M46 74 l4 14 l4 -14z" fill="#e5484d" />
        <ellipse cx="50" cy="52" rx="21" ry="24" fill="#d9a074" /><path d="M29 48 q-1 -8 3 -12 M71 48 q1 -8 -3 -12" stroke="#3a3540" strokeWidth="4" fill="none" />
        <rect x="35" y="45" width="12" height="9" rx="2" fill="none" stroke="#1d1a22" strokeWidth="2" /><rect x="53" y="45" width="12" height="9" rx="2" fill="none" stroke="#1d1a22" strokeWidth="2" />
        <circle cx="41" cy="50" r="2" fill="#1d1a22" /><circle cx="59" cy="50" r="2" fill="#1d1a22" /><path d="M39 61 q11 -5 22 0 q-11 4 -22 0z" fill="#1d1a22" /><path d="M43 67 h14" stroke="#7a3b2e" strokeWidth="2.5" strokeLinecap="round" />
      </>)}
      {who === "senior" && (<>
        <path d="M18 100 q4 -26 32 -26 q28 0 32 26z" fill="#1d1a22" /><path d="M36 76 q14 10 28 0" stroke="#f5a524" strokeWidth="3" fill="none" />
        <ellipse cx="50" cy="52" rx="21" ry="24" fill="#c98a62" /><path d="M28 48 q-2 -26 22 -26 q24 0 22 26 q-2 -16 -22 -16 q-18 0 -22 16z" fill="#1d1a22" />
        <circle cx="42" cy="52" r="6.5" fill="none" stroke="#1d1a22" strokeWidth="2.2" /><circle cx="58" cy="52" r="6.5" fill="none" stroke="#1d1a22" strokeWidth="2.2" /><path d="M48.5 52 h3" stroke="#1d1a22" strokeWidth="2" />
        <circle cx="42" cy="52" r="2.2" fill="#1d1a22" /><circle cx="58" cy="52" r="2.2" fill="#1d1a22" /><path d="M43 65 q7 4 14 -1" stroke="#7a3b2e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </>)}
      {who === "tanaka" && (<>
        <path d="M18 100 q4 -26 32 -26 q28 0 32 26z" fill="#2b2f3a" /><path d="M44 74 h12 l-6 26z" fill="#f6f1e7" /><path d="M48 76 h4 l-2 18z" fill="#3b5bdb" />
        <ellipse cx="50" cy="52" rx="20" ry="24" fill="#f0c9a0" /><path d="M29 46 q0 -24 21 -24 q22 0 21 24 q-2 -10 -14 -12 q-10 6 -28 12z" fill="#15131a" />
        <path d="M38 52 q4 -3 8 0 M54 52 q4 -3 8 0" stroke="#1d1a22" strokeWidth="2.6" fill="none" strokeLinecap="round" /><path d="M42 64 q8 6 16 0" stroke="#7a3b2e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </>)}
      {who === "unknown" && (<>
        <path d="M18 100 q4 -26 32 -26 q28 0 32 26z" fill="#1a1013" /><ellipse cx="50" cy="50" rx="21" ry="24" fill="#1a1013" />
        <text x="50" y="60" textAnchor="middle" fontSize="30" fontWeight="800" fill="#e5484d">?</text>
      </>)}
    </svg>
  );
}

interface Props { chapter: Chapter; life: Life; onEffect: (e: Effect) => void; onDone: () => void; onSkip?: () => void }

export function StoryScene({ chapter, life, onEffect, onDone, onSkip }: Props) {
  const { hope, savings } = life;
  const [lines, setLines] = useState<Line[]>(() => linesOf(chapter, life));
  const [i, setI] = useState(-1); // -1 = title card
  const [shown, setShown] = useState("");
  const [chosen, setChosen] = useState(false);
  useWorld({ dim: i < 0 ? "debrief" : "story", day: Math.max(1, chapter.day), danger: savings < 2500, place: (chapter.place ?? "room") as any });
  const line = i >= 0 ? lines[i] : null;
  const typing = line ? shown.length < line.text.length : false;
  const atChoice = !!chapter.choice && !chosen && i === lines.length - 1 && !typing;

  useEffect(() => { const t = setTimeout(() => setI(0), 1400); return () => clearTimeout(t); }, []);
  useEffect(() => {
    if (!line) return;
    setShown("");
    let n = 0;
    const iv = setInterval(() => { n += 2; setShown(line.text.slice(0, n)); if (n % 6 === 0) sfx.type(); if (n >= line.text.length) clearInterval(iv); }, 22);
    return () => clearInterval(iv);
  }, [line]);

  const next = useCallback(() => {
    if (i < 0) return setI(0);
    if (!line) return;
    if (typing) return setShown(line.text);
    if (atChoice) return;
    if (i < lines.length - 1) { setI(i + 1); sfx.slide(); } else onDone();
  }, [i, line, typing, atChoice, lines.length, onDone]);

  const choose = useCallback((k: number) => {
    const opt = chapter.choice?.options[k];
    if (!opt || chosen) return;
    setChosen(true);
    let effect: Effect = opt.effect ?? {}, reply: Line[] = opt.reply ?? [];
    if (opt.check) {
      const chance = opt.check.chance(life);
      const ok = Math.random() * 100 < chance;
      const out = ok ? opt.check.success : opt.check.fail;
      effect = out.effect; reply = [{ who: "narrator", text: `🎲 ${opt.check.stat} check · ${chance}% · ${ok ? "SUCCESS" : "FAILED"}` }, ...out.reply];
      ok ? sfx.offer() : sfx.bad();
    } else (effect.hope ?? 0) >= 0 && !(effect.savings && effect.savings < 0) ? sfx.good() : sfx.bad();
    onEffect(effect);
    setLines((l) => [...l, ...reply]);
    setI(lines.length);
  }, [chapter.choice, chosen, onEffect, lines.length, life]);

  const ref = useRef({ next, choose, atChoice });
  ref.current = { next, choose, atChoice };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const { next, choose, atChoice } = ref.current;
      if (atChoice && ["1", "2", "3"].includes(e.key)) choose(+e.key - 1);
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopImmediatePropagation(); next(); }
    };
    addEventListener("keydown", onKey, true);
    return () => removeEventListener("keydown", onKey, true);
  }, []);

  return (
    <div className="story" onClick={() => !atChoice && next()}>
      <AnimatePresence>
        {i < 0 && (
          <motion.div className="chapter-card" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, y: -20 }}>
            <div className="eyebrow">{chapter.eyebrow ?? `CHAPTER ${chapter.day} OF 7`}</div>
            <h1>{chapter.title}</h1>
          </motion.div>
        )}
      </AnimatePresence>
      {line && (
        <div className="vn">

          <div className={`vn-box ${line.who}`}>
            <motion.div key={`${i}-${line.who}`} className={`vn-portrait ${line.who === "you" ? "right" : "left"}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Portrait who={line.who} hope={hope} savings={savings} />
          </motion.div>
            {line.who !== "narrator" && <div className="vn-name">{NAMES[line.who]}</div>}
            <p className={line.who === "narrator" ? "narr" : ""}>{shown}{typing && <span className="caret" />}</p>
            {atChoice ? (
              <div className="vn-choices">
                <div className="vn-prompt">{chapter.choice!.prompt}</div>
                {chapter.choice!.options.map((o, k) => (
                  <button key={k} className="vn-choice" onClick={(e) => { e.stopPropagation(); choose(k); }}>
                    <kbd>{k + 1}</kbd>{o.label}
                    {o.check && <span className="odds">🎲 {o.check.stat} · {o.check.chance(life)}%</span>}
                  </button>
                ))}
              </div>
            ) : (
              <div className="vn-next">{typing ? "" : i < lines.length - 1 ? "click or ↵" : "↵ continue"}</div>
            )}
          </div>
        </div>
      )}
      <div className="life-stats">
        <span>🧠 Skill <b>{life.skill}</b></span><span>🤝 Network <b>{life.network}</b></span>
        <span>₹ <b>{life.savings.toLocaleString("en-IN")}</b></span><span>❤️ Hope <b>{life.hope}</b></span>
        {life.flags.includes("japanese") && <span>🇯🇵 N5</span>}
      </div>
      <button className="story-skip" onClick={(e) => { e.stopPropagation(); (onSkip ?? onDone)(); }}>Skip story ⏭</button>
    </div>
  );
}
