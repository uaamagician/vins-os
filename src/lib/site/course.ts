export interface Chapter {
  id: string;
  title: string;
  lead: string;
  goals: string[];
  sections: { h: string; p: string[] }[];
  scene?: string;
  bad?: string;
  good?: string;
  checks: string[];
  myths: [string, string][];
  question: { q: string; options: string[]; answer: number; explain: string };
}

export const CHAPTERS: Chapter[] = [
  {
    id: "http",
    title: "網站怎麼運作",
    lead: "所有的網站漏洞都發生在「請求」進來之後。先看懂一次請求走過哪些地方。",
    goals: ["說出請求和回應各包含什麼", "分辨常見的狀態碼", "理解為什麼檢查要做在伺服器"],
    sections: [
      { h: "一次請求的旅程", p: ["你在瀏覽器按下搜尋,瀏覽器組出一個 HTTP 請求送到伺服器。伺服器讀懂它,需要資料時去問資料庫,再把結果包成回應送回來。", "請求包含方法(GET 讀取、POST 送出資料)、路徑、標頭,有時還有內容。回應包含狀態碼、標頭和內容。"] },
      { h: "狀態碼", p: ["2 開頭代表成功,3 開頭是轉往別處,4 開頭是請求有問題(401 尚未登入、403 不允許、404 找不到),5 開頭是伺服器自己出錯。"] },
      { h: "伺服器不能相信瀏覽器", p: ["瀏覽器在使用者手上。畫面上的欄位限制、隱藏按鈕、前端檢查都可以被繞過,任何人都能自己組一個請求送出。這是後面每一章的共同前提。"] },
    ],
    scene: "http",
    bad: "// 只在前端檢查\nif (quantity > 0) form.submit();\n\n// 伺服器照單全收\nconst total = price * body.quantity;",
    good: "// 伺服器自己再檢查一次\nconst qty = Number(body.quantity);\nif (!Number.isInteger(qty) || qty < 1) {\n  return reply(400);\n}\nconst total = priceFromDb * qty;",
    checks: ["每個輸入在伺服器端都有型別和範圍檢查", "價格、角色這類重要值由伺服器查,不由前端傳入", "錯誤回應不包含內部細節"],
    myths: [["前端擋掉就安全了", "前端檢查只是方便使用者,攻擊者不必用你的前端。"], ["網址看不到參數就安全", "POST 的內容一樣能查看和修改。"]],
    question: { q: "商品價格放在表單的隱藏欄位送回伺服器,問題是什麼?", options: ["使用者可以改成任何數字", "隱藏欄位無法送出", "會讓頁面載入變慢"], answer: 0, explain: "隱藏只是畫面上看不到,送出的內容完全由使用者控制。" },
  },
  {
    id: "sqli",
    title: "SQL 注入",
    lead: "當使用者打的字被當成指令的一部分,查詢做的事就不再由你決定。",
    goals: ["看懂字串拼接為什麼危險", "寫出參數化查詢", "知道參數化管不到哪些地方"],
    sections: [
      { h: "問題出在哪", p: ["程式把輸入直接接進 SQL 字串,資料庫收到的只是一整句話,分不出哪些字是設計者寫的、哪些是使用者給的。", "一個單引號就能提早結束字串,後面的內容便成了語法。-- 是註解,可以讓原本的密碼檢查整段失效。"] },
      { h: "能造成什麼", p: ["繞過登入、用 UNION 讀到其他資料表、修改或刪除資料。即使畫面不顯示資料,也能靠一連串是非問題把內容問出來,稱為盲注。"] },
      { h: "怎麼修", p: ["使用參數化查詢:先把查詢結構送給資料庫,值另外傳,值永遠只會是資料。", "表名、欄位名、排序方向不能當參數,只能用白名單限定。另外替資料庫帳號套用最小權限,限制萬一出事的損害。"] },
    ],
    scene: "sqli",
    bad: "const sql = \"SELECT * FROM users\" +\n  \" WHERE name = '\" + name + \"'\";\ndb.query(sql);",
    good: "db.query(\n  \"SELECT * FROM users WHERE name = ?\",\n  [name]\n);",
    checks: ["搜尋程式碼裡用 + 或樣板字串組 SQL 的地方", "排序、欄位名稱使用白名單", "錯誤訊息不顯示 SQL", "資料庫帳號沒有多餘權限"],
    myths: [["把單引號濾掉就好", "數字欄位不需要引號,各種編碼也可能繞過。"], ["用了 ORM 就不會有注入", "ORM 裡手寫的原始查詢一樣要參數化。"]],
    question: { q: "排序欄位由使用者選擇,最安全的做法是?", options: ["把欄位名當參數傳", "只接受白名單內的欄位名", "先轉成小寫再接上"], answer: 1, explain: "識別字無法參數化,只能限制在你認可的值。" },
  },
  {
    id: "password",
    title: "密碼的保存",
    lead: "要假設資料庫有一天會外洩,再決定密碼該用什麼形式放在裡面。",
    goals: ["分辨編碼、加密、雜湊", "理解鹽和慢速雜湊的作用", "知道現行的密碼政策建議"],
    sections: [
      { h: "三種不同的東西", p: ["編碼(如 Base64)只是換個寫法,任何人都能還原。加密需要金鑰,有金鑰就能解回來。雜湊是單向的,網站只需要比對結果,不需要知道原密碼。"] },
      { h: "鹽與慢", p: ["每個帳號配一個隨機的鹽,相同密碼就得到不同結果,事先算好的對照表失效。", "SHA-256 這類雜湊算得太快,猜測成本很低。保存密碼要用 Argon2id、scrypt 或 bcrypt 這類刻意算得慢的方法。"] },
      { h: "政策", p: ["長度比複雜規則重要。應比對已外洩密碼清單,不必強迫定期更換,外洩或可疑時才要求重設。"] },
    ],
    scene: "hash",
    bad: "users.insert({\n  name,\n  password        // 明文\n});",
    good: "import argon2 from \"argon2\";\n\nusers.insert({\n  name,\n  passwordHash: await argon2.hash(password)\n});",
    checks: ["資料庫和日誌裡找不到明文密碼", "忘記密碼是重設,不是寄回原密碼", "登入失敗訊息不透露帳號是否存在"],
    myths: [["Base64 存起來別人看不懂", "一行指令就能還原。"], ["密碼每月換比較安全", "常換會讓人選有規律的密碼。"]],
    question: { q: "網站寄信把你的原密碼告訴你,代表什麼?", options: ["服務很周到", "它保存了可還原的密碼", "它使用了加鹽雜湊"], answer: 1, explain: "正確雜湊過的密碼,網站自己也還原不出來。" },
  },
  {
    id: "auth",
    title: "登入的第二道門",
    lead: "密碼一定會有外洩的時候。多一個因素,決定了攻擊到此為止還是繼續。",
    goals: ["說明撞庫怎麼發生", "比較不同多因素方式", "設計登入的保護措施"],
    sections: [
      { h: "撞庫", p: ["攻擊者拿別處外洩的帳密,用程式到各網站逐一嘗試。只要你重複使用密碼,一個小網站出事就可能波及信箱和銀行。"] },
      { h: "多因素驗證", p: ["知道的(密碼)、擁有的(手機、金鑰)、本身的特徵(指紋),至少取兩類。", "通行密鑰和實體安全金鑰會綁定網域,假網站騙不走;驗證器 App 次之;簡訊可能被攔截或轉走,但仍比沒有好。"] },
      { h: "網站端", p: ["限制嘗試次數、偵測異常地點、讓使用者查看並登出其他裝置。工作階段 Cookie 要設 HttpOnly、Secure、SameSite。"] },
    ],
    scene: "mfa",
    checks: ["登入有次數限制", "提供多因素選項和備用碼", "改密碼後舊的工作階段失效"],
    myths: [["我的帳號沒什麼值得偷", "信箱可以用來重設你其他所有帳號。"], ["收到驗證通知按同意就沒事", "那代表有人已經知道你的密碼,要拒絕並改密碼。"]],
    question: { q: "哪一種方式最能抵擋釣魚網站?", options: ["簡訊驗證碼", "安全提示問題", "通行密鑰或實體金鑰"], answer: 2, explain: "金鑰綁定網域,假網域拿不到可用的回應。" },
  },
  {
    id: "access",
    title: "存取控制",
    lead: "認得你是誰,和你能看什麼,是兩件不同的事。",
    goals: ["分辨身分驗證與授權", "辨認 IDOR", "建立預設拒絕的習慣"],
    sections: [
      { h: "驗證不等於授權", p: ["身分驗證回答「你是誰」,授權回答「你可不可以做這件事」。很多系統只做了前者。"] },
      { h: "IDOR", p: ["網址或參數裡直接用訂單編號、使用者編號,而伺服器沒檢查擁有者,改個數字就看到別人的資料。查詢本身可能完全參數化,漏洞在少了一個條件。"] },
      { h: "怎麼修", p: ["每一個請求都在伺服器端檢查權限,查詢直接帶上目前使用者。沒有明確允許的一律拒絕。後台不能只靠把選單藏起來。"] },
    ],
    scene: "idor",
    bad: "const order = db.get(\n  \"SELECT * FROM orders WHERE id = ?\",\n  [req.query.id]\n);",
    good: "const order = db.get(\n  \"SELECT * FROM orders\" +\n  \" WHERE id = ? AND owner_id = ?\",\n  [req.query.id, session.userId]\n);\nif (!order) return reply(404);",
    checks: ["用第二個測試帳號嘗試存取第一個帳號的資料", "列出所有 API,逐一確認有權限檢查", "回應只包含需要的欄位"],
    myths: [["把編號改成亂數就解決了", "只是比較難猜,網址一旦外流仍然看得到。"], ["按鈕藏起來別人就用不到", "請求可以直接送出。"]],
    question: { q: "修 IDOR 的正確位置是?", options: ["前端路由", "伺服器讀取資料時", "瀏覽器的快取設定"], answer: 1, explain: "只有伺服器端的檢查無法被使用者繞過。" },
  },
  {
    id: "xss",
    title: "跨站腳本 XSS",
    lead: "別人打的字,出現在你的畫面上時變成了程式。",
    goals: ["分辨儲存型、反射型、DOM 型", "知道輸出跳脫是什麼", "認識 CSP 與 HttpOnly"],
    sections: [
      { h: "為什麼會執行", p: ["瀏覽器只看到一份 HTML,分不出哪段是網站寫的、哪段是留言。內容沒處理就放進頁面,其中的標籤和事件屬性就會被當真。"] },
      { h: "三種類型", p: ["儲存型:惡意內容存在伺服器,每個看到的人都中。反射型:藏在連結裡,伺服器原樣回傳。DOM 型:前端程式自己把不可信的字串寫進頁面。"] },
      { h: "怎麼修", p: ["依放置位置做輸出跳脫。用框架預設的文字插值,避免 innerHTML。必須允許格式時,用成熟的清理函式庫。CSP 和 HttpOnly Cookie 是額外防線。"] },
    ],
    scene: "xss",
    bad: "box.innerHTML = review.text;",
    good: "box.textContent = review.text;\n\n// React 預設就會跳脫\n<p>{review.text}</p>",
    checks: ["搜尋 innerHTML、dangerouslySetInnerHTML", "使用者提供的網址只允許 http 和 https", "設定 Content-Security-Policy"],
    myths: [["擋掉 script 字串就好", "圖片的錯誤事件等很多地方都能執行程式。"], ["只有我自己看得到就沒關係", "管理員後台常常就是被看到的地方。"]],
    question: { q: "顯示使用者留言,哪個寫法安全?", options: ["element.innerHTML = text", "element.textContent = text", "eval(text)"], answer: 1, explain: "textContent 只當純文字處理。" },
  },
  {
    id: "csrf",
    title: "跨站請求偽造 CSRF",
    lead: "攻擊者不需要你的密碼,只需要讓你的瀏覽器替他按一下。",
    goals: ["理解 Cookie 自動帶出的後果", "使用 SameSite 與 CSRF 權杖"],
    sections: [
      { h: "發生方式", p: ["你登入了某網站,Cookie 還有效。這時打開一個惡意頁面,它讓你的瀏覽器向該網站送出請求,Cookie 會跟著帶上,網站以為是你本人操作。"] },
      { h: "怎麼修", p: ["Cookie 設 SameSite=Lax 或 Strict;表單加上伺服器發的隨機權杖;會改變資料的動作不要用 GET;高風險操作要求再次驗證。"] },
    ],
    scene: "csrf",
    bad: "// 只認 Cookie\nif (session) {\n  transfer(body.to, body.amount);\n}",
    good: "if (session && body.token === session.csrfToken) {\n  transfer(body.to, body.amount);\n}\n// Set-Cookie: sid=…; SameSite=Lax; Secure; HttpOnly",
    checks: ["改資料的請求都需要權杖或同等保護", "GET 不會改變任何資料", "Cookie 有設 SameSite"],
    myths: [["用了 HTTPS 就不會", "請求是你自己的瀏覽器送的,加密不影響。"]],
    question: { q: "CSRF 利用的是什麼?", options: ["瀏覽器會自動附上 Cookie", "密碼太短", "資料庫沒有參數化"], answer: 0, explain: "網站只看 Cookie,分不出請求是不是你有意送出的。" },
  },
  {
    id: "https",
    title: "傳輸加密",
    lead: "資料在路上會經過很多不屬於你的設備。",
    goals: ["知道 HTTPS 保護與不保護什麼", "看懂網域"],
    sections: [
      { h: "HTTPS 做了三件事", p: ["加密內容、確認沒被竄改、用憑證證明你連到的是該網域。"] },
      { h: "它不做的事", p: ["它不代表網站沒有漏洞,也不代表經營者可信。釣魚網站一樣能有憑證,所以要看網域本身,從右邊往左讀。"] },
    ],
    scene: "https",
    checks: ["全站 HTTPS 並啟用 HSTS", "Cookie 設 Secure", "敏感資料不放在網址"],
    myths: [["有鎖頭就是正牌網站", "鎖頭只代表到那個網域的連線有加密。"]],
    question: { q: "login.bank.test.verify-id.test 的主網域是?", options: ["bank.test", "verify-id.test", "login.bank"], answer: 1, explain: "由右往左看,真正的網域是 verify-id.test。" },
  },
  {
    id: "incident",
    title: "出事之後",
    lead: "處理順序錯了,會讓損失擴大,也會讓原因永遠查不出來。",
    goals: ["說出事件應變的順序", "知道要保留哪些紀錄"],
    sections: [
      { h: "順序", p: ["先確認與隔離,停止擴散;保存日誌和受影響的檔案;找出入口並清除;復原並加強監控;最後檢討,寫下原因和改進項目。"] },
      { h: "紀錄", p: ["時間、看到什麼、做了什麼、誰做的。不要急著重灌或清日誌。"] },
      { h: "備份", p: ["三份資料、兩種媒體、一份離線或異地,並定期實際還原測試。"] },
    ],
    checks: ["知道出事時要通知誰", "日誌有保存期限且一般帳號改不了", "最近一次還原測試成功"],
    myths: [["改完密碼就結束了", "要登出所有裝置,檢查轉寄規則和備援信箱。"]],
    question: { q: "懷疑主機被入侵,第一步較恰當的是?", options: ["隔離並保留紀錄", "清掉日誌", "立刻對外宣稱沒事"], answer: 0, explain: "先止血,同時保住之後調查需要的證據。" },
  },
  {
    id: "law",
    title: "授權、法律與通報",
    lead: "技術相同,有沒有授權決定了它是工作還是犯罪。",
    goals: ["知道授權要寫什麼", "做到負責任揭露"],
    sections: [
      { h: "授權", p: ["書面寫明對象、範圍、時間、允許的方法、聯絡人,以及看到資料怎麼處理。朋友、員工或匿名委託人不一定有權同意。"] },
      { h: "台灣的相關規定", p: ["刑法第 358 到 360 條處罰無故入侵電腦、無故取得刪改電磁紀錄與干擾系統。《個人資料保護法》規範個資的蒐集與利用。"] },
      { h: "發現漏洞時", p: ["停止測試,只保留證明問題所需的最少資訊,私下通知擁有者或通報平台,給對方修補時間,不公開可利用的細節。"] },
    ],
    checks: ["動手前拿得出授權文件", "測試範圍外的東西沒有碰", "通報內容不含他人個資"],
    myths: [["只看不改就沒事", "未經授權的存取本身就可能違法。"], ["網站公開就代表可以測", "公開可連不等於同意你測試。"]],
    question: { q: "匿名者付錢要你測一家店的網站,最該先做什麼?", options: ["先收訂金", "向店家確認授權", "先測一點看看"], answer: 1, explain: "只有擁有者能授權。" },
  },
];
