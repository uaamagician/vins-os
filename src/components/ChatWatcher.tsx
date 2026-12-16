"use client";

import { useEffect, useRef } from "react";
import { useDesktopStore } from "@/lib/store";
import { CONTACTS, seenFlag, visibleChat } from "@/lib/chat";

// Pops a toast when a classmate sends a new message, unless the chat window is
// already open (then the message just appears there).
export default function ChatWatcher() {
  const game = useDesktopStore((s) => s.game);
  const chatOpen = useDesktopStore((s) => s.windows.some((w) => w.appId === "chat" && !w.minimized));
  const announced = useRef<Set<string> | null>(null);

  useEffect(() => {
    const fresh = visibleChat(game).filter((m) => !game.flags[seenFlag(m.id)]);
    if (announced.current === null) {
      // First run after loading: only announce the newest unread message once.
      announced.current = new Set(fresh.slice(0, -1).map((m) => m.id));
    }
    const todo = fresh.filter((m) => !announced.current!.has(m.id));
    if (todo.length === 0) return;
    for (const m of todo) announced.current.add(m.id);
    if (chatOpen) return;
    const m = todo[todo.length - 1];
    const who = CONTACTS.find((c) => c.id === m.contact)!.name;
    const line = m.text.split("\n")[0];
    setTimeout(
      () => useDesktopStore.getState().pushToast(`${who}:${line.length > 28 ? `${line.slice(0, 28)}…` : line}`, "info", "chat"),
      600
    );
  }, [game, chatOpen]);

  return null;
}
