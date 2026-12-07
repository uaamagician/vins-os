import Link from "next/link";

const LINKS = [
  { href: "/learn", label: "先備知識" },
  { href: "/story", label: "故事" },
  { href: "/how-to-play", label: "玩法說明" },
  { href: "/credits", label: "關於" },
];

export default function SiteNav() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#1f232c] bg-[#0b0d12]/90 backdrop-blur">
      <nav className="max-w-6xl mx-auto flex flex-wrap gap-2 items-center justify-between px-4 py-4">
        <Link href="/" className="font-mono text-sm text-[#3ddc97] tracking-tight">
          VINS_OS
        </Link>
        <div className="flex items-center gap-2 sm:gap-6 text-xs sm:text-sm text-[#9aa0b0]">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-[#d8dbe6]">
              {l.label}
            </Link>
          ))}
          <Link
            href="/play"
            className="px-3 py-1.5 rounded-sm border border-[#3ddc97]/40 text-[#3ddc97] hover:bg-[#3ddc97]/10 font-mono text-xs"
          >
            開始遊戲
          </Link>
        </div>
      </nav>
    </header>
  );
}
