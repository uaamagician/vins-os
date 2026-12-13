import { WinControls } from "./VinsChrome";

// A window from the game's desktop, used on the public pages to show real
// in-game screens instead of describing them. Same chrome as the desktop.
export default function SiteWindow({
  title,
  dark = false,
  className = "",
  children,
}: {
  title: string;
  dark?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`rounded-[10px] overflow-hidden border-2 border-[#1f5fd6] shadow-[0_16px_36px_-16px_rgba(11,42,107,0.45)] ${
        dark ? "bg-[#121a2e] text-[#d8dbe6]" : "bg-white text-[#13203f]"
      } ${className}`}
    >
      <div className="luna-bar flex items-center justify-between pl-3 pr-1.5 h-8 text-white font-bold">
        <span className="truncate text-sm [text-shadow:0_1px_1px_rgba(0,30,90,0.6)]">{title}</span>
        <WinControls decorative />
      </div>
      {children}
    </div>
  );
}
