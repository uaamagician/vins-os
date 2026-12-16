import { create } from "zustand";
import { AppId, DEFAULT_GAME_STATE, GameState, WindowState } from "./types";
import { visibleMails } from "./story";
import { Prefs, loadPrefs, savePrefs } from "./prefs";

let zCounter = 1;

export const TASKBAR_H = 44;

function workspace() {
  return { x: 0, y: 0, width: window.innerWidth, height: Math.max(1, window.innerHeight - TASKBAR_H) };
}

function fitWindow(rect: NonNullable<WindowState["restore"]>) {
  const area = workspace();
  const width = Math.min(rect.width, area.width);
  const height = Math.min(rect.height, area.height);
  return {
    width, height,
    x: Math.max(0, Math.min(rect.x, area.width - width)),
    y: Math.max(0, Math.min(rect.y, area.height - height)),
  };
}

// apps that need more room than the standard 600×430 window
const DEFAULT_SIZE: Partial<Record<AppId, { width: number; height: number }>> = {
  music: { width: 880, height: 540 },
  chat: { width: 660, height: 470 },
  assistant: { width: 620, height: 500 },
  browser: { width: 860, height: 560 },
  mines: { width: 340, height: 440 },
  snake: { width: 460, height: 520 },
  paint: { width: 760, height: 520 },
  pomodoro: { width: 360, height: 420 },
  monitor: { width: 560, height: 440 },
  store: { width: 720, height: 500 },
  gigs: { width: 660, height: 500 },
  knowledge: { width: 720, height: 500 },
  folder: { width: 640, height: 440 },
  mail: { width: 700, height: 460 },
};
let toastSeq = 1;

export interface Toast {
  id: number;
  text: string;
  kind: "info" | "good" | "warn" | "bad";
  app?: AppId; // where tapping the notification goes
}

interface DesktopStore {
  windows: WindowState[];
  game: GameState;
  uid: string | null;
  loaded: boolean;
  iconPositions: Partial<Record<AppId, { x: number; y: number }>>;
  appArgs: Partial<Record<AppId, string>>;
  toasts: Toast[];
  pushToast: (text: string, kind?: Toast["kind"], app?: AppId) => void;
  dismissToast: (id: number) => void;
  tourOpen: boolean;
  setTourOpen: (v: boolean) => void;
  prefs: Prefs;
  setPrefs: (patch: Partial<Prefs>) => void;

  setUid: (uid: string | null) => void;
  setGame: (g: GameState) => void;
  setLoaded: (v: boolean) => void;
  patchGame: (patch: Partial<GameState>) => void;
  moveIcon: (id: AppId, x: number, y: number) => void;

  selectMail: (id: string) => void;
  openApp: (appId: AppId, arg?: string) => void;
  closeWindow: (id: string) => void;
  goHome: () => void;
  /** The window switcher: every open window shrunk to a preview. */
  switching: boolean;
  setSwitching: (v: boolean) => void;
  focusWindow: (id: string) => void;
  fitWindows: () => void;
  moveWindow: (id: string, x: number, y: number) => void;
  minimizeWindow: (id: string) => void;
  resizeWindow: (id: string, x: number, y: number, width: number, height: number) => void;
  toggleMaximize: (id: string) => void;
  /** Windows tucked away by the last "show desktop", lowest first. */
  tucked: string[];
  /** Show desktop / bring the tucked windows back, like a phone's home bar. */
  toggleDesktop: () => void;
}

