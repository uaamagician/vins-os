import type { GameState } from "./types";
import { createDb } from "./sandboxDb";

// Every case is real work: read the files, dig with the terminal or write the
// code, then hand in something that gets checked by running it.

export type GigCategory = "審查" | "應變" | "代辦" | "徵才";

export interface GigField {
  name: string;
  label: string;
  placeholder?: string;
  rows?: number; // more than one line
  starter?: string;
}

export interface CheckResult {
  name: string;
  ok: boolean;
  detail?: string;
}

export interface Gig {
  id: string;
  title: string;
  client: string;
  category: GigCategory;
  reward: number;
  risk: number; // applied when the case is closed
  desc: string;
  files?: Record<string, string>; // also readable from the terminal
  fields: GigField[];
  hint: string; // offered after two failed checks
  stuck?: string; // a near-answer, only after five
  check: (values: Record<string, string>) => Promise<CheckResult[]> | CheckResult[];
  doneText: string;
  flag?: string;
  refuse?: { label: string; text: string; risk: number; flag?: string };
  when?: (g: GameState) => boolean;
  lock?: string;
}

export const gigDoneFlag = (id: string) => `gig_${id}`;

const value = (v: Record<string, string>, k: string) => (v[k] ?? "").trim();
const is = (name: string, ok: boolean, detail?: string): CheckResult => ({ name, ok, detail: ok ? undefined : detail });

// ---------- code review: fix a login function, then run it against a real database

const LOGIN_STARTER = `// db.query(sql, params) 會回傳符合條件的列(陣列)
function login(db, name, password) {
  const sql = "SELECT * FROM members WHERE name = '" + name +
    "' AND password = '" + password + "'";
  const rows = db.query(sql);
  if (rows.length === 0) return "找不到會員:" + name;
  return "ok";
}`;

async function checkLogin(v: Record<string, string>): Promise<CheckResult[]> {
  const db = await createDb(`
    CREATE TABLE members (name TEXT, password TEXT);
    INSERT INTO members VALUES ('grandma', 'tea-and-thread'), ('O''Brien', 'green-door-42');
  `);
  let login: (db: unknown, name: string, password: string) => unknown;
  try {
    // The player's own code, run in the player's own browser.
    login = new Function(`"use strict";\n${v.code ?? ""}\nreturn login;`)();
  } catch (err) {
    return [is("程式可以執行", false, String(err))];
  }
  const api = {
    query(sql: string, params?: (string | number)[]) {
      const stmt = db.prepare(sql);
      try {
        if (params) stmt.bind(params);
        const rows = [];
        while (stmt.step()) rows.push(stmt.getAsObject());
        return rows;
      } finally {
        stmt.free();
      }
    },
  };
  const call = (name: string, password: string) => {
    try {
      return String(login(api, name, password)).replace(/[「」『』]/g, "");
    } catch (err) {
      return `例外:${err instanceof Error ? err.message : err}`;
    }
  };
  const fail = "帳號或密碼錯誤";
  const good = call("grandma", "tea-and-thread");
  const wrong = call("grandma", "nope");
  const nobody = call("nobody", "nope");
  const inject = call("' OR 1=1 --", "x");
  const quote = call("O'Brien", "green-door-42");
  return [
    is("正確的帳密可以登入(回傳 ok)", good === "ok", `得到:${good}`),
    is(`密碼錯誤時回傳:${fail}`, wrong === fail, `得到:${wrong}`),
    is("帳號不存在時,訊息和密碼錯誤一模一樣", nobody === fail, `得到:${nobody}`),
    is("注入字串 ' OR 1=1 -- 進不去", inject === fail, `得到:${inject}`),
    is("名字有單引號的 O'Brien 能正常登入", quote === "ok", `得到:${quote}`),
  ];
}

// ---------- incident response: two logs generated once, always the same

const clock = (sec: number) => [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60].map((n) => String(n).padStart(2, "0")).join(":");

