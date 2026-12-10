import { WallpaperId, wallpaperSrc } from "@/lib/prefs";

// The desktop quietly reflects how things are going: as risk rises the
// wallpaper loses its colour and the edges darken. Nothing announces it.
function mood(risk: number, infected: boolean) {
  if (infected || risk >= 70) return { filter: "saturate(0.45) brightness(0.78) hue-rotate(-12deg)", vignette: 0.55, scan: true };
  if (risk >= 35) return { filter: "saturate(0.75) brightness(0.93)", vignette: 0.25, scan: false };
  return { filter: "none", vignette: 0, scan: false };
}

export default function Wallpaper({
  kind,
  custom,
  risk = 0,
  infected = false,
}: {
  kind: WallpaperId;
  custom: string | null;
  risk?: number;
  infected?: boolean;
}) {
  const src = kind === "custom" ? custom ?? wallpaperSrc("bliss") : wallpaperSrc(kind);
  const m = mood(risk, infected);
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <div
        className="absolute inset-0 bg-cover bg-center transition-[filter] duration-[2500ms]"
        style={{ backgroundImage: `url(${src})`, filter: m.filter }}
      />
      <div
        className="absolute inset-0 transition-opacity duration-[2500ms]"
        style={{ opacity: m.vignette, background: "radial-gradient(ellipse at center, transparent 45%, rgba(20,8,30,0.9) 100%)" }}
      />
      {m.scan && (
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{ background: "repeating-linear-gradient(0deg, #000 0 1px, transparent 1px 3px)" }}
        />
      )}
    </div>
  );
}
