"use client";

import { useDesktopStore } from "@/lib/store";
import { endingReached, nextStoryMail, storyChapter } from "@/lib/story";

// 桌面上永遠看得到的「下一步」便利貼:不用開任何 app 就知道現在該做什麼。
const TITLES = ["期中前的練習", "北灣小舖的委託", "紀錄要交給誰", "期末與結案"];

export default function StoryGuideNote() {
  const game = useDesktopStore((s) => s.game);
  const loaded = useDesktopStore((s) => s.loaded);
  const openApp = useDesktopStore((s) => s.openApp);

  if (!loaded) return null;

  const mail = nextStoryMail(game);
  const ending = endingReached(game);
  if (!mail && ending) return null;

  const title = TITLES[storyChapter(game) - 1] ?? TITLES[0];
  const hint = mail
    ? `去信箱看「${mail.subject}」`
    : game.flags.lib_search
    ? "去 Wave 瀏覽器的課程平台讀講義,之後會有新信。"
    : "先到終端機輸入 connect school.library,再 search 一本書的關鍵字。";

  return (
    <button
      data-tour="story-note"
      onClick={() => (mail ? openApp("mail", mail.id) : openApp("browser"))}
      className="absolute top-[10.5rem] right-4 z-[10] w-44 text-left -rotate-1 hover:rotate-0 transition-transform bg-[#d9f3ff] border border-[#9fd6ef] shadow-[0_6px_14px_rgba(10,60,80,0.2)] rounded-sm p-2.5 text-[11px] text-[#174a63] select-none"
      title="下一步"
    >
      <div className="flex items-center justify-between font-bold mb-1">
        <span>🧭 下一步</span>
        <span className="opacity-70">{title}</span>
      </div>
      <div className="leading-4">{hint}</div>
    </button>
  );
}