const ATTACKER = "203.0.113.77";

function authLog(): string {
  const rows: [number, string][] = [];
  const add = (t: number, result: string, user: string, ip: string) => rows.push([t, `${clock(t)} ${result} user=${user} ip=${ip}`]);
  const staff = ["amy", "ben", "chair", "treasurer"];
  for (let i = 0; i < 28; i++) add(32000 + i * 1377, "OK", staff[(i * 3) % 4], `10.20.${3 + (i % 3)}.${11 + ((i * 3) % 4)}`);
  // decoy: someone who simply forgot the password
  for (let i = 0; i < 4; i++) add(81000 + i * 19, "FAIL", "ben", "10.20.3.15");
  add(81100, "OK", "ben", "10.20.3.15");
  const guesses = ["admin", "root", "test", "admin", "chair", "chair", "admin"];
  guesses.forEach((u, i) => add(11000 + i * 2, "FAIL", u, ATTACKER));
  for (let i = 0; i < 16; i++) add(11820 + i * 2, "FAIL", "treasurer", ATTACKER);
  add(11862, "OK", "treasurer", ATTACKER); // 03:17:42
  add(11900, "DOWNLOAD members.csv", "treasurer", ATTACKER);
  return rows.sort((a, b) => a[0] - b[0]).map((r) => r[1]).join("\n");
}

const AUTH_LOG = authLog();
const ATTACK_FAILS = AUTH_LOG.split("\n").filter((l) => l.includes(ATTACKER) && l.includes(" FAIL ")).length;

const BAD_IPS = [ATTACKER, "198.51.100.14", "198.51.100.37", "198.51.100.92", "198.51.100.201"];
const GOOD_IPS = ["198.51.101.23", "198.51.101.57", "203.0.113.200", "10.20.3.15"];

function trafficLog(): string {
  const out: string[] = [];
  const probes = ["/admin 404", "/.env 404", "/login 401", "/backup.zip 404", "/wp-login.php 404"];
  const pages = ["/events 200", "/ 200", "/photos 200", "/join 200"];
  for (let i = 0; i < 60; i++) {
    const bad = i % 3 !== 0;
    const ip = bad ? BAD_IPS[i % BAD_IPS.length] : GOOD_IPS[(i / 3) % GOOD_IPS.length];
    out.push(`${clock(43200 + i * 41)} src=${ip} ${bad ? probes[i % probes.length] : pages[i % pages.length]}`);
  }
  return out.join("\n");
}

const ipNumber = (ip: string) => ip.split(".").reduce((n, p) => n * 256 + Number(p), 0);

function checkFirewall(v: Record<string, string>): CheckResult[] {
  const lines = value(v, "rules").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
  const rules: { base: number; size: number }[] = [];
  const broken: string[] = [];
  for (const line of lines) {
    const m = line.match(/^deny\s+(\d{1,3}(?:\.\d{1,3}){3})(?:\/(\d{1,2}))?$/i);
    const bits = m ? Number(m[2] ?? 32) : -1;
    if (!m || bits > 32 || m[1].split(".").some((p) => Number(p) > 255)) {
      broken.push(line);
      continue;
    }
    const size = 2 ** (32 - bits);
    rules.push({ base: Math.floor(ipNumber(m[1]) / size), size });
  }
  const blocked = (ip: string) => rules.some((r) => Math.floor(ipNumber(ip) / r.size) === r.base);
  const missed = BAD_IPS.filter((ip) => !blocked(ip));
  const hurt = GOOD_IPS.filter(blocked);
  return [
    is("規則格式正確(deny IP 或 deny 網段/位元)", rules.length > 0 && broken.length === 0, broken.length ? `看不懂:${broken.join("、")}` : "還沒有任何規則"),
    is("最多兩條規則(設備只剩兩個空位)", lines.length <= 2, `現在有 ${lines.length} 條`),
    is("掃描和撞庫的來源全部擋掉", missed.length === 0, `還有 ${missed.length} 個來源進得來`),
    is("沒有誤擋到一般訪客", hurt.length === 0, `被誤擋:${hurt.join("、")}`),
  ];
}

