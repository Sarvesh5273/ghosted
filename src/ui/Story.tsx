import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { NAMES, linesOf, type Chapter, type Effect, type Life, type Line, type Who } from "../game/story";
import { sfx } from "../game/sfx";
import { Avatar, Face } from "./Scene";
import { useWorld } from "./World";

function Portrait({ who, hope, savings }: { who: Who; hope: number; savings: number }) {
  if (who === "you") return <Avatar hope={hope} savings={savings} />;
  if (who === "narrator") return null;
  if (who === "unknown") return <span className="avatar mystery">?</span>;
  const tiles = { mom: 4, rohit: 5, tpo: 6, dad: 7, sir: 8, senior: 9, tanaka: 10, ai: 11 };
  return <Face tile={tiles[who]} />;
}

interface Props { chapter: Chapter; life: Life; onEffect: (e: Effect) => void; onDone: () => void; onSkip?: () => void }

export function StoryScene({ chapter, life, onEffect, onDone, onSkip }: Props) {
  const { hope, savings } = life;
  const [lines, setLines] = useState<Line[]>(() => linesOf(chapter, life));
  const [i, setI] = useState(-1); // -1 = title card
  const [shown, setShown] = useState("");
  const [chosen, setChosen] = useState(false);
  useWorld({ dim: i < 0 ? "debrief" : "story", day: Math.max(1, chapter.day), danger: savings < 2500, place: chapter.place ?? "room" });
  const line = i >= 0 ? lines[i] : null;
  const typing = line ? shown.length < line.text.length : false;
  const atChoice = !!chapter.choice && !chosen && i === lines.length - 1 && !typing;

  const typingTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (i !== -1) return;
    const t = window.setTimeout(() => setI(0), 1400);
    return () => clearTimeout(t);
  }, [i]);
  useEffect(() => {
    if (!line) return;
    setShown("");
    let n = 0;
    const iv = typingTimer.current = window.setInterval(() => { n += 2; setShown(line.text.slice(0, n)); if (n % 6 === 0) sfx.type(); if (n >= line.text.length) clearInterval(iv); }, 22);
    return () => clearInterval(iv);
  }, [line]);

  const next = useCallback(() => {
    if (i < 0) return setI(0);
    if (!line) return;
    if (typing) { clearInterval(typingTimer.current); return setShown(line.text); }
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
