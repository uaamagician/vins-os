"use client";

import { useState } from "react";
import { INCIDENT_STEPS } from "@/lib/incident";
import { MAILS } from "@/lib/story";
import { useDesktopStore } from "@/lib/store";

type Step = (typeof INCIDENT_STEPS)[number];

export default function IncidentGuide({ step }: { step: Step }) {
  const game = useDesktopStore((s) => s.game);
  const openApp = useDesktopStore((s) => s.openApp);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const [showHint, setShowHint] = useState(false);
  const index = INCIDENT_STEPS.indexOf(step);
  const read = game.readMail.includes(step.mailId);
  const subject = MAILS.find((mail) => mail.id === step.mailId)?.subject;
  const previous = INCIDENT_STEPS[index - 1];

  return (
    <section className="h-full overflow-auto bg-[#f4f7fc] p-5 text-[#22334d]">
      <p className="text-xs text-[#536786]">午夜停用通知 · {index + 1} / {INCIDENT_STEPS.length}</p>
      <h2 className="mt-2 text-xl font-bold">{step.title}</h2>
      {previous && !read && <p className="mt-3 text-sm leading-6">{previous.result}</p>}
      <p className="my-4 text-sm leading-7">{read ? step.prompt : `到收件匣讀「${subject}」，再回來一起看線索。`}</p>
      {read && (
        <div className="grid gap-2">
          {(index === 1 ? [step.correct, step.incorrect] : [step.incorrect, step.correct]).map((answer) => (
            <button
              key={answer}
              className="rounded-lg border border-[#c9d8f5] bg-white px-3 py-2 text-left text-sm hover:bg-[#e9f0fc]"
              onClick={() => {
                if (answer === step.correct) {
                  patchGame({ flags: { ...game.flags, [step.flag]: true } });
                } else {
                  setShowHint(true);
                }
              }}
            >
              {answer}
            </button>
          ))}
        </div>
      )}
      {showHint && <p role="status" className="my-3 rounded-lg bg-[#fff2d7] p-3 text-sm">{step.hint}</p>}
      <button className="mt-4 rounded-lg bg-[#285da5] px-4 py-2 text-sm text-white" onClick={() => openApp("mail")}>
        {read ? "再讀一次信" : "開啟收件匣"}
      </button>
    </section>
  );
}
