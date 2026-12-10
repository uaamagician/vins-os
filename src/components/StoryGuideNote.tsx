"use client";

import { useDesktopStore } from "@/lib/store";
import { endingReached, nextStoryMail, storyChapter } from "@/lib/story";
import { firstQuestStep } from "@/lib/quest";

// 桌面上永遠看得到的「下一步」便利貼:不用開任何 app 就知道現在該做什麼。
const TITLES = ["期中前的練習", "北灣小舖的委託", "紀錄要交給誰", "期末與結案"];

// What the player should do next, shared by the desktop note and the taskbar.
export function useStoryHint() {
  const game = useDesktopStore((s) => s.game);
  const loaded = useDesktopStore((s) => s.loaded);
  const openApp = useDesktopStore((s) => s.openApp);
  if (!loaded) return null;

  const quest = firstQuestStep(game);
  const mail = quest ? undefined : nextStoryMail(game);
  if (!quest && !mail && endingReached(game)) return null;

  const title = TITLES[storyChapter(game) - 1] ?? TITLES[0];
  const hint = quest ? quest.note : mail ? `去信箱看「${mail.subject}」` : "看看 Wave 聊天和課程平台有沒有新東西。";
  const go = () => {
    if (quest) openApp(quest.app);
    else if (mail) openApp("mail", mail.id);
    else openApp("chat");
  };
  return { title, hint, go };
}

// The desktop copy sits on the desktop layer, under windows. While any window
// is on screen the same hint shows in the taskbar instead, where nothing can
// cover it.
export default function StoryGuideNote() {
  const h = useStoryHint();
  if (!h) return null;
  const { title, hint, go } = h;

  return (
    <button
      data-tour="story-note"
      onClick={go}
      className="absolute top-[6.5rem] right-4 z-[1] w-44 text-left -rotate-1 hover:rotate-0 transition-transform bg-[#d9f3ff] border border-[#9fd6ef] shadow-[0_6px_14px_rgba(10,60,80,0.2)] rounded-sm p-2.5 text-[11px] text-[#174a63] select-none"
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
