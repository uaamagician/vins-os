import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import NetField from "./NetField";

import "./paper.css";

const stamps = {
  learn: "M8 15Q25 9 40 19Q55 9 72 15V56Q56 51 40 61Q24 51 8 56ZM40 19V61M16 25Q25 22 32 27M16 34Q25 31 32 36M49 28L54 33L65 21",
  lab: "M7 14H73V58H7ZM7 24H73M14 19H16M21 19H23M18 33L27 40L18 47M34 47H49",
  quiz: "M16 6H53L64 17V65H16ZM53 6V17H64M25 26L29 30L36 21M42 27H55M25 40L29 44L36 35M42 41H55M25 52H33V59H25ZM42 55H52",
};
type Props = { title: string; intro: string; children: React.ReactNode; paper?: keyof typeof stamps };

export default function PageShell({ title, intro, children, paper }: Props) {
  return (
    <div className={`site ${paper ? "paper" : "night"} flex-1 flex flex-col`} data-paper={paper}>
      <NetField tone={paper ? "light" : "dark"} />
      <SiteNav />
      <main className="flex-1 max-w-5xl w-full mx-auto px-5 py-12 sm:py-16 flex flex-col gap-10">
        <div className="page-heading flex flex-col gap-3 site-rise">
          {paper && (
            <svg aria-hidden viewBox="0 0 80 72" className="paper-stamp">
              <path fill="var(--marker)" d="M3 32L72 4L78 39L9 68Z" />
              <path pathLength="1" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" d={stamps[paper]} />
            </svg>
          )}
          <h1 className="font-hand fs-1 font-bold night-title w-fit">{title}</h1>
          <p className={`leading-8 max-w-prose ${paper ? "paper-note" : "text-[#9fc3ff]"}`}>{intro}</p>
        </div>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
