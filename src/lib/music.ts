import { create } from "zustand";
import { useDesktopStore } from "./store";
import { lofi, type LofiSpec } from "./lofi";

export type PlayList = "lofi" | "friend";
export type Repeat = "off" | "all" | "one";

interface TrackDetails {
  id: string;
  title: string;
  artist: string;
  album: string;
  len: number; // seconds
  list: PlayList;
  color: string; // fallback cover gradient
}

export type Track = TrackDetails & ({ spec: LofiSpec; audio?: never } | { audio: string; spec?: never });

// Cover art lives at public/covers/<track id>.jpg — drop a file in and it shows up.
export const coverSrc = (id: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/covers/${id}.jpg`;

export const TRACKS: Track[] = [
  {
    id: "t1", title: "Midnight Study", artist: "Lofi 小站", album: "夜讀", len: 40, list: "lofi",
    color: "from-[#ff9ccf] to-[#8e5ae0]",
    spec: { bpm: 72, chords: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]] },
  },
  {
    id: "t2", title: "Rainy Dorm", artist: "Lofi 小站", album: "夜讀", len: 44, list: "lofi",
    color: "from-[#8fd3ff] to-[#3b63c9]",
    spec: { bpm: 68, chords: [[50, 53, 57, 60], [46, 50, 53, 57], [55, 58, 62, 65], [45, 49, 52, 55]] },
  },
  {
    id: "t3", title: "Debug Me Gently", artist: "Lofi 小站", album: "夜讀", len: 36, list: "lofi",
    color: "from-[#9fe8b8] to-[#2a9e7a]",
    spec: { bpm: 78, chords: [[48, 52, 55, 59], [57, 60, 64, 67], [50, 53, 57, 60], [55, 59, 62, 65]] },
  },
  {
    id: "chen-zao",
    title: "趁早",
    artist: "Lofi 小站",
    album: "錄音選曲",
    len: 75.179,
    list: "lofi",
    color: "from-[#e2af85] to-[#845954]",
    // A new file name on every re-encode: browsers cache media by URL and can
    // splice cached bytes of an old encode into a new one, which goes silent mid-song.
    audio: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/audio/chen-zao-v2.mp3`,
  },
  {
    id: "stage-night",
    title: "舞台現場",
    artist: "Lofi 小站",
    album: "錄音選曲",
    len: 208.307,
    list: "lofi",
    color: "from-[#3b63c9] to-[#c2183a]",
    audio: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/audio/stage-night.mp3`,
  },
  {
    id: "t4", title: "小文的睡前清單", artist: "小文推薦", album: "朋友推薦", len: 48, list: "friend",
    color: "from-[#ffe08a] to-[#f0703a]",
    spec: { bpm: 64, chords: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]] },
  },
  {
    id: "t5", title: "一起走回宿舍", artist: "小文推薦", album: "朋友推薦", len: 42, list: "friend",
    color: "from-[#e3d4ff] to-[#7a55e0]",
    spec: { bpm: 74, chords: [[55, 59, 62, 66], [52, 55, 59, 62], [48, 52, 55, 59], [50, 54, 57, 60]] },
  },
];

interface MusicState {
  current: string | null;
  playing: boolean;
  pos: number; // seconds
  volume: number;
  shuffle: boolean;
  repeat: Repeat;
  list: PlayList;
  setList: (l: PlayList) => void;
  play: (id: string) => void;
  toggle: () => void;
  next: (auto?: boolean) => void;
  prev: () => void;
  seek: (sec: number) => void;
  setVolume: (v: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  tick: (dt: number) => void;
  finishTrack: () => void;
}

const friendOpen = () => useDesktopStore.getState().game.flags.friend_warm === true;
const queue = () => TRACKS.filter((t) => t.list === "lofi" || friendOpen());

export const useMusic = create<MusicState>((set, get) => ({
  current: null,
  playing: false,
  pos: 0,
  volume: 0.7,
  shuffle: false,
  repeat: "all",
  list: "lofi",
  setList: (list) => set({ list }),
  play: (id) => {
    if (get().current === id) {
      set({ playing: true });
      return;
    }
    set({ current: id, pos: 0, playing: true });
  },
  toggle: () => {
    const { current, playing } = get();
    if (!current) {
      const first = TRACKS.find((t) => t.list === get().list) ?? TRACKS[0];
      set({ current: first.id, pos: 0, playing: true });
      return;
    }
    set({ playing: !playing });
  },
  next: (auto = false) => {
    const { current, shuffle, repeat } = get();
    const q = queue();
    const idx = q.findIndex((t) => t.id === current);
    if (auto && repeat === "one" && idx >= 0) {
      set({ pos: 0 });
      return;
    }
    let target: Track | undefined;
    if (shuffle && q.length > 1) {
      const others = q.filter((t) => t.id !== current);
      target = others[Math.floor(Math.random() * others.length)];
    } else if (idx + 1 < q.length) {
      target = q[idx + 1];
    } else if (repeat === "all" || !auto) {
      target = q[0];
    }
    if (!target) {
      set({ playing: false, pos: 0 });
      return;
    }
    set({ current: target.id, pos: 0, playing: true });
  },
  prev: () => {
    const { current, pos } = get();
    const q = queue();
    const idx = q.findIndex((t) => t.id === current);
    if (pos > 3 || idx <= 0) {
      set({ pos: 0 });
      return;
    }
    set({ current: q[idx - 1].id, pos: 0, playing: true });
  },
  seek: (sec) => set({ pos: Math.max(0, sec) }),
  setVolume: (v) => set({ volume: v }),
  toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),
  cycleRepeat: () => set((s) => ({ repeat: s.repeat === "all" ? "one" : s.repeat === "one" ? "off" : "all" })),
  tick: (dt) => {
    const { current, pos } = get();
    const tr = TRACKS.find((t) => t.id === current);
    if (!tr) return;
    const np = pos + dt;
    if (np < tr.len) {
      set({ pos: np });
      return;
    }
    get().finishTrack();
  },
  finishTrack: () => {
    const tr = TRACKS.find((track) => track.id === get().current);
    if (!tr) return;
    // The first full listen lowers risk a little.
    const store = useDesktopStore.getState();
    const g = store.game;
    const key = `music_${tr.id}`;
    if (!g.flags[key]) {
      store.patchGame({ flags: { ...g.flags, [key]: true }, risk: Math.max(0, g.risk - 1) });
      store.pushToast(`聽完《${tr.title}》,心情放鬆了一點。(風險 -1)`, "good");
    }
    get().next(true);
  },
}));

export { lofi };
