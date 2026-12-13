import type { HttpRequest, HttpResponse } from "./types";
import { STATUS_TEXT } from "./types";
import { findHost } from "./hosts";
import type { GameState } from "@/lib/types";

// A small, honest subset of real curl: enough syntax to be useful outside
// this game, not enough to need a man page longer than `help curl` prints.

function tokenize(argline: string): string[] | null {
  const out: string[] = [];
  let i = 0;
  while (i < argline.length) {
    while (argline[i] === " ") i++;
    if (i >= argline.length) break;
    let tok = "";
    if (argline[i] === "'" || argline[i] === '"') {
      const quote = argline[i];
      i++;
      const start = i;
      while (i < argline.length && argline[i] !== quote) i++;
      if (i >= argline.length) return null; // unterminated quote
      tok = argline.slice(start, i);
      i++;
    } else {
      const start = i;
      while (i < argline.length && argline[i] !== " ") i++;
      tok = argline.slice(start, i);
    }
    out.push(tok);
  }
  return out;
}

export interface ParsedCurl {
  method: "GET" | "POST";
  url: string;
  headers: Record<string, string>;
  data?: string;
  includeHeaders: boolean;
}

export function parseCurl(argline: string): { ok: true; parsed: ParsedCurl } | { ok: false; error: string } {
  const tokens = tokenize(argline);
  if (!tokens) return { ok: false, error: "curl: unmatched quote" };

  let method: "GET" | "POST" = "GET";
  let url = "";
  let data: string | undefined;
  let includeHeaders = false;
  const headers: Record<string, string> = {};

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === "-X" || t === "--request") {
      const m = tokens[++i];
      if (m !== "GET" && m !== "POST") return { ok: false, error: `curl: 不支援的方法:${m}(這個沙盒只模擬 GET / POST)` };
      method = m;
    } else if (t === "-d" || t === "--data") {
      data = tokens[++i] ?? "";
      if (!tokens.some((x) => x === "-X" || x === "--request")) method = "POST";
    } else if (t === "-H" || t === "--header") {
      const h = tokens[++i] ?? "";
      const sep = h.indexOf(":");
      if (sep > 0) headers[h.slice(0, sep).trim().toLowerCase()] = h.slice(sep + 1).trim();
    } else if (t === "-i" || t === "--include") {
      includeHeaders = true;
    } else if (t === "-s" || t === "--silent" || t === "-v" || t === "--verbose") {
      // accepted, no effect in this sandbox
    } else if (t.startsWith("-")) {
      return { ok: false, error: `curl: 不支援的參數:${t}(這個沙盒只支援 -X -d -H -i)` };
    } else {
      url = t;
    }
  }

  if (!url) return { ok: false, error: "curl: no URL specified!" };
  if (/\s/.test(url)) return { ok: false, error: "curl: (3) URL rejected: Malformed input. 網址裡不能有空白,試試 urlencode。" };

  return { ok: true, parsed: { method, url, headers, data, includeHeaders } };
}

export interface BuiltRequest {
  ok: true;
  host: string;
  req: HttpRequest;
}
export interface BuiltRequestError {
  ok: false;
  error: string;
}

function parseForm(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw) return out;
  for (const pair of raw.split("&")) {
    const eq = pair.indexOf("=");
    const k = eq === -1 ? pair : pair.slice(0, eq);
    const v = eq === -1 ? "" : pair.slice(eq + 1);
    try {
      out[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, " "));
    } catch {
      out[k] = v;
    }
  }
  return out;
}

export function buildRequest(parsed: ParsedCurl): BuiltRequest | BuiltRequestError {
  let url = parsed.url;
  if (!/^https?:\/\//.test(url)) url = `http://${url}`;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return { ok: false, error: `curl: (3) URL using bad/illegal format or missing URL` };
  }
  if (!u.hostname.endsWith(".test")) {
    return { ok: false, error: `curl: (6) Could not resolve host: ${u.hostname}` };
  }
  const query: Record<string, string> = {};
  u.searchParams.forEach((v, k) => (query[k] = v));

  const req: HttpRequest = {
    method: parsed.method,
    host: u.hostname,
    path: u.pathname,
    query,
    body: parsed.data ? parseForm(parsed.data) : {},
    rawBody: parsed.data ?? "",
    headers: parsed.headers,
  };
  return { ok: true, host: u.hostname, req };
}

export interface CurlOutcome {
  lines: string[];
  patch?: Partial<GameState>;
  /** Set once a request actually reached a known host/route — lets the
   *  caller drive teaching hints without re-parsing or re-running anything. */
  host?: string;
  path?: string;
  status?: number;
}

export interface DispatchOutcome {
  response: HttpResponse;
  patch?: Partial<GameState>;
  host: string;
  path: string;
}
export interface DispatchError {
  error: string;
}

// The shared core behind both the terminal's `curl` and the browser's own
// interactive page forms: resolve a host + route and run its handler. The
// terminal formats the result as curl-style text; a browser form renders it
// as a normal page result instead — same backend, two front ends.
export async function dispatch(hostName: string, req: HttpRequest, game: GameState): Promise<DispatchOutcome | DispatchError> {
  const host = findHost(hostName);
  if (!host) return { error: `這個主機不存在,或你還沒解鎖它:${hostName}` };
  if (host.unlock && !host.unlock(game)) return { error: "Connection refused" };
  const route = host.routes.find((r) => r.method === req.method && r.path === req.path);
  if (!route) {
    return {
      response: { status: 404, statusText: "Not Found", headers: {}, body: `找不到路徑:${req.path}` },
      host: hostName,
      path: req.path,
    };
  }
  const result = await route.handler(req, game);
  return { response: result.response, patch: result.patch, host: hostName, path: req.path };
}

export async function runCurl(argline: string, game: GameState): Promise<CurlOutcome> {
  const parsedResult = parseCurl(argline);
  if (!parsedResult.ok) return { lines: [parsedResult.error] };
  const built = buildRequest(parsedResult.parsed);
  if (!built.ok) return { lines: [built.error] };

  const outcome = await dispatch(built.host, built.req, game);
  if ("error" in outcome) return { lines: [`curl: (7) Failed to connect to ${built.host}: ${outcome.error}`] };

  return {
    lines: formatResponse(outcome.response, parsedResult.parsed.includeHeaders),
    patch: outcome.patch,
    host: outcome.host,
    path: outcome.path,
    status: outcome.response.status,
  };
}

function formatResponse(res: HttpResponse, includeHeaders: boolean): string[] {
  const lines: string[] = [];
  if (includeHeaders) {
    lines.push(`HTTP/1.1 ${res.status} ${res.statusText || STATUS_TEXT[res.status] || ""}`);
    const standard = {
      server: "vins-sandbox/1.4",
      date: new Date().toUTCString(),
      "content-type": "text/plain; charset=utf-8",
      "content-length": String(new TextEncoder().encode(res.body).length),
    };
    for (const [k, v] of Object.entries({ ...standard, ...res.headers })) lines.push(`${k}: ${v}`);
    lines.push("");
  }
  lines.push(...res.body.split("\n"));
  return lines;
}
