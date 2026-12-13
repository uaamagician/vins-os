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
      className={`rounded-sm overflow-hidden border-2 border-[#cfae74] shadow-[0_16px_36px_-16px_rgba(11,42,107,0.45)] ${
        dark ? "bg-[#0b0a09] text-[#d9d3c6]" : "bg-[#1b1916] text-[#efeae0]"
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
