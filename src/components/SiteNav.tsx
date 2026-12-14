import Link from "next/link";
import { VinsMark } from "./VinsChrome";
import SiteFx from "./site/SiteFx";
import { SITE_LINKS as LINKS } from "@/lib/site/nav";


export default function SiteNav() {
  return (
    <header className="luna-bar sticky top-0 z-50 w-full text-white shadow-[0_1px_0_#0b3fa8]">
      <SiteFx />
      <span aria-hidden className="scroll-bar" />
      <nav className="max-w-6xl mx-auto flex items-center justify-between gap-4 px-5 h-14">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-wide drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)]">
          <VinsMark className="w-7 h-7" />
          VINS_OS
        </Link>

        <div className="hidden lg:flex items-center gap-5">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-white/90 hover:text-white hover:underline underline-offset-4">
              {l.label}
            </Link>
          ))}
          <Link href="/play" className="rounded-full bg-white text-[#0b3fa8] px-5 py-1.5 font-bold hover:bg-[#e8f1ff]">
            開始遊戲
          </Link>
        </div>

        <details className="lg:hidden relative">
          <summary className="list-none cursor-pointer task-btn rounded-md px-4 py-2.5 [&::-webkit-details-marker]:hidden">選單</summary>
          <div className="absolute right-0 mt-2 w-56 max-h-[calc(100dvh-5rem)] rounded-lg overflow-y-auto overscroll-contain bg-white text-[var(--ink,#13203f)] shadow-xl border border-[#9db8ea]">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="block px-4 py-3 border-b border-[#e3ebfb] hover:bg-[#eef4fc]">
                {l.label}
              </Link>
            ))}
            <Link href="/play" className="block px-4 py-3 font-bold text-[#0b3fa8] hover:bg-[#eef4fc]">
              開始遊戲
            </Link>
          </div>
        </details>
      </nav>
    </header>
  );
}
