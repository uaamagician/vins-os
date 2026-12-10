"use client";

import { endingReached, nextStoryMail, storyChapter } from "@/lib/story";
import { useDesktopStore } from "@/lib/store";
import { firstQuestStep } from "@/lib/quest";
import { APP_META } from "@/lib/types";

const TITLES = ["期中前的練習", "北灣小舖的委託", "紀錄要交給誰", "期末與結案"];

export default function StoryNext() {
  const game = useDesktopStore((s) => s.game);
  const openApp = useDesktopStore((s) => s.openApp);
  const quest = firstQuestStep(game);
  const mail = quest ? undefined : nextStoryMail(game);
  const title = TITLES[storyChapter(game) - 1];

  if (!quest && !mail && endingReached(game)) return null;

  return (
    <section className="rounded-lg border border-[#c9d8f5] bg-white px-3 py-2 text-sm text-[#1d2b4d]">
      <p className="text-xs font-semibold text-[#536786]">{title}</p>
      {quest ? (
        <button type="button" onClick={() => openApp(quest.app)} className="mt-1 text-left font-semibold text-[#285da5] underline underline-offset-2">
          {quest.title}:打開{APP_META[quest.app].label}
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
