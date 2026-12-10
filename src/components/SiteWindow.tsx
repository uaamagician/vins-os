// A window from the game's desktop, used on the public pages to show real
// in-game screens instead of describing them.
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
      className={`rounded-lg overflow-hidden border shadow-[0_16px_36px_-16px_rgba(11,42,107,0.45)] ${
        dark ? "bg-[#14161d] text-[#d8dbe6] border-[#3a4257]" : "bg-white border-[#1f5fd6]"
      } ${className}`}
    >
      <div className={`${dark ? "bg-[#2a3142]" : "luna-bar"} flex items-center justify-between px-3 h-8 text-white font-bold`}>
        <span className="truncate">{title}</span>
        <span className="flex gap-1" aria-hidden>
          <span className="w-5 h-5 rounded-[4px] bg-white/25 border border-white/40" />
          <span className="w-5 h-5 rounded-[4px] bg-[#e0573a] border border-white/50" />
        </span>
      </div>
      {children}
    </div>
  );
}
