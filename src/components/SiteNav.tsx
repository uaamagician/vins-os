import Link from "next/link";

const LINKS = [
  { href: "/story", label: "故事背景" },
  { href: "/how-to-play", label: "玩法說明" },
  { href: "/learn", label: "資安知識" },
  { href: "/credits", label: "關於" },
];

export default function SiteNav() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#101317]/95 backdrop-blur">
      <nav aria-label="主導覽" className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-5 gap-y-3 px-5 py-3 sm:grid-cols-[auto_1fr_auto] sm:gap-x-8 sm:px-9">
        <Link href="/" className="font-mono text-base font-semibold tracking-tight text-[#3ddc97]">
          VINS_OS
        </Link>
        <div className="col-span-2 row-start-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#bdc6d2] sm:col-span-1 sm:col-start-2 sm:row-start-1">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="py-1 hover:text-white">
              {link.label}
            </Link>
          ))}
        </div>
        <Link href="/play" className="col-start-2 row-start-1 rounded-md border border-[#3ddc97]/55 px-3 py-1.5 text-sm font-medium text-[#82eec2] hover:bg-[#3ddc97]/10 sm:col-start-3">
          進入遊戲
        </Link>
      </nav>
    </header>
  );
}
