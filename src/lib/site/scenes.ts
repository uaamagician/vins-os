export type ActorKind = "user" | "attacker" | "server" | "db";

export interface Step {
  from: number;
  to: number;
  msg: string;
  caption: string;
  screen: string;
  bad: boolean;
}

export interface Scene {
  id: string;
  title: string;
  actors: { label: string; kind: ActorKind }[];
  attack: Step[];
  fixed: Step[];
}

export const SCENES: Scene[] = [
  {
    id: "sqli",
    title: "SQL 注入",
    actors: [{"label": "攻擊者", "kind": "attacker"}, {"label": "網站", "kind": "server"}, {"label": "資料庫", "kind": "db"}],
    attack: [
      {"from": 0, "to": 1, "msg": "帳號填 ' OR 1=1 --", "caption": "有人在帳號欄打的不是名字,是一段查詢語法。", "screen": "", "bad": false},
      {"from": 1, "to": 2, "msg": "把字串接起來送出", "caption": "程式直接把輸入黏進查詢裡,引號提早結束了字串。", "screen": "SELECT * FROM users\nWHERE name = '' OR 1=1 --' AND pw = '…'", "bad": true},
      {"from": 2, "to": 1, "msg": "整張表", "caption": "1=1 永遠成立,-- 後面的密碼檢查變成註解。", "screen": "", "bad": true},
      {"from": 1, "to": 0, "msg": "登入成功:admin", "caption": "沒有密碼,也進得去。", "screen": "", "bad": true},
    ],
    fixed: [
      {"from": 0, "to": 1, "msg": "帳號填 ' OR 1=1 --", "caption": "同樣的輸入。", "screen": "", "bad": false},
      {"from": 1, "to": 2, "msg": "指令和值分開送", "caption": "查詢結構先固定,輸入只填進問號的位置。", "screen": "SELECT * FROM users\nWHERE name = ? AND pw_hash = ?\n參數:[\"' OR 1=1 --\", …]", "bad": false},
      {"from": 2, "to": 1, "msg": "0 筆", "caption": "沒有人叫這個名字。", "screen": "", "bad": false},
      {"from": 1, "to": 0, "msg": "帳號或密碼錯誤", "caption": "符號只是文字,改不了指令。", "screen": "", "bad": false},
    ],
  },
  {
    id: "idor",
    title: "越權讀取 IDOR",
    actors: [{"label": "攻擊者", "kind": "attacker"}, {"label": "網站", "kind": "server"}, {"label": "資料庫", "kind": "db"}],
    attack: [
      {"from": 0, "to": 1, "msg": "GET /order?id=1002", "caption": "先看自己的訂單,一切正常。", "screen": "", "bad": false},
      {"from": 0, "to": 1, "msg": "GET /order?id=1001", "caption": "只把網址的數字改掉。", "screen": "", "bad": true},
      {"from": 1, "to": 2, "msg": "查 1001", "caption": "伺服器只檢查「有沒有這張單」。", "screen": "SELECT * FROM orders WHERE id = 1001", "bad": true},
      {"from": 1, "to": 0, "msg": "別人的姓名和地址", "caption": "查詢很安全,但沒人問「這是不是你的」。", "screen": "", "bad": true},
    ],
    fixed: [
      {"from": 0, "to": 1, "msg": "GET /order?id=1001", "caption": "同樣改數字。", "screen": "", "bad": false},
      {"from": 1, "to": 2, "msg": "查 1001,而且是你的", "caption": "查詢條件多帶上登入者。", "screen": "SELECT * FROM orders\nWHERE id = 1001 AND owner = 目前登入者", "bad": false},
      {"from": 2, "to": 1, "msg": "0 筆", "caption": "這張單不屬於你。", "screen": "", "bad": false},
      {"from": 1, "to": 0, "msg": "404 找不到", "caption": "每一次讀取都在伺服器端檢查權限。", "screen": "", "bad": false},
    ],
  },
  {
    id: "xss",
    title: "儲存型 XSS",
    actors: [{"label": "攻擊者", "kind": "attacker"}, {"label": "網站", "kind": "server"}, {"label": "其他訪客", "kind": "user"}],
    attack: [
      {"from": 0, "to": 1, "msg": "留言:<script>…", "caption": "留言欄裡塞的是一段程式。", "screen": "", "bad": false},
      {"from": 1, "to": 1, "msg": "原封不動存進資料庫", "caption": "網站沒有處理,直接存起來。", "screen": "", "bad": true},
      {"from": 1, "to": 2, "msg": "頁面含那段程式", "caption": "之後每個打開留言的人都會收到。", "screen": "<div class=\"review\">\n  <script>偷走登入狀態()</script>\n</div>", "bad": true},
      {"from": 2, "to": 0, "msg": "訪客的登入資訊", "caption": "瀏覽器分不出這是留言還是網站的程式,照樣執行。", "screen": "", "bad": true},
    ],
    fixed: [
      {"from": 0, "to": 1, "msg": "留言:<script>…", "caption": "同樣的留言。", "screen": "", "bad": false},
      {"from": 1, "to": 1, "msg": "存起來", "caption": "存原文沒問題,關鍵在顯示的時候。", "screen": "", "bad": false},
      {"from": 1, "to": 2, "msg": "跳脫後的文字", "caption": "角括號變成顯示用的符號。", "screen": "<div class=\"review\">\n  &lt;script&gt;…&lt;/script&gt;\n</div>", "bad": false},
      {"from": 2, "to": 2, "msg": "只看到一串字", "caption": "什麼都不會執行。", "screen": "", "bad": false},
    ],
  },
  {
    id: "hash",
    title: "密碼外洩",
    actors: [{"label": "攻擊者", "kind": "attacker"}, {"label": "外洩的資料庫", "kind": "db"}, {"label": "你的帳號", "kind": "user"}],
    attack: [
      {"from": 0, "to": 1, "msg": "入侵,整表下載", "caption": "資料庫被整個拿走。", "screen": "", "bad": true},
      {"from": 1, "to": 0, "msg": "alice / sunflower", "caption": "密碼是明文,拿到就能用。", "screen": "user   password\nalice  sunflower\nbob    sunflower", "bad": true},
      {"from": 0, "to": 2, "msg": "直接登入", "caption": "如果你別的網站也用這組,一起淪陷。", "screen": "", "bad": true},
    ],
    fixed: [
      {"from": 0, "to": 1, "msg": "入侵,整表下載", "caption": "一樣被拿走。", "screen": "", "bad": true},
      {"from": 1, "to": 0, "msg": "只有鹽和雜湊", "caption": "每人的鹽不同,同樣的密碼長得完全不一樣。", "screen": "user   salt  hash\nalice  9f2c  a81e…\nbob    41d7  5c09…", "bad": false},
      {"from": 0, "to": 0, "msg": "只能一個一個猜", "caption": "慢速雜湊讓每一次猜測都很花時間。", "screen": "", "bad": false},
      {"from": 2, "to": 2, "msg": "有時間換密碼", "caption": "再加上每站不同密碼,傷害停在這裡。", "screen": "", "bad": false},
    ],
  },
  {
    id: "mfa",
    title: "撞庫與多因素",
    actors: [{"label": "攻擊者", "kind": "attacker"}, {"label": "網站", "kind": "server"}, {"label": "你的手機", "kind": "user"}],
    attack: [
      {"from": 0, "to": 1, "msg": "外洩清單一組組試", "caption": "別站外洩的帳密,被拿來試這裡。", "screen": "", "bad": true},
      {"from": 1, "to": 0, "msg": "密碼正確,放行", "caption": "網站分不出打字的人是不是你。", "screen": "", "bad": true},
    ],
    fixed: [
      {"from": 0, "to": 1, "msg": "外洩清單一組組試", "caption": "一樣的攻擊,密碼也真的對。", "screen": "", "bad": true},
      {"from": 1, "to": 2, "msg": "登入驗證要求", "caption": "網站還要第二樣東西:你手上的裝置。", "screen": "", "bad": false},
      {"from": 2, "to": 1, "msg": "拒絕", "caption": "你沒有在登入,所以按拒絕,然後改密碼。", "screen": "", "bad": false},
      {"from": 1, "to": 0, "msg": "登入失敗", "caption": "只有密碼不夠。", "screen": "", "bad": false},
    ],
  },
  {
    id: "https",
    title: "HTTPS 加密",
    actors: [{"label": "你", "kind": "user"}, {"label": "偷聽者", "kind": "attacker"}, {"label": "網站", "kind": "server"}],
    attack: [
      {"from": 0, "to": 1, "msg": "password=sunflower", "caption": "在公用網路上送出,中間有人看著。", "screen": "HTTP(沒有加密)", "bad": false},
      {"from": 1, "to": 2, "msg": "照抄一份再轉送", "caption": "內容看得一清二楚,也可以改。", "screen": "", "bad": true},
    ],
    fixed: [
      {"from": 0, "to": 1, "msg": "x9#Qf…7aL", "caption": "送出前先加密。", "screen": "HTTPS", "bad": false},
      {"from": 1, "to": 2, "msg": "看不懂,只能轉送", "caption": "偷聽者知道你連哪個網域,但讀不到內容。", "screen": "", "bad": false},
      {"from": 2, "to": 0, "msg": "加密的回應", "caption": "回程也一樣。HTTPS 不保證網站本身是好人。", "screen": "", "bad": false},
    ],
  },
  {
    id: "http",
    title: "一次請求",
    actors: [{"label": "瀏覽器", "kind": "user"}, {"label": "網站", "kind": "server"}, {"label": "資料庫", "kind": "db"}],
    attack: [
      {"from": 0, "to": 1, "msg": "POST /buy quantity=-5", "caption": "使用者繞過畫面,自己送出一個負的數量。", "screen": "", "bad": true},
      {"from": 1, "to": 2, "msg": "金額 = 價格 × -5", "caption": "伺服器沒有檢查就拿去算。", "screen": "", "bad": true},
      {"from": 2, "to": 0, "msg": "訂單成立,金額是負的", "caption": "一個沒檢查的欄位就能出錯。", "screen": "", "bad": true},
    ],
    fixed: [
      {"from": 0, "to": 1, "msg": "POST /buy quantity=1", "caption": "瀏覽器組出請求送到伺服器。", "screen": "POST /buy HTTP/1.1\nquantity=1", "bad": false},
      {"from": 1, "to": 2, "msg": "查價格", "caption": "重要的值由伺服器自己查。", "screen": "", "bad": false},
      {"from": 2, "to": 1, "msg": "NT$450", "caption": "資料庫回傳資料。", "screen": "", "bad": false},
      {"from": 1, "to": 0, "msg": "200 OK", "caption": "伺服器包成回應送回瀏覽器。", "screen": "", "bad": false},
    ],
  },
  {
    id: "csrf",
    title: "CSRF",
    actors: [{"label": "惡意網頁", "kind": "attacker"}, {"label": "你的瀏覽器", "kind": "user"}, {"label": "銀行網站", "kind": "server"}],
    attack: [
      {"from": 0, "to": 1, "msg": "偷偷放一個自動送出的表單", "caption": "你只是打開了一個網頁。", "screen": "", "bad": true},
      {"from": 1, "to": 2, "msg": "POST /transfer + Cookie", "caption": "瀏覽器自動帶上你的登入 Cookie。", "screen": "", "bad": true},
      {"from": 2, "to": 2, "msg": "轉帳完成", "caption": "網站以為是你本人按的。", "screen": "", "bad": true},
    ],
    fixed: [
      {"from": 0, "to": 1, "msg": "同樣的自動表單", "caption": "一樣的手法。", "screen": "", "bad": false},
      {"from": 1, "to": 2, "msg": "POST /transfer", "caption": "SameSite 讓跨站請求不帶 Cookie,攻擊者也拿不到權杖。", "screen": "", "bad": false},
      {"from": 2, "to": 1, "msg": "403 拒絕", "caption": "沒有權杖,不執行。", "screen": "", "bad": false},
    ],
  },
];
