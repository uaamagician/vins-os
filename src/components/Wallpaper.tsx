import { WallpaperId, wallpaperSrc } from "@/lib/prefs";

export default function Wallpaper({ kind, custom }: { kind: WallpaperId; custom: string | null }) {
  const src = kind === "custom" ? custom ?? wallpaperSrc("bliss") : wallpaperSrc(kind);
  return (
    <div
      className="pointer-events-none absolute inset-0 bg-cover bg-center"
      style={{ backgroundImage: `url(${src})` }}
      aria-hidden
    />
  );
}
