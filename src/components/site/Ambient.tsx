"use client";

import { useEffect, useRef } from "react";

// 跟著游標緩慢移動的暖光,永遠墊在內容後面。
export default function Ambient() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const move = (e: PointerEvent) => {
      ref.current?.style.setProperty("--x", `${e.clientX}px`);
      ref.current?.style.setProperty("--y", `${e.clientY}px`);
    };
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, []);
  return <div ref={ref} aria-hidden className="ambient" />;
}
