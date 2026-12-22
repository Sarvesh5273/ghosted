import { useState } from "react";
import { motion } from "motion/react";
import { TELLS } from "../../shared/tells";
import { EPILOGUE } from "../game/story";
import { worstHabit, type Season } from "../game/engine";
import { seasonNumber } from "./Season";
import { Confetti } from "./Scene";

const HEAD = {
  won: { t: "OFFER LETTER", sub: "You survived placement season.", c: "won" },
  broke: { t: "BROKE", sub: "Scams drained your savings to zero.", c: "lost" },
  burnout: { t: "BURNT OUT", sub: "Too many ghosts. Hope hit zero.", c: "lost" },
  timeout: { t: "SEASON OVER", sub: "No offer this time.", c: "lost" },
  playing: { t: "", sub: "", c: "" },
} as const;

export function EndCard({ season, onAgain, onExit, onScan }: { season: Season; onAgain: () => void; onExit: () => void; onScan: () => void }) {
  const [copied, setCopied] = useState(false);
  const h = HEAD[season.status];
  const habit = worstHabit(season);
  const note = habit ? `Still falls for: ${TELLS[habit].label.toLowerCase()}.` : "Didn't fall for a single trick. Annoying.";
  const st = season.stats;
  const label = season.mode === "daily" ? `Season #${String(seasonNumber()).padStart(3, "0")}` : "Endless";
  const lines = [
    `GHOSTED · ${label}`,
    season.offer ? `🎉 Offer: ${season.offer.company} (${season.offer.stipend}) on day ${season.day}` : `💀 ${h.t}`,
    `📨 ${st.applied} applied · 👻 ${st.ghosted} ghosted · 🛡️ ${st.scamsDodged} scams dodged · 💸 ${st.scamsFell} fell for`,
    `🕵️ Scammer's note: "${note}"`,
  ];
  const share = async () => {
    const text = `${lines.join("\n")}\n${location.origin}`;
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* ignore */ }
  };

  return (
    <div className="end">
      {season.status === "won" && <Confetti />}
      <motion.div className={`end-card ${h.c}`} initial={{ scale: 0.9, opacity: 0, rotate: -2 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 18 }}>
        <div className="eyebrow">GHOSTED · {label.toUpperCase()}</div>
        <motion.div className={`end-stamp ${h.c}`} initial={{ scale: 3, opacity: 0, rotate: -20 }} animate={{ scale: 1, opacity: 1, rotate: -8 }} transition={{ delay: 0.25, type: "spring", stiffness: 500, damping: 20 }}>{h.t}</motion.div>
        <p className="end-sub">{season.offer ? <>{season.offer.company} · {season.offer.stipend}</> : h.sub}</p>
        <div className="end-stats">
          <div><b>{st.applied}</b><span>applied</span></div>
          <div><b>{st.ghosted}</b><span>ghosted</span></div>
          <div><b>{st.scamsDodged}</b><span>scams dodged</span></div>
          <div><b>{st.scamsFell}</b><span>fell for</span></div>
          <div><b>₹{st.lost.toLocaleString("en-IN")}</b><span>lost to scams</span></div>
          <div><b>{st.flagsRight}</b><span>red flags spotted</span></div>
        </div>
        <p className="epilogue">{EPILOGUE[season.status]}</p>
        <div className="end-note">🕵️ <b>Scammer's note:</b> "{note}"</div>
        <div className="end-actions">
          <button className="cta" onClick={onAgain}>One more season</button>
          <button className="ghost-btn" onClick={share}>{copied ? "Copied!" : "Copy result"}</button>
          <button className="ghost-btn" onClick={onScan}>🔍 Scan a real offer</button>
          <button className="link-btn" onClick={onExit}>Home</button>
        </div>
      </motion.div>
    </div>
  );
}