export const useDesktopStore = create<DesktopStore>((set, get) => ({
  windows: [],
  game: DEFAULT_GAME_STATE,
  uid: null,
  loaded: false,
  iconPositions: {},
  appArgs: {},
  toasts: [],
  pushToast: (text, kind = "info", app) =>
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id: toastSeq++, text, kind, app }] })),
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  tourOpen: false,
  setTourOpen: (v) => set({ tourOpen: v }),
  prefs: loadPrefs(),
  setPrefs: (patch) =>
    set((s) => {
      const prefs = { ...s.prefs, ...patch };
      savePrefs(prefs);
      return { prefs };
    }),

  setUid: (uid) => set({ uid }),
  setGame: (g) => set((state) => ({ game: g, appArgs: { ...state.appArgs, mail: undefined } })),
  setLoaded: (v) => set({ loaded: v }),
  patchGame: (patch) =>
    set((s) => ({ game: { ...s.game, ...patch, updatedAt: Date.now() } })),
  moveIcon: (id, x, y) =>
    set((s) => ({ iconPositions: { ...s.iconPositions, [id]: { x, y } } })),

  selectMail: (id) =>
    set((state) => {
      if (!visibleMails(state.game).some((mail) => mail.id === id)) return state;
      const appArgs = { ...state.appArgs, mail: id };
      if (state.game.readMail.includes(id)) return { appArgs };
      return {
        appArgs,
        game: { ...state.game, readMail: [...state.game.readMail, id], updatedAt: Date.now() },
      };
    }),
  openApp: (appId, arg) => {
    set({ switching: false });
    if (arg !== undefined) {
      if (appId === "mail") get().selectMail(arg);
      else set((s) => ({ appArgs: { ...s.appArgs, [appId]: arg } }));
    }
    const existing = get().windows.find((w) => w.appId === appId);
    if (existing) {
      set((s) => ({
        windows: s.windows.map((w) =>
          w.id === existing.id
            ? { ...w, minimized: false, zIndex: ++zCounter }
            : w
        ),
      }));
      return;
    }
    // open in the middle, each new one a step further down, so the icons stay in view
    const offset = (get().windows.length % 6) * 28;
    const size = DEFAULT_SIZE[appId] ?? { width: 600, height: 430 };
    const id = `${appId}-${Date.now()}`;
    const newWin: WindowState = {
      id,
      appId,
      title: appId,
      x: Math.max(0, Math.round((window.innerWidth - size.width) / 2) + offset),
      y: Math.max(24, Math.round((window.innerHeight - TASKBAR_H - size.height) / 2) - 40 + offset),
      width: Math.min(size.width, window.innerWidth - 40),
      height: Math.min(size.height, window.innerHeight - 90),
      zIndex: ++zCounter,
      minimized: false,
    };
    set((s) => ({ windows: [...s.windows, { ...newWin, ...fitWindow(newWin) }] }));
  },

  switching: false,
  setSwitching: (v) => set({ switching: v }),
  goHome: () => set((s) => ({ switching: false, tucked: [], windows: s.windows.map((w) => (w.minimized ? w : { ...w, minimized: true })) })),

  closeWindow: (id) =>
    set((s) => ({
      windows: s.windows.filter((w) => w.id !== id),
      appArgs: s.windows.some((w) => w.id === id && w.appId === "mail") ? { ...s.appArgs, mail: undefined } : s.appArgs,
    })),

  focusWindow: (id) =>
    set((s) => ({
      switching: false,
      windows: s.windows.map((w) =>
        w.id === id ? { ...w, zIndex: ++zCounter, minimized: false } : w
      ),
    })),

  fitWindows: () =>
    set((s) => ({
      windows: s.windows.map((w) => ({ ...w, ...(w.restore ? workspace() : fitWindow(w)) })),
    })),

  moveWindow: (id, x, y) =>
    set((s) => ({
      windows: s.windows.map((w) => (w.id === id ? { ...w, ...fitWindow({ ...w, x, y }) } : w)),
    })),

  tucked: [],
  toggleDesktop: () => {
    const { windows, tucked } = get();
    const visible = windows.filter((w) => !w.minimized);
    if (visible.length > 0) {
      const ids = [...visible].sort((a, b) => a.zIndex - b.zIndex).map((w) => w.id);
      set({
        tucked: ids,
        windows: windows.map((w) => (w.minimized ? w : { ...w, minimized: true })),
      });
      return;
    }
    const back = tucked.filter((id) => windows.some((w) => w.id === id));
    const base = zCounter;
    zCounter += back.length;
    set({
      tucked: [],
      windows: windows.map((w) => {
        const k = back.indexOf(w.id);
        return k < 0 ? w : { ...w, minimized: false, zIndex: base + 1 + k };
      }),
    });
  },

  minimizeWindow: (id) =>
    set((s) => ({
      windows: s.windows.map((w) =>
        w.id === id ? { ...w, minimized: true } : w
      ),
    })),

  resizeWindow: (id, x, y, width, height) =>
    set((s) => ({
      windows: s.windows.map((w) =>
        w.id === id ? { ...w, ...fitWindow({ x, y, width, height }), restore: undefined } : w
      ),
    })),

  toggleMaximize: (id) =>
    set((s) => ({
      windows: s.windows.map((w) => {
        if (w.id !== id) return w;
        if (w.restore) {
          return { ...w, ...fitWindow(w.restore), restore: undefined };
        }
        return {
          ...w,
          restore: { x: w.x, y: w.y, width: w.width, height: w.height },
          ...workspace(),
        };
      }),
    })),
}));
