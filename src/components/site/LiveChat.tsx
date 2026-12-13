"use client";

import { useEffect, useRef, useState } from "react";
import { onAuthStateChanged, signInAnonymously } from "firebase/auth";
import { collection, doc, limit, onSnapshot, orderBy, query, serverTimestamp, writeBatch, type Timestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

interface Message {
  id: string;
  name: string;
  text: string;
  uid: string;
  createdAt: Timestamp | null;
}

const NAME = "vins-os:chat-name";

export default function LiveChat({ fill = false }: { fill?: boolean } = {}) {
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [uid, setUid] = useState("");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const name = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { if (name.current) name.current.value = localStorage.getItem(NAME) ?? ""; } catch {}
    const stopAuth = onAuthStateChanged(auth, (user) => {
      if (user) setUid(user.uid);
      else signInAnonymously(auth).catch(() => setError("連不上聊天伺服器。"));
    });
    const stopMessages = onSnapshot(
      query(collection(db, "chat"), orderBy("createdAt", "desc"), limit(50)),
      (snap) => setMessages(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Message, "id">) })).reverse()),
      () => { setMessages([]); setError("讀不到訊息,請稍後重新整理。"); }
    );
    return () => { stopAuth(); stopMessages(); };
  }, []);

  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [messages]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!uid || busy || !body) return;
    const who = name.current?.value.trim() || `訪客 ${uid.slice(0, 4)}`;
    try { localStorage.setItem(NAME, name.current?.value.trim() ?? ""); } catch {}
    setBusy(true);
    setError("");
    const message = doc(collection(db, "chat"));
    const batch = writeBatch(db);
    batch.set(message, { name: who, text: body, uid, createdAt: serverTimestamp() });
    batch.set(doc(db, "chatThrottle", uid), { last: serverTimestamp(), msg: message.id });
    setText("");
    try {
      await batch.commit();
    } catch {
      setText(body);
      setError("沒有送出,兩則訊息之間請隔 3 秒。");
    }
    setBusy(false);
  }

  return (
    <div className={`flex flex-col ${fill ? "flex-1 min-h-0" : ""}`}>
      <label className="flex items-center gap-2 px-3 py-1.5 border-b border-[#1f5fd6]/15 text-sm text-[#27365c]">
        暱稱
        <input ref={name} maxLength={20} placeholder="訪客" className="flex-1 min-w-0 bg-transparent outline-none font-bold text-[#13203f]" />
      </label>
      <div ref={box} className={`${fill ? "flex-1 min-h-0" : "h-32"} overflow-y-auto p-3 flex flex-col gap-2`} aria-live="polite">
        {messages === null && <span className="text-[#27365c] vins-pulse">連線中…</span>}
        {messages?.length === 0 && !error && <span className="text-[#27365c]">還沒有人說話,打個招呼吧。</span>}
        {messages?.map((m) => (
          <div key={m.id} className={`max-w-[85%] flex flex-col ${m.uid === uid ? "self-end items-end" : "self-start items-start"}`}>
            {m.uid !== uid && <span className="text-xs text-[#4a5878] px-1">{m.name}</span>}
            <span className={`rounded-2xl px-3 py-1.5 break-words [overflow-wrap:anywhere] ${m.uid === uid ? "bg-[#1f5fd6] text-white" : "bg-white/90"}`}>{m.text}</span>
          </div>
        ))}
      </div>
      {error && <p className="px-3 text-sm text-[#b3261e]" role="alert">{error}</p>}
      <form onSubmit={send} className="flex gap-2 p-2 border-t border-[#1f5fd6]/15">
        <input aria-label="訊息" value={text} maxLength={200} onChange={(e) => setText(e.target.value)} placeholder="跟其他訪客說話(公開,勿填個資)" className="flex-1 min-w-0 rounded-full border border-[#9db8ea] bg-white/90 px-3 py-1" />
        <button disabled={!uid || busy || !text.trim()} className="go go-sm">送出</button>
      </form>
    </div>
  );
}
