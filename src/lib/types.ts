export type AppId =
  | "knowledge"
  | "mail"
  | "browser"
  | "notes"
  | "terminal"
  | "assistant"
  | "chat"
  | "folder"
  | "trash"
  | "wallet"
  | "settings"
  | "store"
  | "gigs"
  | "viewer"
  | "archive"
  | "antivirus"
  | "music"
  | "mines"
  | "snake"
  | "paint"
  | "pomodoro"
  | "monitor";

export interface WindowState {
  id: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  minimized: boolean;
  restore?: { x: number; y: number; width: number; height: number };
}

export interface Transaction {
  label: string;
  detail: string;
  amount: number;
  at: number;
}

export interface GameState {
  chapter: number;
  risk: number;
  money: number;
  unlockedApps: AppId[];
  flags: Record<string, boolean>;
  readMail: string[];
  notes: string;
  trashItems: string[];
  transactions: Transaction[];
  updatedAt: number;
}

export const DEFAULT_GAME_STATE: GameState = {
  chapter: 1,
  risk: 0,
  money: 0,
  unlockedApps: ["mail", "chat", "browser", "terminal", "assistant", "notes", "folder", "trash"],
  flags: {},
  readMail: [],
  notes: "",
  trashItems: [],
  transactions: [],
  updatedAt: Date.now(),
};

export const APP_META: Record<AppId, { label: string; icon: string }> = {
  knowledge: { label: "知識庫", icon: "📖" },
  mail: { label: "郵件", icon: "✉️" },
  browser: { label: "Wave 瀏覽器", icon: "🌐" },
  notes: { label: "備忘錄", icon: "📝" },
  terminal: { label: "終端機", icon: "⌨️" },
  assistant: { label: "AI 助手", icon: "💡" },
  chat: { label: "Wave 聊天", icon: "💬" },
  folder: { label: "資料夾", icon: "📁" },
  trash: { label: "垃圾桶", icon: "🗑️" },
  wallet: { label: "錢包", icon: "💰" },
  settings: { label: "設定", icon: "⚙️" },
  store: { label: "Wave 商店", icon: "🛍️" },
  gigs: { label: "案源", icon: "💼" },
  viewer: { label: "喵看圖", icon: "🖼️" },
  archive: { label: "拉鍊精靈", icon: "🗜️" },
  antivirus: { label: "小盾防護", icon: "🛡️" },
  music: { label: "Lofi 小站", icon: "🎵" },
  mines: { label: "踩地雷", icon: "💣" },
  snake: { label: "封包貪食蛇", icon: "🐍" },
  paint: { label: "小畫家", icon: "🎨" },
  pomodoro: { label: "番茄鐘", icon: "🍅" },
  monitor: { label: "系統監視器", icon: "📊" },
};
