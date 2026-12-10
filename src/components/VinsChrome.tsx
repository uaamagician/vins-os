// VINS_OS's own window chrome, shared by every window-like surface so the
// desktop, dialogs, the tour, the opening scene and the public pages all
// speak one language: the three window controls live together in one capsule
// on the right, drawn as line glyphs rather than letters.

type CtlProps = {
  onMin?: () => void;
  onMax?: () => void;
  onClose?: () => void;
  maximized?: boolean;
  /** Only the close segment, for dialogs and panels. */
  closeOnly?: boolean;
  /** Draw it without buttons (public-page screenshots, the opening scene). */
  decorative?: boolean;
};

const seg = "w-6 h-5 flex items-center justify-center text-white transition-colors";

function Glyph({ kind, maximized }: { kind: "min" | "max" | "close"; maximized?: boolean }) {
  return (
    <svg viewBox="0 0 10 10" className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
      {kind === "min" && <path d="M2 7.5h6" />}
      {kind === "max" &&
        (maximized ? (
          <>
            <rect x="1.8" y="3.4" width="4.8" height="4.8" rx=".8" />
            <path d="M3.6 3.2V2.6a.8.8 0 0 1 .8-.8h3a.8.8 0 0 1 .8.8v3a.8.8 0 0 1-.8.8h-.6" />
          </>
        ) : (
          <rect x="2" y="2" width="6" height="6" rx="1" />
        ))}
      {kind === "close" && <path d="m2.5 2.5 5 5m0-5-5 5" />}
    </svg>
  );
}

export function WinControls({ onMin, onMax, onClose, maximized, closeOnly, decorative }: CtlProps) {
  const El = decorative ? "span" : "button";
  const items: { kind: "min" | "max" | "close"; on?: () => void; label: string }[] = closeOnly
    ? [{ kind: "close", on: onClose, label: "關閉" }]
    : [
        { kind: "min", on: onMin, label: "最小化" },
        { kind: "max", on: onMax, label: maximized ? "還原" : "最大化" },
        { kind: "close", on: onClose, label: "關閉" },
      ];
  return (
    <span
      className="flex items-center rounded-full overflow-hidden border border-white/45 bg-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
      {...(decorative
        ? {}
        : { onDoubleClick: (e: React.MouseEvent) => e.stopPropagation(), onMouseDown: (e: React.MouseEvent) => e.stopPropagation() })}
    >
      {items.map((it, k) => (
        <El
          key={it.kind}
          {...(decorative ? { "aria-hidden": true } : { onClick: it.on, title: it.label, "aria-label": it.label, type: "button" as const })}
          className={`${seg} ${k > 0 ? "border-l border-white/30" : ""} ${
            it.kind === "close" ? "hover:bg-[#e5533d]" : "hover:bg-white/25"
          }`}
        >
          <Glyph kind={it.kind} maximized={maximized} />
        </El>
      ))}
    </span>
  );
}

// The VINS_OS mark: the desktop itself in a badge — sky, the grass hill, and
// a "V" with the blinking underscore from the name.
export function VinsMark({ className = "w-6 h-6" }: { className?: string }) {
  // Fixed ids: every copy defines the same two gradients, so sharing is safe
  // and the mark stays usable from server-rendered pages.
  const id = "vins-mark";
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fd0ff" />
          <stop offset="1" stopColor="#3d8bf2" />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fd66a" />
          <stop offset="1" stopColor="#2f8f34" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="8" fill={`url(#${id}s)`} stroke="#ffffff" strokeOpacity=".85" strokeWidth="1.5" />
      <path d="M1.8 22.5C8 17.5 15 17 30.2 21.5V23a7.2 7.2 0 0 1-7.2 7.2H9A7.2 7.2 0 0 1 1.8 23z" fill={`url(#${id}g)`} />
      <path d="m8.5 7.5 6 13.5 6-13.5" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="21.5" y="18.5" width="5" height="2.6" rx="1" fill="#fff" />
    </svg>
  );
}