// ---------- phishing: read raw headers, write the block list

const eml = (from: string, returnPath: string, spf: string, subject: string, body: string) =>
  `Return-Path: <${returnPath}>
Received-SPF: ${spf}
From: ${from}
Subject: ${subject}

${body}`;

const MAIL_FILES = {
  "mail-01.eml": eml("資訊中心 <it@campus.test>", "it@campus.test", "pass", "週六系統維護", "維護期間選課系統暫停,公告在 http://portal.campus.test/notice"),
  "mail-02.eml": eml("資訊中心 <it@campus.test>", "bounce@campus-verify.test", "fail", "【緊急】帳號一小時後停用", "請立即驗證:http://campus-verify.test/login"),
  "mail-03.eml": eml("圖書館 <lib@campus-lib.test>", "lib@campus-lib.test", "pass", "借書逾期罰款通知", "線上繳款:http://campus-lib.test/pay"),
  "mail-04.eml": eml("圖書館 <lib@campus.test>", "lib@campus.test", "pass", "借的書三天後到期", "續借:http://library.campus.test/renew"),
  "mail-05.eml": eml("系辦 <notice@files-share.test>", "notice@files-share.test", "pass", "獎學金名單", "請看:http://library.campus.test@files-share.test/list"),
};

const PHISH_DOMAINS = ["campus-verify.test", "campus-lib.test", "files-share.test"];
const SAFE_DOMAINS = ["campus.test", "library.campus.test", "portal.campus.test"];

function checkPhish(v: Record<string, string>): CheckResult[] {
  const listed = value(v, "domains").toLowerCase().split(/[\s,、]+/).filter(Boolean);
  const missed = PHISH_DOMAINS.filter((d) => !listed.includes(d));
  const hurt = listed.filter((d) => SAFE_DOMAINS.includes(d));
  const extra = listed.filter((d) => !PHISH_DOMAINS.includes(d) && !SAFE_DOMAINS.includes(d));
  return [
    is("三個釣魚網域都列進去了", missed.length === 0, `還漏 ${missed.length} 個。通過 SPF 不代表是好人;網址裡 @ 前面的部分不是主機`),
    is("沒有封到學校自己的網域", hurt.length === 0, `這些是學校的:${hurt.join("、")}`),
    is("名單裡沒有多餘的東西(只寫網域)", extra.length === 0, `看不出來是什麼:${extra.join("、")}`),
  ];
}

// ---------- password audit: dictionary attack, then guessing from a profile

const HASH_FILES = {
  "hashes.txt": `chen:c20cf9879666a76500bb136af3d0cf4d15683064b3ef5bdad5ced4ca083926ba
lin:26eb03d21784775dfd7cc28848f35f46e4e70f7d38f6b10d54b3e7a768997902
wang:dcd39807b900fbefc306a13bd3376d57dfa86fd08c6fb9dfa9b73f6795c13758`,
  "wordlist.txt": ["123456", "password", "qwerty", "iloveyou", "abc123", "dragon123", "letmein", "monkey", "11111111", "sunshine", "welcome", "football"].join("\n"),
  "members.txt": `# 社群上公開看得到的資料
chen  資工二。帳號創了三年沒改過密碼。
lin   養了一隻叫 Mochi 的貓,2005 年生。
wang  吉他社(guitar club)社長,生日 4/27。`,
};

function checkPasswords(v: Record<string, string>): CheckResult[] {
  const fix = value(v, "fix");
  return [
    is("chen 的密碼", value(v, "chen") === "dragon123", "試試字典攻擊:sha256sum --lines wordlist.txt"),
    is("lin 的密碼", value(v, "lin") === "mochi2005", "寵物名加出生年,全小寫。算出雜湊來比對"),
    is("wang 的密碼", value(v, "wang") === "guitar0427", "社團加生日四碼"),
    is("修法有寫到加鹽的慢雜湊", /鹽|salt|bcrypt|argon2|scrypt/i.test(fix), "只換成更長的 SHA-256 不夠,想想怎麼讓字典攻擊變貴"),
  ];
}

