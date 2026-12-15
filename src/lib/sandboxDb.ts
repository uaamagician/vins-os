import initSqlJs, { type Database } from "sql.js";

let dbPromise: Promise<Database> | null = null;

const sqlJs = () =>
  initSqlJs({
    locateFile: (file) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/${file}`,
  });

// A throwaway database for graded exercises, separate from the shared practice one.
export async function createDb(sql: string): Promise<Database> {
  const db = new (await sqlJs()).Database();
  db.run(sql);
  return db;
}

async function loadDb(): Promise<Database> {
  const SQL = await sqlJs();
  const db = new SQL.Database();
  db.run(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY,
      username TEXT,
      password TEXT,
      role TEXT
    );
    INSERT INTO users (username, password, role) VALUES
      ('admin', 'n0va-r00t-2024', 'admin'),
      ('guest', 'guest123', 'guest');

    CREATE TABLE products (
      id INTEGER PRIMARY KEY,
      name TEXT,
      price INTEGER
    );
    INSERT INTO products (name, price) VALUES
      ('二手腳踏車', 1200),
      ('木製書桌', 2500),
      ('兒童玩具組', 450),
      ('露營爐具', 1800);

    CREATE TABLE books (
      id INTEGER PRIMARY KEY,
      title TEXT,
      author TEXT
    );
    INSERT INTO books (title, author) VALUES
      ('網路與資訊安全入門', '林雅婷'),
      ('資料庫系統概論', '陳志宏'),
      ('SQL 從零開始', '吳冠霖'),
      ('網頁程式設計實戰', '王小明'),
      ('安全軟體開發守則', '周品妤'),
      ('密碼學的故事', '張以安'),
      ('作業系統圖解', '李大維'),
      ('數位時代的倫理學', '黃書瑋'),
      ('Python 資料處理', '鄭雅文'),
      ('校園貓咪觀察日記', '攝影社');

    CREATE TABLE admin_notes (
      id INTEGER PRIMARY KEY,
      note TEXT
    );
    INSERT INTO admin_notes (note) VALUES
      ('這個賣場帳號是用借來的身分證申請的,款項都走加密貨幣轉帳,查不到本名。記得別留真實聯絡方式。—M');

    CREATE TABLE pulse_posts (
      id INTEGER PRIMARY KEY,
      username TEXT,
      content TEXT
    );
    INSERT INTO pulse_posts (username, content) VALUES
      ('amy_c', '今天社團練習好累,先睡了'),
      ('amy_c', '明天要交報告,崩潰'),
      ('leo99', '晚餐吃拉麵'),
      ('amy_c', '週末要去台南玩');

    CREATE TABLE private_logs (
      id INTEGER PRIMARY KEY,
      note TEXT
    );
    INSERT INTO private_logs (note) VALUES
      ('amy_c 這幾天的登入位置都停在同一棟大樓,晚上十一點後才離開,跟她限時動態說的「在家」對不上。—委託人備註');

    CREATE TABLE listings (
      id INTEGER PRIMARY KEY,
      name TEXT,
      rating INTEGER
    );
    INSERT INTO listings (name, rating) VALUES
      ('悶燒鍋小站', 4),
      ('巷口麵館', 5),
      ('河岸咖啡', 4),
      ('老王牛肉麵', 3);

    CREATE TABLE vendor_accounts (
      id INTEGER PRIMARY KEY,
      account TEXT,
      token TEXT
    );
    INSERT INTO vendor_accounts (account, token) VALUES
      ('glowdesk_bot', 'gd-live-7f3a9c2e');

    -- 北灣小舖的訂單:查詢本身是參數化、安全的,問題不在 SQL,
    -- 在於 /order 這個端點完全沒檢查「這張單是不是你的」(IDOR)。
    CREATE TABLE orders (
      id INTEGER PRIMARY KEY,
      customer_name TEXT,
      item TEXT,
      address TEXT,
      status TEXT
    );
    INSERT INTO orders (id, customer_name, item, address, status) VALUES
      (1001, '林姐', '露營爐具', '北灣路 12 號', '已出貨'),
      (1002, '你(測試帳號)', '二手書桌', '明德街 88 巷 3 號', '待出貨'),
      (1003, '王小文', '睡袋', '學府路 45 號 4 樓', '已出貨'),
      (1004, '周書瑋', '露營燈', '中山路二段 10 號', '處理中');

    -- 商品評論:內容原封不動存進去,拿出來顯示時也沒有逃脫處理,
    -- 示範的是「儲存型 XSS」——問題出在輸出端沒做跳脫,不是資料庫。
    CREATE TABLE reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product TEXT,
      author TEXT,
      content TEXT
    );
    INSERT INTO reviews (product, author, content) VALUES
      ('露營爐具', '匿名買家', '東西不錯,出貨也快!'),
      ('露營爐具', '小葉', '點火要多試幾次,其他都滿意。');

    -- A separate, well-behaved practice database: no injection point here,
    -- just a schema worth querying with JOIN / WHERE / ORDER BY / GROUP BY.
    CREATE TABLE students (
      id INTEGER PRIMARY KEY,
      name TEXT,
      email TEXT,
      year INTEGER
    );
    INSERT INTO students (id, name, email, year) VALUES
      (1, '林冠城', 'guancheng@campus.test', 2),
      (2, '梁琪翔', 'qixiang@campus.test', 2),
      (3, '王小文', 'wen@campus.test', 3),
      (4, '周書瑋', 'shuwei@campus.test', 1),
      (5, '張以安', 'yian@campus.test', 2);

    CREATE TABLE enrollments (
      id INTEGER PRIMARY KEY,
      student_id INTEGER,
      course TEXT,
      grade INTEGER
    );
    INSERT INTO enrollments (student_id, course, grade) VALUES
      (1, '資訊安全概論', 88),
      (1, '資料庫系統', 76),
      (2, '資訊安全概論', 92),
      (2, '資料庫系統', 85),
      (3, '資訊安全概論', 71),
      (4, '資訊安全概論', 95),
      (5, '資料庫系統', 68),
      (5, '資訊安全概論', 81);
  `);
  return db;
}

