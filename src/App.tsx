import { useCallback, useEffect, useState } from "react";
import { motion } from "motion/react";
import { SeasonView, seasonNumber } from "./ui/Season";
import { Scanner } from "./ui/Scanner";
import { isMuted, setMuted } from "./game/sfx";
import { LazyRoom } from "./ui/LazyRoom";
import { WorldCtx, useWorld, type WorldState } from "./ui/World";

type View = { name: "home" } | { name: "season"; mode: "daily" | "endless"; key: number } | { name: "scan" };

export default function App() {
  const [view, setView] = useState<View>({ name: "home" });
  useEffect(() => { window.scrollTo(0, 0); }, [view.name]);
  const [muted, setM] = useState(isMuted());
  const play = (mode: "daily" | "endless") => setView({ name: "season", mode, key: Date.now() });
  const [world, setWorld] = useState<WorldState>({ day: 1, danger: false, dim: "home", place: "room" });
  const setW = useCallback((p: Partial<WorldState>) => setWorld((w) => ({ ...w, ...Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined)) })), []);

  return (
    <WorldCtx.Provider value={setW}>
    <div className="world" aria-hidden>{view.name === "home" || view.name === "scan" ? <div className="dusk" /> : <LazyRoom day={world.day} danger={world.danger} place={world.place} />}<div className={`world-dim dim-${world.dim}`} /></div>
    <div className="app">
      <button className="mute" onClick={() => { setMuted(!muted); setM(!muted); }} aria-label="Toggle sound">{muted ? "🔇" : "🔊"}</button>
      {view.name === "home" && <Home onPlay={play} onScan={() => setView({ name: "scan" })} />}
      {view.name === "season" && <SeasonView key={view.key} mode={view.mode} onExit={() => setView({ name: "home" })} onScan={() => setView({ name: "scan" })} />}
      {view.name === "scan" && <Scanner onBack={() => setView({ name: "home" })} onPlay={() => play("daily")} />}
    </div>
    </WorldCtx.Provider>
  );
}

function Home({ onPlay, onScan }: { onPlay: (m: "daily" | "endless") => void; onScan: () => void }) {
  useWorld({ dim: "home", day: 1, danger: false, place: "room" });
  return (
    <div className="home">
      <motion.div className="home-hero" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="eyebrow"><img className="ghost" src="/scammer.avif" alt="" /> PLACEMENT SEASON · DAY 01 / 07</div>
        <h1 className="logo-big">GHOSTED</h1>
        <p className="tag"><b>Seven days. One real internship.</b><br />Dodge fake recruiters and dead listings before your savings run out. The Scammer learns from every mistake.</p>
        <div className="home-cta">
          <button className="cta big" onClick={() => onPlay("daily")}>Play today's season <small>#{String(seasonNumber()).padStart(3, "0")}</small></button>
          <button className="ghost-btn big" onClick={onScan}>Scan a real offer ↗</button>
        </div>
        <button className="link-btn" onClick={() => onPlay("endless")}>Play endless mode</button>
      </motion.div>
      <motion.div className="how" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        <div><b>01 / Inspect</b><span>Flag suspicious details in emails, job posts and chats.</span></div>
        <div><b>02 / Decide</b><span>Apply, skip or report. Check your phone tomorrow.</span></div>
        <div><b>03 / Adapt</b><span>The AI writes new offers around the clues you missed.</span></div>
      </motion.div>
    </div>
  );
}
