import { DEFAULT_GAME_STATE, GameState } from "./types";

const AUTO_KEY = "vins-os:autosave";
const SLOT_KEY = (n: number) => `vins-os:slot-${n}`;
export const SLOT_COUNT = 3;

export interface SaveMeta {
  savedAt: number;
  game: GameState;
}

function read(key: string): SaveMeta | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SaveMeta;
    if (!parsed || typeof parsed !== "object" || !parsed.game) return null;
    return { savedAt: parsed.savedAt ?? 0, game: normalize(parsed.game) };
  } catch {
    return null;
  }
}

function write(key: string, game: GameState) {
  try {
    const meta: SaveMeta = { savedAt: new Date().getTime(), game };
    localStorage.setItem(key, JSON.stringify(meta));
    return true;
  } catch {
    return false;
  }
}

export function normalize(raw: Partial<GameState>): GameState {
  return { ...DEFAULT_GAME_STATE, ...raw, flags: { ...(raw.flags ?? {}) } };
}

const NEW_KEY = "vins-os:newgame";
const BACKUP_KEY = "vins-os:prevsave";

// 「開始新遊戲」不等於「丟掉舊進度」:先把目前的自動存檔搬進一個備份格,
// 之後在設定 → 存檔可以讀回來,新遊戲不會真的覆蓋掉它。
function backupAutosave() {
  try {
    const current = localStorage.getItem(AUTO_KEY);
    if (current) localStorage.setItem(BACKUP_KEY, current);
  } catch {}
}

export function readBackupSave(): SaveMeta | null {
  return read(BACKUP_KEY);
}

export function clearBackupSave() {
  try {
    localStorage.removeItem(BACKUP_KEY);
  } catch {}
}

export function requestNewGame() {
  backupAutosave();
  try {
    localStorage.removeItem(AUTO_KEY);
    localStorage.setItem(NEW_KEY, "1");
  } catch {}
}
export function newGameRequested(): boolean {
  try {
    return localStorage.getItem(NEW_KEY) === "1";
  } catch {
    return false;
  }
}
export function clearNewGameRequest() {
  try {
    localStorage.removeItem(NEW_KEY);
  } catch {}
}

// 舊帳號事件的紀錄留在存檔，但不當作原版劇情的進度。
const retiredStoryFlags = new Set(["noticeReviewed", "accountContained", "incidentReported"]);
const retiredStoryMail = new Set(["forwardedNotice", "unrecognizedLogin", "spreadConfirmed", "incidentClosed"]);

export function hasProgress(g: GameState): boolean {
  return (
    Object.keys(g.flags).some((flag) => !flag.startsWith("kn_") && !retiredStoryFlags.has(flag)) ||
    g.readMail.some((id) => !retiredStoryMail.has(id)) ||
    g.chapter > 1
  );
}

export function readAutosave() {
  return read(AUTO_KEY);
}
export function writeAutosave(game: GameState) {
  return write(AUTO_KEY, game);
}
export function readSlot(n: number) {
  return read(SLOT_KEY(n));
}
export function writeSlot(n: number, game: GameState) {
  return write(SLOT_KEY(n), game);
}
export function clearSlot(n: number) {
  try {
    localStorage.removeItem(SLOT_KEY(n));
  } catch {}
}

export function exportSave(game: GameState): string {
  return JSON.stringify({ app: "vins-os", version: 1, savedAt: new Date().getTime(), game }, null, 2);
}

export function parseImport(text: string): GameState | null {
  try {
    const data = JSON.parse(text);
    if (!data || data.app !== "vins-os" || typeof data.game !== "object" || data.game === null) return null;
    const g = data.game as Partial<GameState>;
    if (typeof g.risk !== "number" || typeof g.money !== "number" || typeof g.chapter !== "number") return null;
    return normalize(g);
  } catch {
    return null;
  }
}
