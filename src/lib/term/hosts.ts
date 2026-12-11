import { attemptLogin, searchBooks, searchListings, searchProducts, searchPulse } from "@/lib/sandboxDb";
import type { GameState } from "@/lib/types";
import type { Host, HttpRequest } from "./types";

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
        const lines =
          res.rows.length === 0
            ? ["[]"]
            : res.rows.map((r) => `  { "title": "${r.title}", "author": "${r.author}" }`);
        const body = [`執行的查詢(參數化,q 只會被當成資料綁定進去):`, `  ${res.query}`, `  參數:[ "%${q}%" ]`, "", "回應:", `[`, ...lines, `]`].join(
          "\n"
        );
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
          response: { status: 200, statusText: "OK", headers: { "content-type": "application/json" }, body },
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
  format: (r: Record<string, unknown>) => string,
  flagKey: string,
  riskGain: number
) {
  return {
    method: "GET" as const,
    path: "/search",
    handler: async (req: HttpRequest, g: GameState) => {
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
      const lines = result.rows.length === 0 ? ["[]"] : ["[", ...result.rows.map((r) => `  ${format(r)}`), "]"];
      const body = [`SELECT ... WHERE ... LIKE '%${q}%'`, "", ...lines].join("\n");
      const patch =
        result.leaked && !g.flags[flagKey] ? { risk: Math.min(100, g.risk + riskGain), flags: { ...g.flags, [flagKey]: true } } : undefined;
      return { response: { status: 200, statusText: "OK", headers: {}, body }, patch };
    },
  };
}

const northbay: Host = {
  name: "northbay.shop.test",
  routes: [leakRoute(searchProducts, (r) => `{ "name": "${r.name}", "price": ${r.price} }`, "northbayLeaked", 6)],
};

const pulse: Host = {
  name: "pulse.social.test",
  unlock: (g) => g.risk >= 10 || g.flags.path_greed === true,
  routes: [leakRoute(searchPulse, (r) => `{ "username": "${r.username}", "content": "${r.content}" }`, "pulseLeaked", 8)],
};

const glowdesk: Host = {
  name: "glowdesk.biz.test",
  unlock: (g) => g.flags.path_greed === true,
  routes: [leakRoute(searchListings, (r) => `{ "name": "${r.name}", "rating": ${r.rating} }`, "reviewLeaked", 8)],
};

export const HOSTS: Host[] = [library, range, northbay, pulse, glowdesk];

export function findHost(hostname: string): Host | undefined {
  return HOSTS.find((h) => h.name === hostname);
}
