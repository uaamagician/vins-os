import { useDesktopStore } from "./store";
import { VinsMark } from "@/components/VinsChrome";
import { useContextMenu, type MenuItem } from "./contextMenu";
import { APP_META, type AppId, type WindowState } from "./types";
import { APP_INFO } from "./appInfo";
import { WALLPAPERS } from "./prefs";
import { storyChapter } from "./story";
import AppIcon from "@/components/AppIcon";

// Apps that come with the computer and can't be uninstalled.
export const BUILT_IN: AppId[] = ["mail", "chat", "browser", "terminal", "assistant", "notes", "folder", "trash", "settings", "store", "gigs", "knowledge"];

const store = () => useDesktopStore.getState();
const bootedAt = typeof window === "undefined" ? 0 : Date.now();

export function windowMenu(win: WindowState): MenuItem[] {
  const s = store();
  return [
    { label: win.minimized ? "還原" : "最小化", onClick: () => (win.minimized ? s.focusWindow(win.id) : s.minimizeWindow(win.id)) },
    { label: win.restore ? "還原大小" : "最大化", onClick: () => (s.focusWindow(win.id), s.toggleMaximize(win.id)) },
    { sep: true },
    { label: "內容", onClick: () => showAppProps(win.appId) },
    { sep: true },
    { label: "關閉", hint: "Alt+F4", danger: true, onClick: () => s.closeWindow(win.id) },
  ];
}

export function showAppProps(id: AppId) {
  const info = APP_INFO[id];
  useContextMenu.getState().showProps({
    title: `${APP_META[id].label} 內容`,
    icon: <AppIcon id={id} className="w-11 h-11" />,
    heading: APP_META[id].label,
    rows: [
      ["類型", "應用程式"],
      ["版本", info.version],
      ["大小", info.size],
      ["位置", `C:\\VINS\\Apps\\${id}`],
      ["來源", BUILT_IN.includes(id) ? "隨電腦附的" : "Wave 商店"],
    ],
    note: info.desc,
  });
}

export function iconMenu(id: AppId): MenuItem[] {
  const s = store();
  const items: MenuItem[] = [{ label: "開啟", bold: true, onClick: () => s.openApp(id) }];
  if (!BUILT_IN.includes(id)) {
    items.push({
      label: "解除安裝",
      danger: true,
      onClick: () => {
        const g = store().game;
        store().windows.filter((w) => w.appId === id).forEach((w) => store().closeWindow(w.id));
        store().patchGame({ unlockedApps: g.unlockedApps.filter((a) => a !== id) });
        store().pushToast(`已解除安裝「${APP_META[id].label}」,可以再從 Wave 商店裝回來。`, "info");
      },
    });
  }
  items.push({ sep: true }, { label: "內容", onClick: () => showAppProps(id) });
  return items;
}

function systemHealth(risk: number, infected: boolean) {
  if (infected) return "偵測到不明程式";
  if (risk >= 70) return "被盯上了";
  if (risk >= 35) return "有點不對勁";
  return "良好";
}

export function showAbout() {
  const s = store();
  const g = s.game;
  const minutes = Math.max(1, Math.round((Date.now() - bootedAt) / 60000));
  const installed = g.unlockedApps.filter((a) => !BUILT_IN.includes(a)).length;
  const net =
    g.risk >= 25 || g.flags.it_warned_ignored
      ? "宿舍網路(資訊中心標記:異常流量)"
      : "宿舍網路";
  useContextMenu.getState().showProps({
    title: "系統內容",
    icon: <VinsMark className="w-10 h-10" />,
    heading: "VINS_OS 1.0 學生版",
    rows: [
      ["電腦名稱", "VINS-LAPTOP"],
      ["使用者", "我(資訊安全概論 修課生)"],
      ["目前進度", `第 ${storyChapter(g)} 章`],
      ["系統狀態", systemHealth(g.risk, g.flags.infected === true)],
      ["網路", net],
      ["自己裝的軟體", `${installed} 個`],
      ["這次開機", `${minutes} 分鐘`],
    ],
    note:
      g.risk >= 70
        ? "這台電腦最近的連線紀錄有點多。你自己知道為什麼。"
        : g.risk >= 35
        ? "桌布好像沒以前那麼亮了。是錯覺嗎?"
        : "這學期要用的電腦。所有練習都只連到課堂給的環境。",
  });
}

export function desktopMenu(at: { x: number; y: number }, refresh: () => void): MenuItem[] {
  const s = store();
  const nextWall = () => {
    const ids = WALLPAPERS.map((w) => w.id);
    const cur = ids.indexOf(s.prefs.wallpaper as (typeof ids)[number]);
    s.setPrefs({ wallpaper: ids[(cur + 1) % ids.length] });
  };
  return [
    { label: "重新整理", hint: "F5", onClick: refresh },
    { label: "自動排列圖示", onClick: () => useDesktopStore.setState({ iconPositions: {} }) },
    { sep: true },
    {
      label: "新增便利貼",
      onClick: () => {
        const list = store().prefs.stickies;
        s.setPrefs({
          stickies: [...list, { id: Date.now(), x: Math.min(at.x, window.innerWidth - 200), y: Math.min(at.y, window.innerHeight - 200), text: "", color: "yellow" }],
        });
      },
    },
    { label: "在這裡開終端機", onClick: () => s.openApp("terminal") },
    { sep: true },
    { label: "下一張桌布", onClick: nextWall },
    { label: "顯示設定", onClick: () => s.openApp("settings") },
    { sep: true },
    { label: "內容", onClick: showAbout },
  ];
}

export function taskbarMenu(): MenuItem[] {
  const s = store();
  return [
    { label: s.windows.some((w) => !w.minimized) ? "顯示桌面" : "叫回視窗", disabled: s.windows.length === 0, onClick: s.toggleDesktop },
    { label: "關閉所有視窗", disabled: s.windows.length === 0, onClick: () => s.windows.forEach((w) => s.closeWindow(w.id)) },
    { sep: true },
    { label: "系統監視器", disabled: !s.game.unlockedApps.includes("monitor"), onClick: () => s.openApp("monitor") },
    { label: "內容", onClick: showAbout },
  ];
}
