import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import NightSky from "./NightSky";

export default function PageShell({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="site night flex-1 flex flex-col">
      <NightSky />
      <SiteNav />
      <main className="flex-1 max-w-5xl w-full mx-auto px-5 py-12 sm:py-16 flex flex-col gap-10">
        <div className="flex flex-col gap-3 site-rise">
          <h1 className="font-hand fs-1 font-bold night-title w-fit">{title}</h1>
          <p className="leading-8 text-[#9fc3ff] max-w-prose">{intro}</p>
        </div>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
