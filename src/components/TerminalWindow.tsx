import type { ReactNode } from "react";

export default function TerminalWindow({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-lg border border-[#1f232c] bg-[#0f1219] overflow-hidden shadow-[0_0_0_1px_rgba(61,220,151,0.06),0_20px_60px_-20px_rgba(61,220,151,0.15)] ${className}`}>
      <div className="flex items-center gap-1.5 px-3 py-2 bg-[#141821] border-b border-[#1f232c]">
        <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
        <span className="ml-2 font-mono text-[10px] text-[#5a5f6e] truncate">{title}</span>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}