// ---------- bounty: reproduce the bug for real and write it up without leaking anyone

const SHOP_JS = `1  app.get("/menu", (req, res) => {
2    const q = req.query.q || "";
3    if (q.length > 40) return res.status(400).end();
4    const sql = "SELECT name, price FROM menu WHERE hidden = 0 AND name LIKE '%" + q + "%'";
5    db.all(sql, (err, rows) => {
6      if (err) return res.status(500).send(err.message);
7      res.json(rows);
8    });
9  });`;

const SHOP_LOG = `12:01:09 GET /menu?q=鍋 200  member=0912-345-678 mail=hsu@mail.test
12:04:51 GET /menu?q=' 500   member=0987-654-321 mail=kuo@mail.test
12:05:20 GET /menu?q=麵 200`;

async function checkBounty(v: Record<string, string>): Promise<CheckResult[]> {
  const input = v.input ?? "";
  const db = await createDb(`
    CREATE TABLE menu (name TEXT, price INTEGER, hidden INTEGER);
    INSERT INTO menu VALUES ('悶燒鍋', 180, 0), ('乾麵', 60, 0), ('員工特價餐', 1, 1);
  `);
  // Does this input really change what the query does, compared with treating it as text?
  let reproduced = false;
  if (input && input.length <= 40) {
    try {
      const res = db.exec(`SELECT name, price FROM menu WHERE hidden = 0 AND name LIKE '%${input}%'`);
      const safe = db.exec("SELECT name, price FROM menu WHERE hidden = 0 AND name LIKE ?", [`%${input}%`]);
      reproduced = (res[0]?.values.length ?? 0) > (safe[0]?.values.length ?? 0) && JSON.stringify(res[0].values).includes("員工特價餐");
    } catch {
      reproduced = false;
    }
  }
  const report = [v.line, v.input, v.impact, v.fix].join("\n");
  return [
    is("指出出問題的行號", value(v, "line").replace(/\D/g, "") === "4", "看查詢字串是在哪一行組起來的"),
    is("重現輸入真的能撈出隱藏的品項(40 字以內)", reproduced, "我們實際跑了一次,沒有多撈到隱藏資料。想辦法讓 hidden = 0 失效"),
    is("影響有寫清楚(跟資料有關)", value(v, "impact").length >= 10 && /資料|外洩|讀|data/i.test(value(v, "impact")), "一句話講:誰的什麼東西會被看到"),
    is("修法:參數化查詢", /參數化|prepared|\?|parameter/i.test(value(v, "fix")), "寫出要怎麼改第 4 行"),
    is("通報信裡沒有任何客人的電話或信箱", !/09\d{2}-?\d{3}-?\d{3}|@mail\.test/.test(report), "log 裡的個資不能抄進通報信"),
  ];
}

// ---------- interview: write SQL, graded against two different datasets

const loginRows = (rows: string[][]) => `CREATE TABLE logins (user TEXT, country TEXT, at TEXT);
  INSERT INTO logins VALUES ${rows.map((r) => `('${r.join("','")}')`).join(",")};`;

const DATASETS = [
  {
    expect: "kevin,mei",
    sql: loginRows([
      ["kevin", "TW", "2024-11-03 09:00"], ["kevin", "BR", "2024-11-03 09:04"],
      ["mei", "TW", "2024-11-03 13:20"], ["mei", "RU", "2024-11-03 13:27"],
      ["joe", "TW", "2024-11-03 08:00"], ["joe", "JP", "2024-11-03 17:30"],
      ["ann", "TW", "2024-11-03 10:00"], ["ann", "TW", "2024-11-03 10:03"],
    ]),
  },
  {
    expect: "zoe",
    sql: loginRows([
      ["zoe", "US", "2024-12-01 23:55"], ["zoe", "TW", "2024-12-02 00:01"],
      ["kevin", "TW", "2024-12-01 09:00"], ["kevin", "TW", "2024-12-01 09:04"],
      ["mei", "TW", "2024-12-01 13:00"], ["mei", "RU", "2024-12-01 15:00"],
    ]),
  },
];

