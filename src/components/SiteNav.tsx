import Link from "next/link";

const LINKS = [
  { href: "/story", label: "故事背景" },
  { href: "/how-to-play", label: "玩法說明" },
  { href: "/learn", label: "資安知識" },
  { href: "/credits", label: "關於" },
];

export default function SiteNav({ light = false }: { light?: boolean }) {
  return (
    <header className={`sticky top-0 z-50 border-b backdrop-blur ${light ? "border-[#39392f]/25 bg-[#f6f2e8]/95" : "border-white/10 bg-[#101317]/95"}`}>
      <nav aria-label="主導覽" className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-5 gap-y-3 px-5 py-3 sm:grid-cols-[auto_1fr_auto] sm:gap-x-8 sm:px-9">
        <Link href="/" className={`font-mono text-base font-semibold tracking-tight ${light ? "text-[#272721]" : "text-[#3ddc97]"}`}>
          VINS_OS
        </Link>
        <div className={`col-span-2 row-start-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm sm:col-span-1 sm:col-start-2 sm:row-start-1 ${light ? "text-[#4e4b40]" : "text-[#bdc6d2]"}`}>
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={light ? "py-1 hover:text-[#873527]" : "py-1 hover:text-white"}>
              {link.label}
            </Link>
          ))}
        </div>
        <Link href="/play" className={`col-start-2 row-start-1 border px-3 py-1.5 text-sm font-medium sm:col-start-3 ${light ? "border-[#873527] text-[#873527] hover:bg-[#873527]/10" : "rounded-md border-[#3ddc97]/55 text-[#82eec2] hover:bg-[#3ddc97]/10"}`}>
          進入遊戲
        </Link>
      </nav>
    </header>
  );
}
