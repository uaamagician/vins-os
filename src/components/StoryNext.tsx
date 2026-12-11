"use client";

import { endingReached, nextStoryMail } from "@/lib/story";
import { useDesktopStore } from "@/lib/store";
import { CHAPTER_TITLES, activeQuest } from "@/lib/quest";
import { APP_META } from "@/lib/types";

export default function StoryNext() {
  const game = useDesktopStore((s) => s.game);
  const openApp = useDesktopStore((s) => s.openApp);
  const quest = activeQuest(game);
  const mail = quest ? undefined : nextStoryMail(game);
  const title = CHAPTER_TITLES[quest?.chapter ?? 1] ?? CHAPTER_TITLES[1];

  if (!quest && !mail && endingReached(game)) return null;

  return (
    <section className="rounded-lg border border-[#c9d8f5] bg-white px-3 py-2 text-sm text-[#1d2b4d]">
      <p className="text-xs font-semibold text-[#536786]">{title}</p>
      {quest ? (
        <button type="button" onClick={() => openApp(quest.step.app)} className="mt-1 text-left font-semibold text-[#285da5] underline underline-offset-2">
          {quest.step.title}:打開{APP_META[quest.step.app].label}
        </button>
      ) : mail ? (
        <button type="button" onClick={() => openApp("mail", mail.id)} className="mt-1 text-left font-semibold text-[#285da5] underline underline-offset-2">
          前往郵件「{mail.subject}」
        </button>
      ) : (
        <p className="mt-1 text-xs leading-5">
          {game.flags.lib_search
            ? "到 Wave 的課程平台看課堂講義與授權範圍。完成課程練習後，匿名部落格會再寄信。"
            : "先在終端機做一次校園圖書館館藏查詢，再去 Wave 的課程平台看講義。"}
        </p>
      )}
    </section>
  );
}
