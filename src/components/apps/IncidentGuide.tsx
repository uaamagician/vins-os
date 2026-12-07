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
  const answers: string[] = [step.incorrect, step.alternate];
  answers.splice((index + 1) % 3, 0, step.correct);

  return (
    <section className="flex h-full flex-col overflow-auto bg-[#f4f7fc] text-[#22334d]">
      <div className="sticky top-0 z-10 border-b border-[#dbe6fb] bg-white px-4 py-3 sm:px-5">
        <p className="text-xs font-semibold text-[#536786]">午夜停用通知</p>
        <ol aria-label="調查進度" className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
          {INCIDENT_STEPS.map((item, position) => (
            <li key={item.flag} aria-current={item === step ? "step" : undefined} className={item === step ? "font-bold text-[#285da5]" : "text-[#536786]"}>
              {game.flags[item.flag] ? "✓" : `${position + 1}.`} {item.title}
            </li>
          ))}
        </ol>
      </div>
      <div className="p-4 sm:p-5">
        <h2 className="text-xl font-bold">{step.title}</h2>
        {previous && !read && (
          <details className="mt-3 rounded-lg bg-white p-3 text-sm" open>
            <summary className="cursor-pointer font-semibold">上一個決定的結果</summary>
            <p className="mt-2 leading-6">{previous.result}</p>
            <p className="mt-2 leading-6">{previous.explanation}</p>
          </details>
        )}
        <p className="mt-4 text-sm">到信箱讀「{subject}」。{step.inspect}</p>
        <button className="mt-3 rounded-lg bg-[#285da5] px-4 py-2 text-sm font-medium text-white" onClick={() => openApp("mail", step.mailId)}>
          {read ? "重看證據郵件" : "直接開啟證據郵件"}
        </button>
        {read && (
          <>
            <details className="my-3 rounded-lg border border-[#c9d8f5] bg-white p-3 text-sm">
              <summary className="cursor-pointer font-semibold">對照已讀線索</summary>
              <p className="mt-2 leading-6">{step.evidence}</p>
            </details>
            <h3 className="mb-2 text-sm font-semibold">{step.prompt}</h3>
            <div className="grid gap-2">
              {answers.map((answer) => (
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
          </>
        )}
        {showHint && <p role="status" className="my-3 rounded-lg bg-[#fff2d7] p-3 text-sm">{step.hint}</p>}
      </div>
    </section>
  );
}
