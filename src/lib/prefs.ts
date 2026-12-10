export type WallpaperId = "bliss" | "sunset" | "night" | "aurora" | "custom";
export type ThemeId = "blue" | "green" | "pink" | "purple" | "orange" | "graphite";
export type IconSizeId = "sm" | "md" | "lg";

export interface Sticky {
  id: number;
  x: number;
  y: number;
  text: string;
  color: "yellow" | "pink" | "blue" | "green";
}

export interface Prefs {
  wallpaper: WallpaperId;
  customWallpaper: string | null;
  theme: ThemeId;
  iconSize: IconSizeId;
  browserHome: string;
  browserDark: boolean;
  showBookmarks: boolean;
  stickies: Sticky[];
}

export const DEFAULT_PREFS: Prefs = {
  wallpaper: "bliss",
  customWallpaper: null,
  theme: "blue",
  iconSize: "sm",
  browserHome: "wave://home",
  browserDark: false,
  showBookmarks: true,
  stickies: [],
};

export const ICON_SIZES: { id: IconSizeId; label: string; px: number }[] = [
  { id: "sm", label: "小", px: 40 },
  { id: "md", label: "中", px: 48 },
  { id: "lg", label: "大", px: 56 },
];

export const WALLPAPERS: { id: WallpaperId; label: string }[] = [
  { id: "bliss", label: "晴空草坡" },
  { id: "sunset", label: "夕陽小丘" },
  { id: "night", label: "星夜" },
  { id: "aurora", label: "極光雪夜" },
];

// 四張桌布都是手繪圖,放在 public/wallpapers 裡。
export const wallpaperSrc = (id: Exclude<WallpaperId, "custom">) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/wallpapers/${id}.jpg`;

interface ThemeDef {
  label: string;
  swatch: string;
  vars: Record<string, string>;
}

function theme(label: string, swatch: string, top: string, mid: string, bot: string, border: string, soft: string, start: string): ThemeDef {
  return {
    label,
    swatch,
    vars: {
      "--win-top": top,
      "--win-mid": mid,
      "--win-bot": bot,
      "--win-border": border,
      "--win-soft": soft,
      "--task-top": top,
      "--task-mid": mid,
      "--task-bot": bot,
      "--start-top": start,
      "--accent": mid,
    },
  };
}

export const THEMES: Record<ThemeId, ThemeDef> = {
  blue: theme("經典藍", "#2f74ea", "#5a9bff", "#2f74ea", "#2160d6", "#2a64d8", "#a9c4f2", "#5fd35a"),
  green: theme("清新綠", "#3aa55a", "#7fdc8f", "#3aa55a", "#2a8a47", "#2f8f4c", "#b6e3c0", "#ffb54d"),
  pink: theme("蜜桃粉", "#ec6fa0", "#ffa6c8", "#ec6fa0", "#d4508a", "#d4508a", "#f5c4d8", "#7ac7ff"),
  purple: theme("葡萄紫", "#8a63e0", "#b79cff", "#8a63e0", "#6e47c4", "#6e47c4", "#d3c4f5", "#5fd35a"),
  orange: theme("暖陽橘", "#f08a2e", "#ffbd6e", "#f08a2e", "#d56d14", "#d56d14", "#f7d3aa", "#5fb4ff"),
  graphite: theme("石墨灰", "#5d6676", "#8a93a5", "#5d6676", "#454d5b", "#454d5b", "#c3c9d4", "#5fd35a"),
};

const KEY = "vins-os:prefs";

export function loadPrefs(): Prefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_PREFS;
    const merged = { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<Prefs>) };
    // a wallpaper that no longer exists falls back to the default
    if (merged.wallpaper !== "custom" && !WALLPAPERS.some((w) => w.id === merged.wallpaper)) {
      merged.wallpaper = DEFAULT_PREFS.wallpaper;
    }
    return merged;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(p: Prefs): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}

// Downscale a user-picked image so it fits comfortably in localStorage.
export function imageToDataUrl(file: File, maxW = 1600): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxW / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("canvas"));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image"));
    };
    img.src = url;
  });
}
