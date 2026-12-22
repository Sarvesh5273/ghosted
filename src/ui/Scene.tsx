import { motion } from "motion/react";
import type { ReactNode } from "react";
import type { Channel } from "../../shared/tells";

/** The room: a hostel desk at night. Pure CSS/SVG so it loads instantly. */
export function Scene({ day, maxDays, children, danger }: { day: number; maxDays: number; children: ReactNode; danger?: boolean }) {
  return (
    <div className={`scene ${danger ? "danger" : ""}`}>
      <div className="wall" />
      <div className="window">
        <div className="moon" />
        <div className="city">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ height: `${30 + ((i * 37) % 55)}%` }} />)}</div>
      </div>
      <div className="lamp"><div className="lamp-glow" /></div>
      <div className="calendar">
        <div className="cal-top">PLACEMENTS</div>
        <div className="cal-grid">
          {Array.from({ length: maxDays }, (_, i) => (
            <span key={i} className={i + 1 < day ? "done" : i + 1 === day ? "today" : ""}>{i + 1}</span>
          ))}
        </div>
      </div>
      <div className="sticky s1">LeetCode<br />streak: 0</div>
      <div className="sticky s2">apply to<br />20/day!!</div>
      <div className="desk-top" />
      <div className="chai"><div className="steam" /></div>
      <div className="scene-content">{children}</div>
      {danger && <div className="vignette" />}
    </div>
  );
}

/** LinkedIn + email open on the laptop; WhatsApp + Telegram arrive on the phone. */
export function Device({ channel, children }: { channel: Channel; children: ReactNode }) {
  const phone = channel === "whatsapp" || channel === "telegram";
  if (phone) {
    return (
      <div className="phone">
        <div className="phone-status"><span>9:41</span><span className="notch" /><span>▮▮▮ 5G</span></div>
        <div className="phone-screen">{children}</div>
      </div>
    );
  }
  return (
    <div className="laptop">
      <div className="laptop-screen">
        <div className="browser-bar">
          <i /><i /><i />
          <span>{channel === "linkedin" ? "linkedin.com/jobs/view" : "mail.google.com/inbox"}</span>
        </div>
        {children}
      </div>
      <div className="laptop-base" />
    </div>
  );
}

export function moodOf(hope: number, savings: number) {
  if (savings < 1500) return { key: "broke", label: "Checking bank balance. Again." };
  if (hope >= 75) return { key: "hopeful", label: "Hopeful. This is the week." };
  if (hope >= 45) return { key: "tired", label: "Running on chai." };
  if (hope >= 20) return { key: "drained", label: "Doomscrolling LinkedIn." };
  return { key: "done", label: "Thinking about an MBA." };
}

/** You. Your face tracks Hope. */
export function Avatar({ hope, savings, shocked }: { hope: number; savings: number; shocked?: boolean }) {
  const m = moodOf(hope, savings).key;
  const mouth = shocked ? "M44 66 q6 -8 12 0 q-6 8 -12 0" :
    m === "hopeful" ? "M40 64 q10 10 20 0" : m === "tired" ? "M41 66 h18" : m === "drained" ? "M41 68 q9 -6 18 0" : "M40 70 q10 -10 20 0";
  return (
    <motion.svg viewBox="0 0 100 100" className="avatar" animate={shocked ? { x: [0, -4, 4, -2, 0] } : {}} transition={{ duration: 0.4 }}>
      <circle cx="50" cy="50" r="48" fill="#2a2433" />
      <path d="M18 100 q4 -26 32 -26 q28 0 32 26z" fill="#3b5bdb" />
      <path d="M40 76 h20 v6 h-20z" fill="#e8b48a" />
      <ellipse cx="50" cy="52" rx="22" ry="25" fill="#e8b48a" />
      <path d="M27 48 q-2 -26 23 -26 q25 0 23 26 q-6 -14 -23 -12 q-14 0 -23 12z" fill="#1d1a22" />
      {/* eyes */}
      {m === "done" || m === "drained" ? (
        <>
          <path d="M38 52 h7 M55 52 h7" stroke="#1d1a22" strokeWidth="3" strokeLinecap="round" />
          <path d="M37 57 q4 3 8 0 M55 57 q4 3 8 0" stroke="#b9876a" strokeWidth="2" fill="none" />
        </>
      ) : (
        <>
          <circle cx="41" cy="52" r={shocked ? 4 : 3} fill="#1d1a22" />
          <circle cx="59" cy="52" r={shocked ? 4 : 3} fill="#1d1a22" />
          {m === "tired" && <path d="M36 57 q5 3 10 0 M54 57 q5 3 10 0" stroke="#b9876a" strokeWidth="2" fill="none" />}
        </>
      )}
      {/* brows */}
      {(m === "drained" || m === "done" || shocked) && <path d="M36 44 l9 2 M64 44 l-9 2" stroke="#1d1a22" strokeWidth="2.5" strokeLinecap="round" />}
      <path d={mouth} stroke="#7a3b2e" strokeWidth="3" fill={shocked ? "#7a3b2e" : "none"} strokeLinecap="round" />
      {m === "done" && <path d="M62 58 q2 6 0 9 q-3 -3 0 -9" fill="#6ec6ff" />}
      {m === "broke" && <text x="66" y="38" fontSize="16">💸</text>}
    </motion.svg>
  );
}

/** Morning notifications on a lock screen. */
export function LockScreen({ day, children }: { day: number; children: ReactNode }) {
  return (
    <div className="lock">
      <div className="lock-time">7:{String(10 + day * 3).padStart(2, "0")}</div>
      <div className="lock-date">Day {day} of placement season</div>
      <div className="lock-list">{children}</div>
    </div>
  );
}

export function Confetti() {
  const colors = ["#f5a524", "#30c27a", "#4c8dff", "#e5484d", "#9b7bff", "#f6f1e7"];
  return (
    <div className="confetti" aria-hidden>
      {Array.from({ length: 60 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 53) % 100}%`, background: colors[i % colors.length], animationDelay: `${(i % 12) * 0.08}s`, animationDuration: `${2.2 + (i % 5) * 0.35}s`, transform: `rotate(${i * 37}deg)` }} />
      ))}
    </div>
  );
}
