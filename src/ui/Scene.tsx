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

// Four expressions in the first row, supporting characters in the other two.
export function Face({ tile }: { tile: number }) {
  return <span aria-hidden className="avatar face" style={{
    backgroundPosition: `${(tile % 4) * 100 / 3}% ${Math.floor(tile / 4) * 50}%`
  }} />;
}

export function Avatar({ hope, savings, shocked }: { hope: number; savings: number; shocked?: boolean }) {
  const mood = moodOf(hope, savings).key;
  return <Face tile={shocked ? 3 : mood === "hopeful" ? 0 : mood === "tired" ? 1 : 2} />;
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
