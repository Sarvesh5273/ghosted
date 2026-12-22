import { motion } from "motion/react";
import { TELLS, type Field, type Post, type Stamp } from "../../shared/tells";

interface Props {
  post: Post;
  flags: Field[];
  onToggle?: (f: Field) => void;
  stamp?: Stamp | null;
  reveal?: boolean;
  compact?: boolean;
}

const CH = {
  linkedin: { name: "LinkedIn", icon: "in" },
  email: { name: "Email", icon: "✉" },
  whatsapp: { name: "WhatsApp", icon: "◔" },
  telegram: { name: "Telegram", icon: "➤" },
} as const;

const STAMP_TEXT: Record<Stamp, string> = { apply: "APPLIED", skip: "SKIPPED", report: "REPORTED" };

export function PostCard({ post, flags, onToggle, stamp, reveal, compact }: Props) {
  const tellFields = new Map<Field, string[]>();
  if (reveal) for (const t of post.tells) {
    const f = TELLS[t.type].field;
    tellFields.set(f, [...(tellFields.get(f) || []), TELLS[t.type].label]);
  }

  const F = ({ f, children, className = "" }: { f: Field; children: React.ReactNode; className?: string }) => {
    const flagged = flags.includes(f);
    const tell = tellFields.get(f);
    return (
      <span
        className={`fld ${className} ${flagged ? "flagged" : ""} ${tell ? "tell" : ""} ${onToggle ? "clickable" : ""}`}
        onClick={onToggle ? (e) => { e.stopPropagation(); onToggle(f); } : undefined}
        title={onToggle ? "Click to flag as suspicious" : tell?.join(" · ")}
      >
        {children}
        {flagged && <span className="flag-pin">🚩</span>}
        {tell && <span className="tell-tag">{tell.join(" · ")}</span>}
      </span>
    );
  };

  const ch = CH[post.channel];
  const chat = post.channel === "whatsapp" || post.channel === "telegram";

  return (
    <div className={`post post-${post.channel} ${compact ? "compact" : ""}`}>
      <div className="post-head">
        <span className={`ch-badge ch-${post.channel}`}>{ch.icon}</span>
        <div className="head-text">
          {chat ? (
            <>
              <F f="contact" className="sender">{post.contact}</F>
              <F f="meta" className="meta">{post.meta}</F>
            </>
          ) : post.channel === "email" ? (
            <>
              <div className="from">From: <F f="contact">{post.contact}</F></div>
              <F f="meta" className="meta">{post.meta}</F>
            </>
          ) : (
            <>
              <F f="company" className="company-head">{post.company}</F>
              <F f="meta" className="meta">{post.meta}</F>
            </>
          )}
        </div>
        <span className="ch-name">{ch.name}</span>
      </div>

      <div className={chat ? "bubble" : "post-body"}>
        <div className="title">
          <F f="role" className="role">{post.role}</F>
          {post.channel !== "linkedin" && <> <span className="at">at</span> <F f="company" className="company">{post.company}</F></>}
        </div>
        <div className="row"><span className="lbl">Stipend</span><F f="stipend">{post.stipend || "Not mentioned"}</F></div>
        <div className="row"><span className="lbl">Needs</span><F f="requirements">{post.requirements}</F></div>
        <F f="body" className="body-text">{post.body}</F>
        {post.channel === "linkedin" && <div className="row apply-via"><span className="lbl">Apply</span><F f="contact">{post.contact}</F></div>}
      </div>

      {stamp && (
        <motion.div
          className={`stamp stamp-${stamp}`}
          initial={{ scale: 2.6, opacity: 0, rotate: -24 }}
          animate={{ scale: 1, opacity: 1, rotate: -12 }}
          transition={{ type: "spring", stiffness: 700, damping: 22 }}
        >
          {STAMP_TEXT[stamp]}
        </motion.div>
      )}
    </div>
  );
}
