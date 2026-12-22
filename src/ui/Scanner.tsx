import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { TELLS, type ScanResponse } from "../../shared/tells";
import { scanMessage } from "../game/ai";
import { sfx } from "../game/sfx";
import { useWorld } from "./World";

const SAMPLES = [
  `Dear Candidate, Congratulations! Based on your profile on Naukri you have been selected for Work From Home Internship at Zentrix Global. Stipend Rs 35,000/month for 2-3 hrs daily. No interview required. To confirm your seat kindly pay Rs 1,999 registration fee via UPI within 2 hours. Contact HR Neha on Telegram @zentrix_hr_neha`,
  `Hi Sarvesh, thanks for applying to the Backend Engineering Intern role at Fernhill Labs. The next step is a 60-minute online assessment on our hiring portal (link in your candidate dashboard). Please pick a slot by Friday. Stipend for the role is ₹20,000/month. — Talent Team, Fernhill Labs (careers@fernhilllabs.com)`,
];

const VERDICT = {
  likely_scam: { t: "LIKELY SCAM", c: "bad", sub: "Do not pay, do not share documents." },
  suspicious: { t: "SUSPICIOUS", c: "warn", sub: "Verify before you reply." },
  looks_ok: { t: "LOOKS OK", c: "ok", sub: "No major red flags found. Still verify on the official site." },
} as const;

function Highlighted({ text, quotes }: { text: string; quotes: string[] }) {
  const parts = useMemo(() => {
    const lower = text.toLowerCase();
    const ranges: [number, number][] = [];
    for (const q of quotes) {
      if (!q) continue;
      const i = lower.indexOf(q.toLowerCase());
      if (i >= 0) ranges.push([i, i + q.length]);
    }
    ranges.sort((a, b) => a[0] - b[0]);
    const out: { s: string; hit: boolean }[] = [];
    let pos = 0;
    for (const [a, b] of ranges) {
      if (a < pos) continue;
      out.push({ s: text.slice(pos, a), hit: false }, { s: text.slice(a, b), hit: true });
      pos = b;
    }
    out.push({ s: text.slice(pos), hit: false });
    return out;
  }, [text, quotes]);
  return <p className="hl">{parts.map((p, i) => (p.hit ? <mark key={i}>{p.s}</mark> : <span key={i}>{p.s}</span>))}</p>;
}

export function Scanner({ onBack, onPlay }: { onBack: () => void; onPlay: () => void }) {
  useWorld({ dim: "scan", place: "room" });
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<ScanResponse | null>(null);
  const [scanned, setScanned] = useState("");
  const [err, setErr] = useState("");

  function edit(value: string) {
    setText(value);
    setRes(null);
    setErr("");
  }

  const run = async () => {
    const t = text.trim();
    if (t.length < 20) { setErr("Paste the full message: at least a couple of lines."); return; }
    setErr(""); setBusy(true); setRes(null);
    const r = await scanMessage(t);
    setBusy(false); setRes(r); setScanned(t);
    r.verdict === "likely_scam" ? sfx.stamp() : r.verdict === "looks_ok" ? sfx.good() : sfx.flag();
  };

  const v = res ? VERDICT[res.verdict] : null;
  return (
    <div className="scanner">
      <div className="scanner-head">
        <button className="link-btn" onClick={onBack}>← Home</button>
        <div>
          <div className="eyebrow">THE INSPECTOR · REAL LIFE MODE</div>
          <h2>Got an offer that feels off? Paste it here.</h2>
          <p className="muted">Check the recruiter’s message for warning signs. Each flag links back to their own words.</p>
        </div>
      </div>

      <div className="scanner-body">
        <div className="scan-input">
          <label className="field-label" htmlFor="offer">Recruiter message <small>{text.length} / 4000</small></label>
          <textarea id="offer" disabled={busy} value={text} onChange={(e) => edit(e.target.value)} placeholder="Paste the email / WhatsApp / LinkedIn message here..." maxLength={4000} />
          <div className="scan-row">
            <div className="samples">Try:
              <button className="chip" disabled={busy} onClick={() => edit(SAMPLES[0])}>a scam sample</button>
              <button className="chip" disabled={busy} onClick={() => edit(SAMPLES[1])}>a clean sample</button>
            </div>
            <button className="cta" onClick={run} disabled={busy}>{busy ? <span className="thinking">Inspecting</span> : "Scan it"}</button>
          </div>
          {err && <div className="err">{err}</div>}
          <div className="privacy">Don't paste passwords or OTPs. Messages are sent to an AI model for analysis and not stored by us.</div>
        </div>

        <div className="scan-result" aria-live="polite">
          {!res && !busy && <div className="placeholder"><img className="ghost" src="/scammer.avif" alt="" /><b>Waiting for a message</b>Paste an offer or try a sample to see the risk, highlighted phrases and next steps.</div>}
          {busy && <div className="placeholder"><div className="scanline" />Reading every line...</div>}
          {res && v && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <div className={`verdict ${v.c}`}>
                <motion.div className="verdict-stamp" initial={{ scale: 2.2, opacity: 0, rotate: -18 }} animate={{ scale: 1, opacity: 1, rotate: -6 }} transition={{ type: "spring", stiffness: 600, damping: 20 }}>{v.t}</motion.div>
                <div>
                  <div className="risk"><span>Risk</span><div className="bar"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: res.risk / 100 }} transition={{ duration: 0.8 }} /></div><b>{res.risk}</b></div>
                  <div className="muted">{v.sub}</div>
                </div>
              </div>
              <p className="summary">{res.summary}</p>
              <Highlighted text={scanned} quotes={res.flags.map((f) => f.quote)} />
              {res.flags.length > 0 && (
                <ul className="scan-flags">
                  {res.flags.map((f, i) => (
                    <li key={i}><b>🚩 {f.type === "other" ? "Other" : TELLS[f.type].label}</b>{f.quote && <q>{f.quote}</q>}<span>{f.explain}</span></li>
                  ))}
                </ul>
              )}
              <div className="advice"><b>What to do</b><ol>{res.advice.map((a, i) => <li key={i}>{a}</li>)}</ol></div>
              <div className="scan-foot">
                <span className="muted">checked by {res.provider === "offline" ? "offline pattern rules" : `${res.provider} + pattern rules`}</span>
                <button className="ghost-btn" onClick={onPlay}>Practice spotting these → play</button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
