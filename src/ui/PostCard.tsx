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

  // A plain render helper (not a component) so clicking a field never remounts the card.
  const F = ({ f, children, className = "" }: { f: Field; children: React.ReactNode; className?: string }) => {
    const flagged = flags.includes(f);
    const tell = tellFields.get(f);
    return (
      <span
        className={`fld ${className} ${flagged ? "flagged" : ""} ${tell ? "tell" : ""} ${onToggle ? "clickable" : ""}`}
        onClick={onToggle ? (e) => { e.stopPropagation(); onToggle(f); } : undefined}
        key={f}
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
              {F({ f: "contact", className: "sender", children: <>{post.contact}</> })}
              {F({ f: "meta", className: "meta", children: <>{post.meta}</> })}
            </>
          ) : post.channel === "email" ? (
            <>
              <div className="from">From: {F({ f: "contact", children: <>{post.contact}</> })}</div>
              {F({ f: "meta", className: "meta", children: <>{post.meta}</> })}
            </>
          ) : (
            <>
              {F({ f: "company", className: "company-head", children: <>{post.company}</> })}
              {F({ f: "meta", className: "meta", children: <>{post.meta}</> })}
            </>
          )}
        </div>
        <span className="ch-name">{ch.name}</span>
      </div>

      <div className={chat ? "bubble" : "post-body"}>
        <div className="title">
          {F({ f: "role", className: "role", children: <>{post.role}</> })}
          {post.channel !== "linkedin" && <> <span className="at">at</span> {F({ f: "company", className: "company", children: <>{post.company}</> })}</>}
        </div>
        <div className="row"><span className="lbl">Stipend</span>{F({ f: "stipend", children: <>{post.stipend || "Not mentioned"}</> })}</div>
        <div className="row"><span className="lbl">Needs</span>{F({ f: "requirements", children: <>{post.requirements}</> })}</div>
        {F({ f: "body", className: "body-text", children: <>{post.body}</> })}
        {post.channel === "linkedin" && <div className="row apply-via"><span className="lbl">Apply</span>{F({ f: "contact", children: <>{post.contact}</> })}</div>}
      </div>

      {post.source === "ai" && !compact && <div className="ai-badge">✦ written by the Scammer AI · could be real, could be bait</div>}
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
