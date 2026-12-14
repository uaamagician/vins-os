"use client";

import { useStoryHint } from "./StoryGuideNote";

export default function StoryNext() {
  const next = useStoryHint();
  if (!next) return null;
  return (
    <button type="button" onClick={next.go} className="w-full text-left rounded-xl border border-[#bcd0ed] bg-white p-3 text-sm text-[#174da0] hover:bg-blue-50">
      <span className="block text-xs text-[#536786]">{next.title}　／　下一步</span>
      <span className="block mt-1 font-semibold break-words">{next.quest?.step.title ?? next.hint} →</span>
    </button>
  );
}
