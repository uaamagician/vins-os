"use client";

import InkIcon, { isInkIcon } from "./InkIcon";
import { useId } from "react";
import { AppId } from "@/lib/types";

// Full-colour illustrated icons in the spirit of the XP-era desktop the game
// imitates: each app is a little object (an envelope, a folder, a bin), not a
// glyph on a coloured square. Drawn on a 48×48 grid.

type Draw = (g: (name: string) => string) => React.ReactNode;

function Lin({ id, from, to, x2 = 0, y2 = 1 }: { id: string; from: string; to: string; x2?: number; y2?: number }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
      <stop offset="0" stopColor={from} />
      <stop offset="1" stopColor={to} />
    </linearGradient>
  );
}

const ICONS: Record<AppId, Draw> = {
  mail: (g) => (
    <>
      <defs>
        <Lin id={g("a")} from="#ffffff" to="#dbe5f4" />
      </defs>
      <rect x="5" y="11" width="38" height="27" rx="3" fill={`url(#${g("a")})`} stroke="#6f87b3" strokeWidth="1.4" />
      <path d="M6.5 37 19 25M41.5 37 29 25" stroke="#b9c7de" strokeWidth="1.4" fill="none" />
      <path d="M6 12.5 24 27l18-14.5" fill="#eef3fb" stroke="#6f87b3" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="24" cy="26.5" r="4.6" fill="#e5532d" stroke="#b8381a" strokeWidth="1" />
      <path d="M24 29.2s-2.4-1.5-2.4-3.1a1.3 1.3 0 0 1 2.4-.7 1.3 1.3 0 0 1 2.4.7c0 1.6-2.4 3.1-2.4 3.1z" fill="#fff" />
    </>
  ),
  browser: (g) => (
    <>
      <defs>
        <Lin id={g("a")} from="#7fdcff" to="#1a58cf" />
      </defs>
      <circle cx="24" cy="24" r="18" fill={`url(#${g("a")})`} stroke="#164aa8" strokeWidth="1.4" />
      <path d="M8.5 25.5c4.5-5.5 9.5-5.5 14.5 0s10.5 5.5 16.5-.5" stroke="#fff" strokeWidth="3.6" fill="none" strokeLinecap="round" />
      <path d="M11 32.5c3.8-3.8 7.4-3.8 11.2 0s8 3.8 12.3-.3" stroke="#c9efff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <ellipse cx="18" cy="13.5" rx="8" ry="4.5" fill="#fff" opacity=".45" transform="rotate(-20 18 13.5)" />
    </>
  ),
  notes: () => (
    <>
      <rect x="9" y="7" width="29" height="35" rx="2" fill="#fff8c4" stroke="#d4ae3c" strokeWidth="1.3" />
      <rect x="9" y="7" width="29" height="7" rx="2" fill="#f2c13c" />
      {[14, 20, 26, 32].map((x) => (
        <circle key={x} cx={x} cy="8" r="1.6" fill="#fff" stroke="#8a6a12" strokeWidth="1" />
      ))}
      <path d="M13 21h21M13 26h21M13 31h21M13 36h14" stroke="#b9c9ec" strokeWidth="1.2" />
      <path d="M15.5 15v26" stroke="#f08a8a" strokeWidth="1.1" />
      <path d="m30 40 9-17 3.2 1.7-9 17-3.8 1.3z" fill="#f59a2f" stroke="#9a5a12" strokeWidth="1" strokeLinejoin="round" />
      <path d="m39 23 1.3-2.4 3.2 1.7-1.3 2.4z" fill="#ff8fb0" stroke="#9a5a12" strokeWidth="1" />
    </>
  ),
  terminal: (g) => (
    <>
      <defs>
        <Lin id={g("a")} from="#4b95ff" to="#1d52c9" />
      </defs>
      <rect x="5" y="8" width="38" height="31" rx="3" fill="#121722" stroke="#0e2f73" strokeWidth="1.3" />
      <path d="M5 15V11a3 3 0 0 1 3-3h32a3 3 0 0 1 3 3v4z" fill={`url(#${g("a")})`} />
      <rect x="36.5" y="9.6" width="4.2" height="4" rx="1" fill="#e5532d" />
      <path d="m11 21.5 5.5 4.5-5.5 4.5" stroke="#5df28f" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="19.5" y="29" width="9" height="2.3" rx="1" fill="#5df28f" />
    </>
  ),
  // A hint lamp: the assistant hands out one hint at a time, and the
  // filament inside is drawn as a tiny circuit so it still reads as "AI".
  assistant: (g) => (
    <>
      <defs>
        <Lin id={g("a")} from="#fffbe0" to="#ffc61f" />
        <Lin id={g("b")} from="#f2f5fa" to="#8f9cb2" />
      </defs>
      <path d="M8 13.5h3.2M36.8 13.5H40M11.5 4.5l2.2 2.2M36.5 4.5l-2.2 2.2" stroke="#ffb300" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M24 4.5a13 13 0 0 0-8.2 23.1c1.7 1.4 2.7 3.2 2.7 5.2h11c0-2 1-3.8 2.7-5.2A13 13 0 0 0 24 4.5z"
        fill={`url(#${g("a")})`}
        stroke="#c98a0a"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <ellipse cx="18.2" cy="12.5" rx="2.6" ry="4.6" fill="#fff" opacity=".75" transform="rotate(32 18.2 12.5)" />
      <path d="M24 32.5V24m0 0-4.6-4.6M24 24l4.6-4.6M24 24v-8" stroke="#b25e00" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="19.2" cy="19.2" r="2" fill="#fff" stroke="#b25e00" strokeWidth="1.4" />
      <circle cx="28.8" cy="19.2" r="2" fill="#fff" stroke="#b25e00" strokeWidth="1.4" />
      <circle cx="24" cy="15" r="2" fill="#fff" stroke="#b25e00" strokeWidth="1.4" />
      <rect x="18" y="32.6" width="12" height="3.4" rx="1.2" fill={`url(#${g("b")})`} stroke="#5d6a80" strokeWidth="1" />
      <rect x="18.6" y="36" width="10.8" height="3.2" rx="1.2" fill={`url(#${g("b")})`} stroke="#5d6a80" strokeWidth="1" />
      <path d="M20.4 39.2h7.2l-1.6 3.3h-4z" fill="#4d566a" />
    </>
  ),
  chat: () => (
    <>
      <path d="M22 8h14a8 8 0 0 1 8 8v4a8 8 0 0 1-8 8h-1l1.5 5-6.5-5H22a8 8 0 0 1-8-8v-4a8 8 0 0 1 8-8z" fill="#5bd47a" stroke="#2a9446" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M13 18h14a8.5 8.5 0 0 1 8.5 8.5v3A8.5 8.5 0 0 1 27 38H17l-7 5 1.6-5.4A8.5 8.5 0 0 1 4.5 29.5v-3A8.5 8.5 0 0 1 13 18z" fill="#3f8cff" stroke="#1d52c9" strokeWidth="1.3" strokeLinejoin="round" />
      <circle cx="13" cy="28" r="2" fill="#fff" />
      <circle cx="20" cy="28" r="2" fill="#fff" />
      <circle cx="27" cy="28" r="2" fill="#fff" />
    </>
  ),
  folder: (g) => (
    <>
      <defs>
        <Lin id={g("a")} from="#ffe48f" to="#f2b230" />
      </defs>
      <path d="M5 13a2 2 0 0 1 2-2h11l3.5 3.5H41a2 2 0 0 1 2 2V37a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill="#dc9d22" stroke="#a8730f" strokeWidth="1.2" />
      <rect x="9.5" y="15.5" width="29" height="15" rx="1" fill="#fff" stroke="#c9d3e3" strokeWidth="1" />
      <path d="M13 20h16M13 24h22" stroke="#b9c9ec" strokeWidth="1.1" />
      <path d="M4.5 21.5h39l-2.2 16.2a2 2 0 0 1-2 1.8H8.7a2 2 0 0 1-2-1.8z" fill={`url(#${g("a")})`} stroke="#a8730f" strokeWidth="1.2" strokeLinejoin="round" />
    </>
  ),
  trash: (g) => (
    <>
      <defs>
        <Lin id={g("a")} from="#f1f5fb" to="#a9b6ca" x2={1} y2={0} />
      </defs>
      <path d="M12 15h24l-2.4 25a2 2 0 0 1-2 1.8H16.4a2 2 0 0 1-2-1.8z" fill={`url(#${g("a")})`} stroke="#6f7d96" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M19 19.5l.8 18M24 19.5v18M29 19.5l-.8 18" stroke="#8d9ab0" strokeWidth="1.1" />
      <rect x="9.5" y="11" width="29" height="4.6" rx="1.8" fill="#dfe5ee" stroke="#6f7d96" strokeWidth="1.3" />
      <rect x="19.5" y="8" width="9" height="3.4" rx="1.4" fill="#dfe5ee" stroke="#6f7d96" strokeWidth="1.2" />
      <circle cx="24" cy="28" r="5.2" fill="#2e9e3e" />
      <path d="M21.6 29.2l2.4-4 2.4 4z" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
    </>
  ),
  wallet: (g) => (
    <>
      <defs>
        <Lin id={g("a")} from="#c48552" to="#7a4626" />
      </defs>
      <rect x="10" y="8.5" width="22" height="11" rx="1.6" fill="#3f8cff" stroke="#1d52c9" strokeWidth="1.1" transform="rotate(-8 21 14)" />
      <rect x="13" y="10" width="20" height="9" rx="1.4" fill="#ffd34d" stroke="#c48a12" strokeWidth="1.1" transform="rotate(6 23 14)" />
      <rect x="6" y="15" width="36" height="25" rx="4" fill={`url(#${g("a")})`} stroke="#5a3118" strokeWidth="1.3" />
      <path d="M8 19.5h32" stroke="#a96b3e" strokeWidth="1" strokeDasharray="2 2" />
      <rect x="27" y="21.5" width="17" height="12" rx="3" fill="#8c5532" stroke="#5a3118" strokeWidth="1.2" />
      <circle cx="32" cy="27.5" r="2.2" fill="#f5d27a" stroke="#a87a1c" strokeWidth=".8" />
    </>
  ),
  settings: (g) => (
    <>
      <defs>
        <Lin id={g("a")} from="#eef1f6" to="#8a93a6" />
      </defs>
      <circle cx="24" cy="24" r="15.5" fill="none" stroke="#5f6a80" strokeWidth="7.4" strokeDasharray="5.1 7.07" transform="rotate(-8 24 24)" />
      <circle cx="24" cy="24" r="15.5" fill="none" stroke={`url(#${g("a")})`} strokeWidth="5.4" strokeDasharray="5.1 7.07" transform="rotate(-8 24 24)" />
      <circle cx="24" cy="24" r="13" fill={`url(#${g("a")})`} stroke="#5f6a80" strokeWidth="1.3" />
      <circle cx="24" cy="24" r="5.6" fill="#3f8cff" stroke="#fff" strokeWidth="2" />
    </>
  ),
  store: (g) => (
    <>
      <defs>
        <Lin id={g("a")} from="#5fc0ff" to="#1a55cc" />
      </defs>
      <path d="M17.5 19v-4.5a6.5 6.5 0 0 1 13 0V19" stroke="#0f3f99" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M9.5 16.5h29l-1.8 23.5a2.2 2.2 0 0 1-2.2 2H13.5a2.2 2.2 0 0 1-2.2-2z" fill={`url(#${g("a")})`} stroke="#123f9c" strokeWidth="1.3" strokeLinejoin="round" />
      <circle cx="17.5" cy="20.5" r="1.4" fill="#0f3f99" />
      <circle cx="30.5" cy="20.5" r="1.4" fill="#0f3f99" />
      <path d="M15 31c3-3.4 6-3.4 9 0s6 3.4 9 0" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </>
  ),
  gigs: (g) => (
    <>
      <defs>
        <Lin id={g("a")} from="#f6b25c" to="#c2661a" />
      </defs>
      <path d="M18 16v-3.5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2V16" stroke="#6f380c" strokeWidth="2.4" fill="none" />
      <rect x="5.5" y="15.5" width="37" height="25" rx="3.5" fill={`url(#${g("a")})`} stroke="#7a3f0d" strokeWidth="1.3" />
      <path d="M5.5 25.5h37" stroke="#9a4e14" strokeWidth="2.4" />
      <rect x="20.5" y="22.5" width="7" height="7.5" rx="1.4" fill="#ffd76a" stroke="#8a4a12" strokeWidth="1.1" />
    </>
  ),
  viewer: () => (
    <>
      <path d="M9 13l4.5-7.5L18 13zM30 13l4.5-7.5L39 13z" fill="#ff8fa8" stroke="#d6466d" strokeWidth="1.2" strokeLinejoin="round" />
      <rect x="6.5" y="12" width="35" height="29" rx="4" fill="#fff" stroke="#d6466d" strokeWidth="2" />
      <rect x="10" y="15.5" width="28" height="22" rx="1.5" fill="#bfe6ff" />
      <circle cx="31.5" cy="21.5" r="3" fill="#ffd34d" />
      <path d="M10 33l8-9 6 6 4-4 10 10v.5a1.5 1.5 0 0 1-1.5 1.5H11.5a1.5 1.5 0 0 1-1.5-1.5z" fill="#49b86a" />
    </>
  ),
  archive: (g) => (
    <>
      <defs>
        <Lin id={g("a")} from="#ffd86f" to="#f0931c" />
      </defs>
      <rect x="8" y="8" width="32" height="33" rx="3.5" fill={`url(#${g("a")})`} stroke="#a8620f" strokeWidth="1.3" />
      <path d="M24 8v33" stroke="#7a4a0a" strokeWidth="3.4" strokeDasharray="2 1.8" />
      <rect x="20.6" y="22" width="6.8" height="10.5" rx="2.2" fill="#dfe5ee" stroke="#5f6a80" strokeWidth="1.2" />
      <rect x="22.6" y="26.5" width="2.8" height="4" rx="1" fill="#5f6a80" />
    </>
  ),
  antivirus: (g) => (
    <>
      <defs>
        <Lin id={g("a")} from="#5be8d0" to="#0b8a7c" />
      </defs>
      <path d="M24 5l15.5 6v11c0 10-6.5 17.5-15.5 21.5C15 39.5 8.5 32 8.5 22V11z" fill={`url(#${g("a")})`} stroke="#06665c" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M24 8.5v31.3C16.8 36 12 29.8 12 22v-8.6z" fill="#fff" opacity=".18" />
      <path d="M16.5 24l5.2 5.2 9.8-10.4" stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  music: (g) => (
    <>
      <defs>
        <Lin id={g("a")} from="#ff9ccf" to="#e0407f" />
      </defs>
      <circle cx="24" cy="24" r="18" fill="#1c1e26" stroke="#0a0b10" strokeWidth="1.2" />
      <circle cx="24" cy="24" r="14.5" fill="none" stroke="#353845" strokeWidth=".9" />
      <circle cx="24" cy="24" r="11.5" fill="none" stroke="#353845" strokeWidth=".9" />
      <path d="M11 17a15 15 0 0 1 9-7" stroke="#fff" strokeWidth="2" opacity=".35" fill="none" strokeLinecap="round" />
      <circle cx="24" cy="24" r="7.5" fill={`url(#${g("a")})`} />
      <circle cx="24" cy="24" r="1.7" fill="#1c1e26" />
    </>
  ),
  knowledge: () => (
    <>
      <path d="M4.5 12.5c6-2 13-2 19.5 1.5 6.5-3.5 13.5-3.5 19.5-1.5V39c-6-2-13-2-19.5 1.5C17.5 37 10.5 37 4.5 39z" fill="#f08a24" stroke="#a5520c" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M7.5 11c5.5-1.5 11.5-1 16.5 2v24.5c-5-3-11-3.5-16.5-2z" fill="#fffaf0" stroke="#c6782a" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M40.5 11c-5.5-1.5-11.5-1-16.5 2v24.5c5-3 11-3.5 16.5-2z" fill="#fffaf0" stroke="#c6782a" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M11 17c3.4-.5 6.6 0 9.5 1.3M11 22c3.4-.5 6.6 0 9.5 1.3M11 27c3.4-.5 6.6 0 9.5 1.3M27.5 18.3c2.9-1.3 6.1-1.8 9.5-1.3M27.5 23.3c2.9-1.3 6.1-1.8 9.5-1.3" stroke="#d8c3a2" strokeWidth="1" fill="none" />
      <path d="M33 10.5V21l2-1.7 2 1.7V10.4" fill="#e5532d" stroke="#a8301a" strokeWidth=".9" strokeLinejoin="round" />
    </>
  ),
  mines: () => (
    <>
      <circle cx="21.5" cy="28" r="13" fill="#262a35" stroke="#0a0c12" strokeWidth="1.3" />
      <ellipse cx="16.5" cy="23" rx="3.6" ry="2.4" fill="#fff" opacity=".45" transform="rotate(-35 16.5 23)" />
      <rect x="27" y="12.5" width="7" height="6" rx="1.2" fill="#5f6a80" stroke="#0a0c12" strokeWidth="1.1" transform="rotate(42 30.5 15.5)" />
      <path d="M33 12c1.5-3 4-4 6-2.5" stroke="#9a7a4a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M40 5.5l1 3 3 .5-2.5 1.8.8 3-2.3-2-2.6 1.5 1-2.8-2.3-2.1 3 .1z" fill="#ffcf3a" stroke="#e5532d" strokeWidth=".8" strokeLinejoin="round" />
    </>
  ),
  snake: () => (
    <>
      <rect x="33" y="31" width="8" height="8" rx="1.5" fill="#ffd34d" stroke="#c48a12" strokeWidth="1.1" />
      <path d="M8 38c0-6 5-8 10-8s9-2 9-7-4-7-8-7-6-3-4-6 7-2 10-1" stroke="#1d7a34" strokeWidth="8.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 38c0-6 5-8 10-8s9-2 9-7-4-7-8-7-6-3-4-6 7-2 10-1" stroke="#4cc964" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="27.5" cy="9" r="4.6" fill="#4cc964" stroke="#1d7a34" strokeWidth="1.3" />
      <circle cx="29" cy="7.8" r="1.1" fill="#10305f" />
      <path d="M32 9.5h3l1.2-1.2M35 9.5l1.2 1.2" stroke="#e5532d" strokeWidth="1.1" fill="none" strokeLinecap="round" />
    </>
  ),
  paint: () => (
    <>
      <path d="M24 7C12.5 7 5 14.5 5 23.5S12 40 21.5 40c3 0 4-2 3-4s-.5-4.5 2.5-4.5h6c5.5 0 10-3.5 10-9C43 13.5 34.5 7 24 7z" fill="#f6e2c0" stroke="#a9773c" strokeWidth="1.3" />
      <circle cx="14" cy="21" r="3" fill="#e5532d" />
      <circle cx="21" cy="14.5" r="3" fill="#ffcf3a" />
      <circle cx="30" cy="14.5" r="3" fill="#2e9e3e" />
      <circle cx="36" cy="21.5" r="3" fill="#3f8cff" />
      <circle cx="13.5" cy="30" r="3" fill="#b45ae0" />
      <path d="M29 41l9-13" stroke="#8a5a2a" strokeWidth="3" strokeLinecap="round" />
      <path d="M37.5 28.8l2.5-3.8" stroke="#c0c8d4" strokeWidth="3.4" />
      <path d="M40 25c1-1.8 2.8-3 4-2.6.3 1.4-.8 3.2-2.6 4.2z" fill="#1d52c9" />
    </>
  ),
  pomodoro: (g) => (
    <>
      <defs>
        <Lin id={g("a")} from="#ff8a6b" to="#d42b1c" />
      </defs>
      <circle cx="24" cy="27" r="15.5" fill={`url(#${g("a")})`} stroke="#9a1c10" strokeWidth="1.3" />
      <ellipse cx="17" cy="21" rx="4" ry="2.6" fill="#fff" opacity=".4" transform="rotate(-30 17 21)" />
      <path d="M24 13.5l-3-3.5 3.6 1.1L26 7.5l1 3.8 3.8-.6-3 3.3 3.6 1.4-4.4.2L24 18l-1-2.8-4.4.4 3.3-2.3-2.9-2.6z" fill="#3fb34f" stroke="#1d7a34" strokeWidth=".9" strokeLinejoin="round" />
      <path d="M24 22v6l4 2.5" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  monitor: (g) => (
    <>
      <defs>
        <Lin id={g("a")} from="#4b95ff" to="#1d52c9" />
      </defs>
      <rect x="5" y="8" width="38" height="31" rx="3" fill="#fff" stroke="#3b4a6b" strokeWidth="1.3" />
      <path d="M5 15V11a3 3 0 0 1 3-3h32a3 3 0 0 1 3 3v4z" fill={`url(#${g("a")})`} />
      <rect x="10" y="27" width="5" height="8" fill="#2e9e3e" />
      <rect x="17.5" y="22" width="5" height="13" fill="#3f8cff" />
      <rect x="25" y="25" width="5" height="10" fill="#f2b230" />
      <rect x="32.5" y="19" width="5" height="16" fill="#e5532d" />
      <path d="M10 23l7.5-4 7.5 3 7.5-5" stroke="#10305f" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
};

export default function AppIcon({ id, className, style, badge, opened }: { id: AppId; badge?: number; opened?: boolean; className?: string; style?: React.CSSProperties }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (isInkIcon(id)) return <InkIcon id={id} className={className} style={style} badge={badge} opened={opened} />;
  return (
    <svg viewBox="0 0 48 48" className={className} style={style} aria-hidden>
      {ICONS[id]((name) => `i${uid}${name}`)}
    </svg>
  );
}