// Logical "database" names the sqlite3 console can connect to, each scoped
// to a subset of the shared sql.js tables. Keeping everything in one engine
// is a simplification; the boundary only matters for what `.tables` and
// `.schema` show, which is enough for the lesson.
export const DB_GROUPS: Record<string, string[]> = {
  "course.db": ["students", "enrollments"],
  "library.db": ["books"],
};

export async function listTables(dbName: string): Promise<string[] | null> {
  return DB_GROUPS[dbName] ?? null;
}

export async function getSchema(dbName: string, table?: string): Promise<string[] | null> {
  const tables = DB_GROUPS[dbName];
  if (!tables) return null;
  const db = await getSandboxDb();
  const want = table ? tables.filter((t) => t === table) : tables;
  const out: string[] = [];
  for (const t of want) {
    const res = db.exec(`SELECT sql FROM sqlite_master WHERE type='table' AND name='${t}';`);
    const sql = res[0]?.values[0]?.[0];
    if (typeof sql === "string") out.push(`${sql};`);
  }
  return out;
}

export interface ConsoleResult {
  columns: string[];
  rows: unknown[][];
  error: string | null;
}

// The sqlite3 REPL: runs whatever SQL the student writes, scoped to the
// tables that belong to the connected logical database. No injection game
// here — the student is the one writing the query by hand.
export async function runConsoleQuery(dbName: string, sql: string): Promise<ConsoleResult> {
  const tables = DB_GROUPS[dbName] ?? [];
  const db = await getSandboxDb();
  try {
    const res = db.exec(sql);
    if (!res[0]) return { columns: [], rows: [], error: null };
    const touchesOther = /\b(from|join|into|update)\s+([a-z_]+)/gi;
    let m: RegExpExecArray | null;
    while ((m = touchesOther.exec(sql))) {
      const t = m[2].toLowerCase();
      if (!tables.includes(t) && t !== "sqlite_master") {
        return { columns: [], rows: [], error: `Error: no such table: ${m[2]}` };
      }
    }
    return { columns: res[0].columns, rows: res[0].values, error: null };
  } catch (err) {
    return { columns: [], rows: [], error: err instanceof Error ? `Error: ${err.message}` : String(err) };
  }
}

// Lazily shared across the whole tab: the practice target should feel like
// one persistent (if disposable) system, not a fresh DB per command.
function getSandboxDb(): Promise<Database> {
  if (!dbPromise) dbPromise = loadDb();
  return dbPromise;
}

interface QueryResult {
  rows: Record<string, unknown>[];
  error: string | null;
}

async function runRawQuery(query: string): Promise<QueryResult> {
  const db = await getSandboxDb();
  try {
    const res = db.exec(query);
    const rows: Record<string, unknown>[] = [];
    if (res[0]) {
      for (const row of res[0].values) {
        const obj: Record<string, unknown> = {};
        res[0].columns.forEach((c, i) => (obj[c] = row[i]));
        rows.push(obj);
      }
    }
    return { rows, error: null };
  } catch (err) {
    return { rows: [], error: err instanceof Error ? err.message : String(err) };
  }
}

export interface LoginAttemptResult {
  query: string;
  rows: Record<string, unknown>[];
  error: string | null;
  bypassed: boolean;
}

