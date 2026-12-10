import Link from "next/link";

const LINKS = [
  { href: "/", label: "首頁" },
  { href: "/learn", label: "先備知識" },
  { href: "/how-to-play", label: "玩法說明" },
  { href: "/story", label: "故事" },
  { href: "/credits", label: "關於" },
];

export default function SiteFooter() {
  return (
    <footer className="luna-task text-white mt-auto">
      <div className="max-w-6xl mx-auto px-5 py-6 flex flex-col md:flex-row md:items-center gap-4 md:justify-between">
        <nav className="flex flex-wrap gap-x-5 gap-y-2">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-white/90 hover:text-white hover:underline underline-offset-4">
              {l.label}
            </Link>
          ))}
        </nav>
        <p className="text-white/80">課程作業。劇情、人物與所有系統皆為虛構。</p>
      </div>
    </footer>
  );
}
