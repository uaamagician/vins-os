import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import Ambient from "./Ambient";

export default function PageShell({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="site night flex-1 flex flex-col">
      <Ambient />
      <SiteNav />
      <main className="flex-1 max-w-6xl w-full mx-auto px-5 py-12 sm:py-20 flex flex-col gap-12">
        <header className="flex flex-col gap-5">
          <h1 className="serif text-4xl sm:text-6xl font-bold tracking-wide site-rise">{title}</h1>
          <span className="rule" />
          <p className="leading-8 text-[#a8a091] max-w-prose">{intro}</p>
        </header>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