// Builds the query by raw string concatenation on purpose — this mirrors the
// fictional practice target's own (broken) login page, which is exactly what
// makes it respond to injected SQL instead of just comparing credentials.
export async function attemptLogin(username: string, password: string): Promise<LoginAttemptResult> {
  const escaped = (s: string) => s.replace(/\0/g, "");
  const query = `SELECT username, role FROM users WHERE username = '${escaped(username)}' AND password = '${escaped(password)}';`;
  const { rows, error } = await runRawQuery(query);

  // A real credential match never needs a quote character; if one got
  // typed and a row still came back, the query's structure was changed.
  const bypassed = rows.length > 0 && /['"]/.test(username + password);
  return { query, rows, error, bypassed };
}

export interface SearchResult {
  query: string;
  rows: Record<string, unknown>[];
  error: string | null;
  leaked: boolean;
}

// Same idea, different shape of bug: the keyword is concatenated straight
// into a LIKE clause, which is just as breakable with a UNION SELECT that
// pulls columns out of a table the search was never meant to touch.
export async function searchProducts(keyword: string): Promise<SearchResult> {
  const escaped = (s: string) => s.replace(/\0/g, "");
  const query = `SELECT name, price FROM products WHERE name LIKE '%${escaped(keyword)}%';`;
  const { rows, error } = await runRawQuery(query);

  const db = await getSandboxDb();
  const notesRes = db.exec("SELECT note FROM admin_notes;");
  const notes = new Set((notesRes[0]?.values ?? []).map((r) => r[0]));
  const leaked = rows.some((r) => notes.has(r.name as string));

  return { query, rows, error, leaked };
}

// Same shape of bug as the products search, pointed at a different cover
// story: a social feed's username search that can be made to UNION in rows
// from a table ("private_logs") the feed was never meant to expose.
export async function searchPulse(keyword: string): Promise<SearchResult> {
  const escaped = (s: string) => s.replace(/\0/g, "");
  const query = `SELECT username, content FROM pulse_posts WHERE username LIKE '%${escaped(keyword)}%';`;
  const { rows, error } = await runRawQuery(query);

  const db = await getSandboxDb();
  const notesRes = db.exec("SELECT note FROM private_logs;");
  const notes = new Set((notesRes[0]?.values ?? []).map((r) => r[0]));
  const leaked = rows.some((r) => notes.has(r.username as string) || notes.has(r.content as string));

  return { query, rows, error, leaked };
}

// A review-site vendor search, vulnerable the same way, UNION-able into
// "vendor_accounts" (the bot credentials needed to post fake reviews).
export async function searchListings(keyword: string): Promise<SearchResult> {
  const escaped = (s: string) => s.replace(/\0/g, "");
  const query = `SELECT name, rating FROM listings WHERE name LIKE '%${escaped(keyword)}%';`;
  const { rows, error } = await runRawQuery(query);

  const db = await getSandboxDb();
  const accountsRes = db.exec("SELECT account FROM vendor_accounts;");
  const accounts = new Set((accountsRes[0]?.values ?? []).map((r) => r[0]));
  const leaked = rows.some((r) => accounts.has(r.name as string));

  return { query, rows, error, leaked };
}

export interface OrderResult {
  row: Record<string, unknown> | null;
}

// Parameterized and injection-safe on purpose: the lesson here is not SQL
// injection, it's that the endpoint never checks whether the requesting
// customer actually owns this order id (IDOR / broken access control).
export async function getOrder(id: number): Promise<OrderResult> {
  const db = await getSandboxDb();
  const stmt = db.prepare("SELECT id, customer_name, item, address, status FROM orders WHERE id = ?");
  stmt.bind([id]);
  const row = stmt.step() ? stmt.getAsObject() : null;
  stmt.free();
  return { row };
}

export interface ReviewRow {
  id: number;
  author: string;
  content: string;
}

export async function listReviews(product: string): Promise<ReviewRow[]> {
  const db = await getSandboxDb();
  const stmt = db.prepare("SELECT id, author, content FROM reviews WHERE product = ? ORDER BY id");
  stmt.bind([product]);
  const rows: ReviewRow[] = [];
  while (stmt.step()) {
    const r = stmt.getAsObject();
    rows.push({ id: Number(r.id), author: String(r.author), content: String(r.content) });
  }
  stmt.free();
  return rows;
}

// Stored verbatim, no sanitizing — the vulnerability is that nothing here
// (or on the page that later displays it) escapes the content.
export async function addReview(product: string, author: string, content: string): Promise<void> {
  const db = await getSandboxDb();
  const stmt = db.prepare("INSERT INTO reviews (product, author, content) VALUES (?, ?, ?)");
  stmt.run([product, author, content]);
  stmt.free();
}

export interface BookResult {
  query: string;
  rows: { title: string; author: string }[];
}

// The library catalogue is the "well written" counterpart to the practice
// targets: the keyword is bound as a parameter, so it can only ever be data.
export async function searchBooks(keyword: string): Promise<BookResult> {
  const db = await getSandboxDb();
  const stmt = db.prepare("SELECT title, author FROM books WHERE title LIKE ?");
  stmt.bind([`%${keyword}%`]);
  const rows: { title: string; author: string }[] = [];
  while (stmt.step()) {
    const r = stmt.getAsObject();
    rows.push({ title: String(r.title), author: String(r.author) });
  }
  stmt.free();
  return { query: "SELECT title, author FROM books WHERE title LIKE ?", rows };
}
