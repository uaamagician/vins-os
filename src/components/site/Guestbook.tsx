"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signInAnonymously } from "firebase/auth";
import { collection, doc, limit, onSnapshot, orderBy, query, serverTimestamp, writeBatch, type Timestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { burst } from "./fx";

interface Note {
  id: string;
  name: string;
  text: string;
  createdAt: Timestamp | null;
}

const PAPER = ["#fff3a8", "#c8f7dc", "#cfe6ff", "#ffd3dd", "#e7d6ff"];
const pickBy = (id: string, n: number) => [...id].reduce((a, c) => a + c.charCodeAt(0), 0) % n;

export default function Guestbook() {
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [uid, setUid] = useState("");
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const stopAuth = onAuthStateChanged(auth, (user) => {
      if (user) setUid(user.uid);
      else signInAnonymously(auth).catch(() => setStatus("連不上伺服器,目前不能留言。"));
    });
    const stopNotes = onSnapshot(
      query(collection(db, "guestbook"), orderBy("createdAt", "desc"), limit(48)),
      (snap) => setNotes(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Note, "id">) }))),
      () => { setNotes([]); setStatus("讀不到留言,請稍後重新整理。"); }
    );
    return () => { stopAuth(); stopNotes(); };
  }, []);

  async function post(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const button = e.currentTarget.querySelector("button")!;
    if (!uid || busy || !text.trim()) return;
    setBusy(true);
    setStatus("送出中…");
    const note = doc(collection(db, "guestbook"));
    const batch = writeBatch(db);
    batch.set(note, { name: name.trim() || "匿名", text: text.trim(), uid, createdAt: serverTimestamp() });
    batch.set(doc(db, "guestbookThrottle", uid), { last: serverTimestamp(), msg: note.id });
    try {
      await batch.commit();
      setText("");
      setStatus("貼上去了。");
      burst(button);
    } catch {
      setStatus("沒有送出。兩則留言之間要隔 30 秒。");
    }
    setBusy(false);
  }

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={post} className="glass rounded-3xl p-5 sm:p-7 flex flex-col gap-3">
        <input aria-label="暱稱" placeholder="暱稱(可以不填)" maxLength={20} value={name} onChange={(e) => setName(e.target.value)} className="rounded-lg bg-[#0a0c2a] border border-[#3b4180] px-4 py-2 sm:max-w-xs" />
        <textarea aria-label="留言內容" placeholder="想說什麼?也可以試試打 <script> 看它會怎樣。" maxLength={200} rows={3} value={text} onChange={(e) => setText(e.target.value)} className="rounded-lg bg-[#0a0c2a] border border-[#3b4180] px-4 py-3" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[#b9c0ea]" aria-live="polite">{status || `${text.length} / 200。留言是公開的,請不要寫個資。`}</span>
          <button disabled={!uid || busy || !text.trim()} className="glow-btn rounded-lg px-6 py-2 font-bold disabled:opacity-40" style={{ "--hue": "#ffc857" } as React.CSSProperties}>貼上便條</button>
        </div>
      </form>

      {notes === null ? (
        <p className="text-[#b9c0ea] vins-pulse">讀取留言中…</p>
      ) : notes.length === 0 ? (
        <p className="text-[#b9c0ea]">還沒有便條,貼第一張吧。</p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((n) => (
            <li key={n.id} className="site-pop">
              <div className="relative h-full p-5 pt-7 text-[#1c2140] shadow-[0_18px_30px_-16px_#000] transition hover:rotate-0 hover:scale-105" style={{ background: PAPER[pickBy(n.id, PAPER.length)], rotate: `${pickBy(n.id, 7) - 3}deg` }}>
                <span aria-hidden className="absolute -top-2 left-1/2 w-4 h-4 rounded-full bg-[#ff6b8a] shadow-md" />
                <p className="whitespace-pre-wrap break-words leading-7">{n.text}</p>
                <p className="mt-4 flex justify-between gap-3 text-sm text-[#4a5070]">
                  <span className="font-bold truncate">{n.name}</span>
                  <span className="shrink-0">{n.createdAt?.toDate().toLocaleDateString("zh-TW") ?? "剛剛"}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="text-[#b9c0ea] leading-8 max-w-prose">
        小知識:你打的 HTML 標籤會原樣顯示成文字,因為這頁在輸出時做了跳脫,這就是防 XSS 的做法。30 秒限制則寫在資料庫的安全規則裡,不是只靠畫面擋。
      </p>
    </div>
  );
}
