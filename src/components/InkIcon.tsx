"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { AppId } from "@/lib/types";

// Frame count and original frame duration in milliseconds.
const timing = {
  mail: [11,120], chat: [8,130], assistant: [5,140], terminal: [2,270],
  browser: [11,120], trash: [12,70], folder: [7,110], notes: [6,150],
  store: [6,100], settings: [3,90],
  gigs: [7,140], knowledge: [7,140],
} as const;
export type InkId = keyof typeof timing;
export function isInkIcon(id: AppId): id is InkId {
  return Object.hasOwn(timing, id);
}

// A finger can't hover, so on a phone the tap plays the icon and the app waits
// for it. Long animations are sped up there to keep that wait short.
const PHONE_MAX = 700;
export function tapDelay(id: AppId) {
  if (!isInkIcon(id) || matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  return Math.min(PHONE_MAX, timing[id][0] * timing[id][1]);
}

export default function InkIcon({ id, className, style, badge = 0, opened = false }: {
  id: InkId; className?: string; style?: React.CSSProperties; badge?: number; opened?: boolean;
}) {
  const [count, delay] = timing[id];
  const base = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/ink/${id}`;
  const root = useRef<HTMLSpanElement>(null);
  const previous = useRef(badge);
  const play = useRef(() => {});

  useEffect(() => {
    const node = root.current!;
    const trigger = node.closest("button, a");
    const sheet = node.querySelector("span")!;
    const still = node.querySelector("img")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let animation: Animation | undefined;
    let disposed = false;
    const sprite = new window.Image();
    const url = base + "-frames.webp";
    if (trigger && !reduce.matches) sprite.src = url;
    const start = () => {
      if (disposed || reduce.matches || !sheet.animate || !sprite.naturalWidth || !node.getClientRects().length) return;
      animation?.cancel();
      // Frames include transparent space for the moving lid, letter and chat bubbles.
      sheet.style.backgroundImage = `url("${sprite.src}")`;
      still.style.opacity = "0";
      sheet.style.visibility = "visible";
      animation = sheet.animate(
        [{backgroundPositionX:"0%"}, {backgroundPositionX:`${100 * count / (count - 1)}%`}],
        {duration:node.closest(".phone") ? Math.min(PHONE_MAX, count * delay) : count * delay, easing:`steps(${count}, end)`},
      );
      animation.onfinish = () => {
        still.style.opacity = "";
        sheet.style.visibility = "hidden";
      };
    };
    const run = () => {
      if (reduce.matches) return;
      if (!sprite.src) sprite.src = url;
      if (sprite.complete) start();
      else sprite.onload = start;
    };
    play.current = run;
    const enter = (e: Event) => {
      if ((e as PointerEvent).pointerType !== "touch") run();
    };
    const focus = () => { if (trigger?.matches(":focus-visible")) run(); };
    trigger?.addEventListener("pointerenter", enter);
    trigger?.addEventListener("focus", focus);
    trigger?.addEventListener("click", run);
    return () => {
      disposed = true;
      sprite.onload = null;
      animation?.cancel();
      still.style.opacity = "";
      sheet.style.visibility = "hidden";
      trigger?.removeEventListener("pointerenter", enter);
      trigger?.removeEventListener("focus", focus);
      trigger?.removeEventListener("click", run);
    };
  }, [base, count, delay]);

  useEffect(() => {
    const increased = badge > previous.current;
    previous.current = badge;
    if (!increased || !root.current) return;
    // Defer unread notifications until the phone home page is back in view.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      play.current();
    });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [badge]);
  useEffect(() => { if (opened) play.current(); }, [opened, id]);

  return (
    <span ref={root} data-ink={id} aria-hidden className={`ink-icon relative inline-block shrink-0 pointer-events-none ${className ?? ""}`} style={style}>
      <Image src={base + ".webp"} alt="" width={144} height={144} className="w-full h-full" draggable={false} unoptimized />
      <span className="absolute inset-[-50%] invisible" style={{ backgroundSize: `${count * 100}% 100%`, backgroundRepeat: "no-repeat" }} />
    </span>
  );
}
