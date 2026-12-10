import { AppId } from "@/lib/types";

const BASE = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const PATHS: Record<AppId, React.ReactNode> = {
  knowledge: (
    <>
      <path d="M4 5.5a1 1 0 011-1h5.5a1.5 1.5 0 011.5 1.5v13a1.5 1.5 0 00-1.5-1.5H4V5.5z" />
      <path d="M20 5.5a1 1 0 00-1-1h-5.5A1.5 1.5 0 0012 6v13a1.5 1.5 0 011.5-1.5H20V5.5z" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="1.5" />
      <path d="M4 7l8 6 8-6" />
    </>
  ),
  browser: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17" />
      <path d="M12 3.5c2.6 2.3 4 5.3 4 8.5s-1.4 6.2-4 8.5c-2.6-2.3-4-5.3-4-8.5s1.4-6.2 4-8.5z" />
    </>
  ),
  notes: (
    <>
      <path d="M6 3.5h9l3 3V20a0.5 0.5 0 01-0.5 0.5h-11.5a0.5 0.5 0 01-0.5-0.5V4a0.5 0.5 0 01.5-0.5z" />
      <path d="M15 3.5V6a0.5 0.5 0 00.5.5H18" />
      <path d="M8 11h8M8 14.5h8M8 17.5h5" />
    </>
  ),
  terminal: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="1.5" />
      <path d="M7 9.5l3.5 3-3.5 3" />
      <path d="M13 15.5h4" />
    </>
  ),
  assistant: (
    <>
      <rect x="5" y="8" width="14" height="10.5" rx="3" />
      <path d="M12 8V5" />
      <circle cx="12" cy="4" r="1" />
      <circle cx="9.5" cy="13" r="1" />
      <circle cx="14.5" cy="13" r="1" />
      <path d="M9.5 16.5h5" />
      <path d="M3 11.5v3M21 11.5v3" />
    </>
  ),
  folder: (
    <>
      <path d="M3.5 6.5a1 1 0 011-1h5l1.6 2h8.4a1 1 0 011 1v9.5a1 1 0 01-1 1h-15a1 1 0 01-1-1v-11.5z" />
    </>
  ),
  trash: (
    <>
      <path d="M5 7.5h14" />
      <path d="M9.5 7.5V5.5a1 1 0 011-1h3a1 1 0 011 1v2" />
      <path d="M6.5 7.5l0.8 11a1 1 0 001 0.9h7.4a1 1 0 001-0.9l0.8-11" />
      <path d="M10 11v5M14 11v5" />
    </>
  ),
  wallet: (
    <>
      <path d="M3.5 7.5a1.5 1.5 0 011.5-1.5h12a1.5 1.5 0 011.5 1.5v9.5a1.5 1.5 0 01-1.5 1.5H5a1.5 1.5 0 01-1.5-1.5v-9.5z" />
      <path d="M15.5 12.5h3.5v3h-3.5a1.5 1.5 0 010-3z" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6" />
    </>
  ),
  store: (
    <>
      <path d="M5.5 8.5h13l-1 11h-11l-1-11z" />
      <path d="M9 8.5V7a3 3 0 016 0v1.5" />
      <path d="M9.5 13.5c.6.8 1.4 1.2 2.5 1.2s1.9-.4 2.5-1.2" />
    </>
  ),
  viewer: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="M4.5 17l4.5-4.5 3.5 3.5 2.5-2.5 5 4" />
    </>
  ),
  archive: (
    <>
      <rect x="4.5" y="4" width="15" height="16" rx="2" />
      <path d="M12 4v3M12 9v1.5M12 12.5v1.5" />
      <rect x="10" y="15" width="4" height="3" rx="0.8" />
    </>
  ),
  antivirus: (
    <>
      <path d="M12 3.5l7 2.6v5.4c0 4.2-2.8 7.2-7 9-4.2-1.8-7-4.8-7-9V6.1l7-2.6z" />
      <path d="M8.8 12.2l2.2 2.2 4.2-4.4" />
    </>
  ),
  gigs: (
    <>
      <rect x="3.5" y="8" width="17" height="11.5" rx="1.8" />
      <path d="M9 8V6.2A1.2 1.2 0 0110.2 5h3.6A1.2 1.2 0 0115 6.2V8" />
      <path d="M3.5 13h17" />
    </>
  ),
  music: (
    <>
      <path d="M9 17.5V6.5l9-2v11" />
      <circle cx="6.8" cy="17.5" r="2.2" />
      <circle cx="15.8" cy="15.5" r="2.2" />
    </>
  ),
  mines: (
    <>
      <circle cx="12" cy="13" r="5.5" />
      <path d="M12 4v3M12 19v1M5 13H3.5M20.5 13H19M7 8l-1.2-1.2M17 8l1.2-1.2" />
      <circle cx="10" cy="11" r="1" />
    </>
  ),
  snake: (
    <>
      <path d="M5 17.5c0-2.5 2-3.5 4-3.5h6c2 0 4-1 4-3.5S17 7 15 7H9" />
      <circle cx="7.5" cy="7" r="2" />
      <path d="M19 17.5h-3" />
    </>
  ),
  paint: (
    <>
      <path d="M12 3.5c-4.7 0-8.5 3.5-8.5 7.8 0 3 2.4 4.2 4.3 3.4 1.4-.6 2.6.2 2.4 1.7-.3 2 .9 4.1 3.6 4.1 4 0 6.7-4 6.7-8.7 0-4.7-3.8-8.3-8.5-8.3z" />
      <circle cx="8" cy="10" r="1" />
      <circle cx="12" cy="7.5" r="1" />
      <circle cx="16" cy="10" r="1" />
    </>
  ),
  pomodoro: (
    <>
      <circle cx="12" cy="13.5" r="7" />
      <path d="M12 6.5c0-1.5.8-2.6 2.3-3M9.5 6.8L12 8.5l2.5-1.7" />
      <path d="M12 10.5v3.2l2 1.5" />
    </>
  ),
  monitor: (
    <>
      <rect x="3" y="4.5" width="18" height="12" rx="1.5" />
      <path d="M6 13l3-3.5 2.5 2 3.5-4.5L18 10" />
      <path d="M9 20h6M12 16.5V20" />
    </>
  ),
};

export default function AppIcon({ id, className, style }: { id: AppId; className?: string; style?: React.CSSProperties }) {
  return (
    <svg {...BASE} className={className} style={style} aria-hidden>
      {PATHS[id]}
    </svg>
  );
}
