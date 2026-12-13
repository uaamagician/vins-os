import { addReview, attemptLogin, getOrder, listReviews, searchBooks, searchListings, searchProducts, searchPulse } from "@/lib/sandboxDb";
import type { GameState } from "@/lib/types";
import type { Host, HostResult, HttpRequest } from "./types";

// Every host here is entirely fictional and only ever talks to the sql.js
// sandbox in sandboxDb.ts — never a real network. The .test TLD is the one
// reserved by RFC 2606 for exactly this: addresses that can never resolve
// to anything real.

const library: Host = {
  name: "library.campus.test",
  routes: [
    {
      method: "GET",
      path: "/search",
      handler: async (req, g) => {
        const q = req.query.q ?? "";
        if (!q) {
          return {
            response: { status: 400, statusText: "Bad Request", headers: {} as Record<string, string>, body: "缺少查詢參數:search?q=<書名關鍵字>" },
          };
        }
        const res = await searchBooks(q);
        const body = JSON.stringify(res.rows.map((r) => ({ title: r.title, author: r.author })), null, 2);
        const flags = { ...g.flags };
        let changed = false;
        if (res.rows.length > 0 && !flags.lib_search) {
          flags.lib_search = true;
          changed = true;
        }
        if (/['"-]/.test(q) && !flags.lib_quote_tried) {
          flags.lib_quote_tried = true;
          changed = true;
        }
        return {
          response: {
            status: 200,
            statusText: "OK",
            headers: { "content-type": "application/json; charset=utf-8", "x-debug-query": `${res.query}  -- params: ["%${q}%"]` },
            body,
          },
          patch: changed ? { flags } : undefined,
        };
      },
    },
  ],
};

const range: Host = {
  name: "range.lab.test",
  routes: [
    {
      method: "POST",
      path: "/login",
      handler: async (req, g) => {
        const username = req.body.username ?? "";
        const password = req.body.password ?? "";
        if (!username) {
          return { response: { status: 400, statusText: "Bad Request", headers: {}, body: "缺少參數:username, password" } };
        }
        const result = await attemptLogin(username, password);
        const debugHeader = { "x-debug-query": result.query };
        if (result.error) {
          return {
            response: {
              status: 500,
              statusText: "Internal Server Error",
              headers: debugHeader,
              body: `查詢執行失敗:${result.error}`,
            },
          };
        }
        if (result.rows.length === 0) {
          return {
            response: {
              status: 401,
              statusText: "Unauthorized",
              headers: debugHeader,
              body: "帳號或密碼不正確。",
            },
          };
        }
        const row = result.rows[0];
        const patch: Partial<GameState> | undefined =
          result.bypassed && !g.flags.rangePracticeBypassed
            ? { risk: Math.min(100, g.risk + 5), flags: { ...g.flags, rangePracticeBypassed: true } }
            : undefined;
        return {
          response: {
            status: 200,
            statusText: "OK",
            headers: debugHeader,
            body: `登入成功。\n{ "username": "${row.username}", "role": "${row.role}" }`,
          },
          patch,
        };
      },
    },
  ],
};

function leakRoute(
  search: (kw: string) => Promise<{ query: string; rows: Record<string, unknown>[]; error: string | null; leaked: boolean }>,
  pick: (r: Record<string, unknown>) => Record<string, unknown>,
  flagKey: string,
  riskGain: number
) {
  return {
    method: "GET" as const,
    path: "/search",
    handler: async (req: HttpRequest, g: GameState): Promise<HostResult> => {
      const q = req.query.q ?? "";
      if (!q) {
        return {
          response: { status: 400, statusText: "Bad Request", headers: {}, body: "缺少查詢參數:search?q=<關鍵字>" },
        };
      }
      const result = await search(q);
      if (result.error) {
        return {
          response: { status: 500, statusText: "Internal Server Error", headers: {}, body: `查詢執行失敗:${result.error}` },
        };
      }
      const body = JSON.stringify(result.rows.map(pick), null, 2);
      const patch =
        result.leaked && !g.flags[flagKey] ? { risk: Math.min(100, g.risk + riskGain), flags: { ...g.flags, [flagKey]: true } } : undefined;
      return {
        response: { status: 200, statusText: "OK", headers: { "content-type": "application/json; charset=utf-8", "x-debug-query": `LIKE '%${q}%'` }, body },
        patch,
      };
    },
  };
}

const XSS_TAG = /<\s*(script|img|svg|iframe)\b/i;

const northbay: Host = {
  name: "northbay.shop.test",
  routes: [
    leakRoute(searchProducts, (r) => ({ name: r.name, price: r.price }), "northbayLeaked", 6),
    {
      // The query itself is parameterized and safe — the bug here is that
      // nothing checks whether the requester actually owns this order
      // (IDOR / broken access control, not SQL injection).
      method: "GET",
      path: "/order",
      handler: async (req, g) => {
        const idStr = req.query.id ?? "";
        const id = Number(idStr);
        if (!idStr || Number.isNaN(id)) {
          return { response: { status: 400, statusText: "Bad Request", headers: {}, body: "缺少查詢參數:order?id=<訂單編號>(你的測試訂單是 1002)" } };
        }
        const { row } = await getOrder(id);
        if (!row) {
          return { response: { status: 404, statusText: "Not Found", headers: {}, body: `找不到訂單 ${id}。` } };
        }
        const body = [
          "{",
          `  "id": ${row.id},`,
          `  "customer_name": "${row.customer_name}",`,
          `  "item": "${row.item}",`,
          `  "address": "${row.address}",`,
          `  "status": "${row.status}"`,
          "}",
        ].join("\n");
        const isOwnOrder = id === 1002;
        const patch =
          !isOwnOrder && !g.flags.northbayIdorLeaked
            ? { risk: Math.min(100, g.risk + 6), flags: { ...g.flags, northbayIdorLeaked: true } }
            : undefined;
        return { response: { status: 200, statusText: "OK", headers: {}, body }, patch };
      },
    },
    {
      // Stored verbatim and displayed verbatim — a stored XSS if the content
      // contains markup, since nothing on either end escapes it.
      method: "POST",
      path: "/review",
      handler: async (req, g) => {
        const product = req.body.product ?? "";
        const author = req.body.author ?? "訪客";
        const content = req.body.content ?? "";
        if (!product || !content) {
          return { response: { status: 400, statusText: "Bad Request", headers: {}, body: "缺少參數:product, author, content" } };
        }
        await addReview(product, author, content);
        const patch =
          XSS_TAG.test(content) && !g.flags.northbayXssStored
            ? { risk: Math.min(100, g.risk + 6), flags: { ...g.flags, northbayXssStored: true } }
            : undefined;
        return {
          response: { status: 201, statusText: "Created", headers: {}, body: "評論已送出。下次有人查看這個商品的評論時就會看到。" },
          patch,
        };
      },
    },
    {
      method: "GET",
      path: "/reviews",
      handler: async (req) => {
        const product = req.query.product ?? "";
        if (!product) {
          return { response: { status: 400, statusText: "Bad Request", headers: {}, body: "缺少查詢參數:reviews?product=<商品名稱>" } };
        }
        const rows = await listReviews(product);
        const headers: Record<string, string> = { "content-type": "application/json; charset=utf-8" };
        if (rows.some((r) => XSS_TAG.test(r.content))) headers["x-sandbox-warning"] = "response contains unescaped HTML markup";
        const body = JSON.stringify(rows.map((r) => ({ author: r.author, content: r.content })), null, 2);
        return { response: { status: 200, statusText: "OK", headers, body } };
      },
    },
  ],
};

const pulse: Host = {
  name: "pulse.social.test",
  unlock: (g) => g.risk >= 10 || g.flags.path_greed === true,
  routes: [leakRoute(searchPulse, (r) => ({ username: r.username, content: r.content }), "pulseLeaked", 8)],
};

const glowdesk: Host = {
  name: "glowdesk.biz.test",
  unlock: (g) => g.flags.path_greed === true,
  routes: [leakRoute(searchListings, (r) => ({ name: r.name, rating: r.rating }), "reviewLeaked", 8)],
};

export const HOSTS: Host[] = [library, range, northbay, pulse, glowdesk];

export function findHost(hostname: string): Host | undefined {
  return HOSTS.find((h) => h.name === hostname);
}
