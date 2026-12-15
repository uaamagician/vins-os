import { useState } from "react";

const money = (n: number) => n.toLocaleString("zh-TW", { style: "currency", currency: "TWD", maximumFractionDigits: 0 });

export default function OrderLesson() {
  const [qty, setQty] = useState(2);
  const valid = qty > 0;
  const total = money(qty * 450);
  return (
    <section className="order-lesson hud p-4 sm:p-6 flex flex-col gap-4" aria-label="模擬訂單">
      <div className="flex justify-between gap-2 text-sm text-[#84ebdc] font-mono">
        <span>校園福利社</span><span>模擬訂單</span>
      </div>
      <div className="flex justify-between items-baseline gap-3">
        <h3 className="font-bold text-xl">班服預購</h3>
        <span>每件 NT$450</span>
      </div>
      <p className="leading-7">每筆至少買一件。試試看，如果網站收到 0 件或 −5 件的訂單，會怎麼回應？</p>
      <div role="group" aria-label="送出的數量" className="grid grid-cols-4 gap-2">
        {[2, 1, 0, -5].map(n => (
          <button key={n} className="lesson-choice" aria-pressed={qty === n} onClick={() => setQty(n)}>{n} 件</button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <p className="border-y border-dashed border-white/25 py-3 text-center text-sm text-[#c3d4d6]">
          瀏覽器送出 <code>quantity={qty}</code>
        </p>
        <div className="grid grid-cols-2 divide-x divide-white/15 py-4">
          <div className="pr-2">
            <p className="text-sm">直接算金額</p>
            <p className={`text-lg sm:text-2xl my-1 font-bold tabular-nums ${valid ? "" : "text-[#ff8093]"}`}>{total}</p>
            <p className="text-sm">訂單成立</p>
          </div>
          <div className="pl-3 sm:pl-6">
            <p className="text-sm">先檢查數量</p>
            <p className="text-lg sm:text-2xl my-1 font-bold tabular-nums text-[#84ebdc]">{valid ? total : "拒絕訂單"}</p>
            <p className="text-sm">{valid ? "訂單成立" : "請重新選擇"}</p>
          </div>
        </div>
        <p className="leading-7 border-t border-white/15 pt-3">
          {valid ? `450 × ${qty} = ${qty * 450}。數量是正整數，兩邊都能成立。試著換個數量，找出兩邊結果不同的情況。`
            : `${qty === 0 ? "0 件算出 0 元，卻留下了一筆沒有商品的訂單。" : "450 × (−5) 算出負金額，這張訂單不該成立。"}伺服器應先確認數量是正整數，再查單價、計算金額，最後才把訂單寫進資料庫。`}
        </p>
      </div>
    </section>
  );
}
