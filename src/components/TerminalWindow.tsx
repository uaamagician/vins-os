import type { ReactNode } from "react";
import { WinControls } from "./VinsChrome";

// A terminal in VINS_OS's own window style, used by the opening scene.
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
    <div className={`rounded-[10px] overflow-hidden border-2 border-[#1f5fd6] bg-[#121a2e] shadow-[0_24px_50px_-18px_rgba(8,24,70,0.7)] ${className}`}>
      <div className="luna-bar flex items-center justify-between gap-2 pl-2.5 pr-1.5 h-8 text-white">
        <span className="text-xs font-bold truncate [text-shadow:0_1px_1px_rgba(0,30,90,0.6)]">{title}</span>
        <WinControls decorative />
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}
