import { AppId } from "@/lib/types";
import AppIcon from "./AppIcon";

// Desktop-style icon: the illustration itself, with a soft shadow so it sits
// on any wallpaper. No coloured square behind it.
export default function AppTile({ id, size = 56, badge }: { id: AppId; badge?: number; size?: number }) {
  return (
    <span className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <AppIcon
        id={id}
        badge={badge}
        className="w-full h-full"
        style={{ filter: `drop-shadow(0 ${Math.max(1, size / 24)}px ${Math.max(1, size / 16)}px rgba(0,0,0,0.35))` }}
      />
    </span>
  );
}