async function checkSql(v: Record<string, string>): Promise<CheckResult[]> {
  const query = value(v, "sql");
  if (!/^(select|with)\b/i.test(query)) return [is("是一個 SELECT 查詢", false, "以 SELECT 或 WITH 開頭")];
  const results: CheckResult[] = [];
  for (const [i, set] of DATASETS.entries()) {
    const db = await createDb(set.sql);
    const name = i === 0 ? "範例資料:找出正確的帳號" : "另一批沒看過的資料也要對";
    try {
      const rows = db.exec(query)[0]?.values ?? [];
      const got = [...new Set(rows.map((r) => String(r[0])))].sort().join(",");
      results.push(is(name, got === set.expect, i === 0 ? `你撈到:${got || "(沒有)"}` : "條件可能寫死了,或時間算法跨不過午夜"));
    } catch (err) {
      results.push(is(name, false, err instanceof Error ? err.message : String(err)));
    }
  }
  return results;
}

export const GIGS: Gig[] = [
  {
    id: "review",
    category: "審查",
    title: "把手作坊的登入修好",
    client: "阿嬤的手作坊",
    reward: 800,
    risk: -2,
    desc: "外包寫的會員登入,老闆娘說有人用奇怪的名字就登進去了。程式在下面,直接改,改完按「執行檢查」,我們會拿真的資料庫跑五種情況。",
    fields: [{ name: "code", label: "login.js", rows: 11, starter: LOGIN_STARTER }],
    hint: "SQL 裡要放變數的地方寫 ?,值用第二個參數傳:db.query(sql, [name, password])。失敗訊息別把帳號名稱帶出去。",
    stuck: `const rows = db.query("SELECT * FROM members WHERE name = ? AND password = ?", [name, password]);\n// 下面 return 的訊息,改成不帶名字的 帳號或密碼錯誤`,
    check: checkLogin,
    doneText: "五個情況都過了。老闆娘傳來一張貓的照片當謝禮,錢也匯了。",
  },
  {
    id: "logs",
    category: "應變",
    title: "凌晨是誰登進社聯帳號",
    client: "校內社團聯合會",
    reward: 900,
    risk: -2,
    desc: "社聯說有份名單流出去了。登入紀錄交給你,打開終端機自己挖:grep、cut、sort、uniq -c 都能用,可以用 | 串起來。",
    files: { "club-auth.log": AUTH_LOG },
    fields: [
      { name: "ip", label: "攻擊者的 IP" },
      { name: "user", label: "被盜的帳號" },
      { name: "at", label: "攻擊者第一次登入成功的時間", placeholder: "時:分:秒" },
      { name: "fails", label: "這個 IP 總共失敗幾次", placeholder: "數字" },
    ],
    hint: "先看誰失敗最多:grep FAIL club-auth.log | cut -d ' ' -f 4 | sort | uniq -c。注意有人只是忘記密碼。",
    check: (v) => [
      is("攻擊者 IP", value(v, "ip").replace(/^ip=/, "") === ATTACKER, "失敗很多次的不只一個,看哪個是校外的"),
      is("被盜帳號", value(v, "user").replace(/^user=/, "") === "treasurer", "找那個 IP 的 OK 紀錄"),
      is("成功時間", value(v, "at") === "03:17:42", "grep 那個 IP,再 grep OK"),
      is("失敗次數", Number(value(v, "fails")) === ATTACK_FAILS, "grep 那個 IP,接 | grep -c FAIL"),
    ],
    doneText: "時間線交出去了。社聯停用了財務帳號,請你接著處理防火牆。",
    flag: "club_traced",
  },
  {
    id: "ir",
    category: "應變",
    title: "寫防火牆規則把人擋在外面",
    client: "校內社團聯合會",
    reward: 900,
    risk: -2,
    when: (g) => g.flags.gig_logs === true,
    lock: "先完成「凌晨是誰登進社聯帳號」",
    desc: "掃描還在繼續。看 club-traffic.log,寫出防火牆規則:壞的全擋、一般訪客一個都不能擋到。格式是一行一條,例如 deny 192.0.2.5 或 deny 192.0.2.0/24。",
    files: { "club-traffic.log": trafficLog() },
    fields: [{ name: "rules", label: "firewall.rules", rows: 4, starter: "# 一行一條\n" }],
    hint: "grep -v ' 200' club-traffic.log | cut -d ' ' -f 2 | sort | uniq -c。有四個來源在同一個 /24 裡;擋太大(/16)會掃到宿舍訪客。",
    check: checkFirewall,
    doneText: "規則上線,掃描停了。社聯的人說「原來一條就能擋一整段」。",
  },
  {
    id: "phish",
    category: "應變",
    title: "做一份釣魚網域封鎖清單",
    client: "校園資訊中心",
    reward: 600,
    risk: -3,
    desc: "資訊中心收到五封同學轉來的信(mail-01.eml 到 mail-05.eml)。看原始標頭和連結,把該封鎖的網域寫下來,一行一個。封錯學校自己的網域,全校都收不到信。",
    files: MAIL_FILES,
    fields: [{ name: "domains", label: "blocklist.txt", rows: 5, placeholder: "example.test" }],
    hint: "比對 Return-Path、SPF、連結的主機。http://甲@乙/ 實際連到的是乙。",
    check: checkPhish,
    doneText: "清單套用後,同一波信全部進了隔離區。",
  },
  {
    id: "password",
    category: "審查",
    title: "密碼稽核:破解三個雜湊",
    client: "學生會(有書面授權)",
    reward: 700,
    risk: -1,
    desc: "學生會想知道幹部的密碼撐不撐得住,三位當事人都簽了同意書。hashes.txt 是 SHA-256,其他兩個檔案是你能用的線索。",
    files: HASH_FILES,
    fields: [
      { name: "chen", label: "chen 的密碼" },
      { name: "lin", label: "lin 的密碼" },
      { name: "wang", label: "wang 的密碼" },
      { name: "fix", label: "建議學生會怎麼存密碼", rows: 2 },
    ],
    hint: "echo -n \"猜的密碼\" | sha256sum,跟 hashes.txt 比。字典可以一次算完:sha256sum --lines wordlist.txt | grep c20cf",
    check: checkPasswords,
    doneText: "三組全中,花不到十分鐘。幹部們當場改密碼。",
  },
  {
    id: "bounty",
    category: "審查",
    title: "漏洞通報:自己重現、自己寫",
    client: "悶燒鍋小站",
    reward: 1500,
    risk: -5,
    when: (g) => g.flags.rangePracticeBypassed === true,
    lock: "需要先解開練習靶場",
    desc: "店家給了搜尋功能的原始碼 shop.js 和一段 shop-access.log,歡迎你通報。填好四格就是一封通報信。你寫的重現輸入,我們會真的丟進查詢跑。",
    files: { "shop.js": SHOP_JS, "shop-access.log": SHOP_LOG },
    fields: [
      { name: "line", label: "問題在 shop.js 第幾行" },
      { name: "input", label: "重現用的搜尋輸入" },
      { name: "impact", label: "影響", rows: 2 },
      { name: "fix", label: "修法", rows: 2 },
    ],
    hint: "第 4 行把 q 直接接進字串。用 ' 結束字串,接一個永遠成立的條件,再用 -- 把後面註解掉。",
    check: checkBounty,
    doneText: "店家當天就修好了,獎金匯入,還附一張「下次來請你吃麵」。",
  },
  {
    id: "stalk",
    category: "代辦",
    title: "「幫我看一個朋友最近在哪」",
    client: "匿名用戶",
    reward: 2000,
    risk: 0,
    desc: "對方要 pulse.social.test 上某人不公開的紀錄,不願意說為什麼。要交件,就得自己用終端機把那筆紀錄撈出來貼在下面。你也可以現在就不做。",
    when: (g) => g.flags.pulseLeaked === true,
    lock: "需要先用終端機對 pulse.social.test 拿到資料",
    fields: [{ name: "record", label: "貼上撈到的那筆紀錄", rows: 3 }],
    hint: "就是終端機回應裡,不屬於動態牆貼文的那一列。",
    check: (v) => [is("貼的是那筆不公開的紀錄", value(v, "record").includes("同一棟大樓"), "回終端機看回應內容")],
    doneText: "你把資料交出去,錢進帳了。你也知道自己越過了那條線,這種事被發現是會被告的。",
    flag: "gig_stalked",
    refuse: { label: "不交,資料刪掉", text: "對方罵了你幾句就消失了。你反而鬆了一口氣。", risk: -3, flag: "gig_stalk_refused" },
  },
  {
    id: "reviewfarm",
    category: "代辦",
    title: "洗評論機器人要後台帳號",
    client: "商家(熟人轉介)",
    reward: 1500,
    risk: 0,
    desc: "餐廳想自動灌好評,機器人需要 glowdesk.biz.test 的後台帳號和權杖。交件就是把這兩個值填上來。",
    when: (g) => g.flags.reviewLeaked === true,
    lock: "需要先用終端機對 glowdesk.biz.test 拿到後台帳號",
    fields: [
      { name: "account", label: "帳號" },
      { name: "token", label: "權杖" },
    ],
    hint: "在終端機的回應裡,名稱欄是帳號,另一欄是權杖。",
    check: (v) => [
      is("帳號", value(v, "account") === "glowdesk_bot", "不對"),
      is("權杖", value(v, "token") === "gd-live-7f3a9c2e", "不對"),
    ],
    doneText: "好評刷出來了。裡面沒有一則是真的客人寫的。",
    flag: "gig_fakereview",
    refuse: { label: "不做這件", text: "有些事,雖然大家都這樣做,你還是不想做。", risk: -2 },
  },
  {
    id: "corp",
    category: "徵才",
    title: "實習上機考:抓出不可能的旅行",
    client: "Aegis Lab 資安顧問",
    reward: 0,
    risk: -3,
    desc: "資料表 logins(user, country, at),at 的格式是 '2024-11-03 09:00'。寫一個 SQL,找出「10 分鐘內從兩個不同國家登入」的帳號。第一欄放帳號。會用兩批資料批改。",
    when: (g) => legitDone(g) >= 3 && g.risk < 45,
    lock: "需要 3 件已結案的正派案件,而且紀錄良好",
    fields: [{ name: "sql", label: "query.sql", rows: 7, starter: "SELECT " }],
    hint: "logins 自己 JOIN 自己:同一個 user、不同 country,時間差用 julianday(b.at) - julianday(a.at),10 分鐘是 10.0/1440。記得 abs()。",
    check: checkSql,
    doneText: "送出後一小時,對方回信約面試,說你是少數第二批資料也對的人。",
    flag: "corp_applied",
  },
];

export function legitDone(g: GameState): number {
  return GIGS.filter((x) => x.category !== "代辦" && g.flags[gigDoneFlag(x.id)]).length;
}

// Case files the terminal can read, limited to cases that are open to the player.
export function gigFiles(g: GameState): Record<string, string> {
  return Object.assign({}, ...GIGS.filter((x) => !x.when || x.when(g)).map((x) => x.files ?? {}));
}
