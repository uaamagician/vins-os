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

// The VINS_OS mark: a white "V" riding blue waves, in a rounded badge.
const MARK_SRC = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/brand/vins-logo.webp`;
export function VinsMark({ className = "w-6 h-6" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={MARK_SRC} alt="" aria-hidden width={256} height={256} draggable={false} className={`${className} object-contain select-none`} />;
}
