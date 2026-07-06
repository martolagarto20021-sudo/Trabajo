import { X } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Signature: dashed dimension line, like an engineering drawing       */
/* ------------------------------------------------------------------ */
export function DimensionDivider({ label, color = "#B9C9D8" }) {
  return (
    <div className="flex items-center gap-3 w-full select-none" aria-hidden="true">
      <ArrowCap color={color} />
      <div className="flex-1 border-t border-dashed" style={{ borderColor: color }} />
      {label && (
        <span className="font-mono text-[10px] tracking-wider uppercase px-2" style={{ color }}>
          {label}
        </span>
      )}
      {label && <div className="flex-1 border-t border-dashed" style={{ borderColor: color }} />}
      <ArrowCap color={color} flip />
    </div>
  );
}
function ArrowCap({ color, flip }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" style={{ transform: flip ? "scaleX(-1)" : "none" }}>
      <path d="M8 2 L2 5 L8 8" stroke={color} strokeWidth="1.4" fill="none" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Corner registration marks — quiet, persistent blueprint detail      */
/* ------------------------------------------------------------------ */
export function CornerMarks({ color = "rgba(79,195,232,0.35)" }) {
  const Cross = ({ style }) => (
    <svg width="18" height="18" viewBox="0 0 18 18" style={{ position: "absolute", ...style }}>
      <line x1="9" y1="0" x2="9" y2="18" stroke={color} strokeWidth="1" />
      <line x1="0" y1="9" x2="18" y2="9" stroke={color} strokeWidth="1" />
      <circle cx="9" cy="9" r="3.5" stroke={color} strokeWidth="1" fill="none" />
    </svg>
  );
  return (
    <>
      <Cross style={{ top: 10, left: 10 }} />
      <Cross style={{ top: 10, right: 10 }} />
      <Cross style={{ bottom: 10, left: 10 }} />
      <Cross style={{ bottom: 10, right: 10 }} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Stamp-style logo mark                                               */
/* ------------------------------------------------------------------ */
export function StampLogo({ size = 42 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" style={{ transform: "rotate(-6deg)" }}>
      <circle cx="30" cy="30" r="27" stroke="#F2A93B" strokeWidth="2" fill="none" />
      <circle cx="30" cy="30" r="21" stroke="#F2A93B" strokeWidth="1" strokeDasharray="3 3" fill="none" />
      <text x="30" y="36" textAnchor="middle" fontFamily="Sora, sans-serif" fontWeight="700" fontSize="18" fill="#F2A93B">HM</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Basic primitives                                                    */
/* ------------------------------------------------------------------ */
export function Card({ children, className = "" }) {
  return (
    <div className={`bg-white rounded-2xl border border-[var(--line)] shadow-[0_1px_2px_rgba(14,27,43,0.05)] ${className}`}>
      {children}
    </div>
  );
}

export function Badge({ children, tone = "steel" }) {
  const tones = {
    steel: "bg-[#EAF1F7] text-[var(--ink-soft)]",
    good: "bg-[var(--green-soft)] text-[var(--green)]",
    warn: "bg-[var(--amber-soft)] text-[#B9791F]",
    danger: "bg-[var(--red-soft)] text-[var(--red)]",
  };
  return (
    <span className={`font-mono text-[11px] font-semibold px-2 py-1 rounded-full tracking-wide ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="py-14 px-5 text-center">
      {Icon && (
        <div className="w-[52px] h-[52px] rounded-2xl bg-[var(--amber-soft)] flex items-center justify-center mx-auto mb-4">
          <Icon size={22} style={{ color: "#B9791F" }} />
        </div>
      )}
      <div className="font-display font-semibold text-[15px] text-[var(--ink)]">{title}</div>
      {subtitle && <div className="text-[13px] text-[var(--ink-soft)] mt-1">{subtitle}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Field({ label, error, children }) {
  return (
    <div className="mb-3.5">
      <label className="block text-xs font-semibold text-[var(--ink-soft)] mb-1.5">{label}</label>
      {children}
      {error && <div className="text-[11.5px] text-[var(--red)] mt-1">{error}</div>}
    </div>
  );
}

const baseInput =
  "w-full px-3 py-2.5 rounded-lg border text-sm text-[var(--ink)] outline-none bg-[#FBFCFE] transition focus:border-[var(--cyan)] focus:ring-2 focus:ring-[rgba(79,195,232,0.15)]";

export function TextInput({ error, className = "", ...props }) {
  return <input className={`${baseInput} ${error ? "border-[var(--red)]" : "border-[var(--line)]"} ${className}`} {...props} />;
}
export function Select({ error, className = "", ...props }) {
  return <select className={`${baseInput} ${error ? "border-[var(--red)]" : "border-[var(--line)]"} ${className}`} {...props} />;
}
export function TextArea({ error, className = "", ...props }) {
  return <textarea className={`${baseInput} min-h-[76px] resize-y ${error ? "border-[var(--red)]" : "border-[var(--line)]"} ${className}`} {...props} />;
}

export function Button({ children, variant = "primary", className = "", ...props }) {
  const variants = {
    primary: "bg-[var(--amber)] text-[#1A1200] hover:brightness-95",
    dark: "bg-[var(--chrome)] text-white hover:bg-[var(--chrome-soft)]",
    ghost: "bg-transparent text-[var(--ink)] border border-[var(--line)] hover:bg-[#F3F7FA]",
    danger: "bg-transparent text-[var(--red)] border border-[var(--red-soft)] hover:bg-[var(--red-soft)]",
  };
  return (
    <button
      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-[13.5px] font-semibold cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function IconButton({ children, ...props }) {
  return (
    <button className="p-1.5 rounded-md hover:bg-[#F0F4F8] text-[var(--ink-soft)] cursor-pointer" {...props}>
      {children}
    </button>
  );
}

export function Modal({ title, onClose, children, footer, width = "max-w-lg" }) {
  return (
    <div className="fixed inset-0 bg-[rgba(14,27,43,0.5)] flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className={`bg-white rounded-2xl p-6 w-full ${width} max-h-[88vh] overflow-y-auto shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-1">
          <div className="font-display font-bold text-lg text-[var(--ink)]">{title}</div>
          <IconButton onClick={onClose}><X size={18} /></IconButton>
        </div>
        <DimensionDivider color="#E3EAF0" />
        <div className="mt-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 mt-5">{footer}</div>}
      </div>
    </div>
  );
}

export function StockGauge({ stock, max = 40, lowThreshold = 5 }) {
  const pct = Math.max(4, Math.min(100, (stock / max) * 100));
  const color = stock === 0 ? "var(--red)" : stock < lowThreshold ? "var(--amber)" : "var(--green)";
  return (
    <div className="w-full h-1.5 rounded-full bg-[var(--line)] overflow-hidden">
      <div className="h-full rounded-full" style={{ width: pct + "%", background: color }} />
    </div>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-5">
      <div className="flex justify-between items-start flex-wrap gap-3">
        <div>
          <div className="font-display font-bold text-[26px] text-[var(--ink)]">{title}</div>
          <div className="text-[13.5px] text-[var(--ink-soft)] mt-1">{subtitle}</div>
        </div>
        {action}
      </div>
      <div className="mt-4"><DimensionDivider /></div>
    </div>
  );
}

export function Kpi({ icon: Icon, label, value, sub, tone = "steel" }) {
  const tones = {
    steel: { bg: "#EAF1F7", fg: "var(--ink-soft)" },
    primary: { bg: "var(--amber-soft)", fg: "#B9791F" },
    secondary: { bg: "var(--green-soft)", fg: "var(--green)" },
  };
  const t = tones[tone];
  return (
    <Card className="p-[18px] flex-1 min-w-[190px]">
      <div className="flex items-center justify-between">
        <div className="text-[12.5px] font-semibold text-[var(--ink-soft)]">{label}</div>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: t.bg }}>
          <Icon size={15} style={{ color: t.fg }} />
        </div>
      </div>
      <div className="font-display font-mono text-[26px] font-bold text-[var(--ink)] mt-2.5">{value}</div>
      {sub && <div className="text-xs text-[var(--ink-soft)] mt-0.5">{sub}</div>}
    </Card>
  );
}
