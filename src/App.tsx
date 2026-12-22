import { useCallback, useState } from "react";
import { motion } from "motion/react";
import { SeasonView, seasonNumber } from "./ui/Season";
import { Scanner } from "./ui/Scanner";
import { isMuted, setMuted } from "./game/sfx";
import { LazyRoom } from "./ui/LazyRoom";
import { WorldCtx, useWorld, type WorldState } from "./ui/World";

type View = { name: "home" } | { name: "season"; mode: "daily" | "endless"; key: number } | { name: "scan" };

export default function App() {
  const [view, setView] = useState<View>({ name: "home" });
  const [muted, setM] = useState(isMuted());
  const play = (mode: "daily" | "endless") => setView({ name: "season", mode, key: Date.now() });
  const [world, setWorld] = useState<WorldState>({ day: 1, danger: false, dim: "home", place: "room" });
  const setW = useCallback((p: Partial<WorldState>) => setWorld((w) => ({ ...w, ...Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined)) })), []);

  return (
    <WorldCtx.Provider value={setW}>
    <div className="world" aria-hidden><LazyRoom day={world.day} danger={world.danger} place={world.place} /><div className={`world-dim dim-${world.dim}`} /></div>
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
        <div className="eyebrow">A GAME ABOUT INTERNSHIP SEASON</div>
        <h1 className="logo-big">GHOSTED</h1>
        <p className="tag">200 applications. 3 replies. 2 of them want a "registration fee".<br />Spot the scams, skip the ghost posts, and land <b>one real offer</b> before you go broke.</p>
        <div className="home-cta">
          <button className="cta big" onClick={() => onPlay("daily")}>Play today's season <small>#{String(seasonNumber()).padStart(3, "0")}</small></button>
          <button className="ghost-btn big" onClick={onScan}>🔍 Scan a real offer</button>
        </div>
        <button className="link-btn" onClick={() => onPlay("endless")}>or play endless mode</button>
      </motion.div>
      <motion.div className="how" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        <div><b>📨 Inspect</b><span>Offers land in your inbox: LinkedIn, email, WhatsApp, Telegram. Click anything sketchy to flag it.</span></div>
        <div><b>🔨 Stamp</b><span>Apply, skip or report. Consequences arrive days later, just like real life.</span></div>
        <div><b>🕵️ Adapt</b><span>An AI scammer reads your mistakes and rewrites tomorrow's offers to exploit them.</span></div>
      </motion.div>
    </div>
  );
}
