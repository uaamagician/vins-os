import type { GameState } from "@/lib/types";

// A fictional HTTP request/response pair, shaped close enough to the real
// thing that the commands (curl) and the lessons they teach transfer
// directly to a real terminal. Everything here only ever talks to the
// sandboxed sql.js database in src/lib/sandboxDb.ts — never a real network.

export interface HttpRequest {
  method: "GET" | "POST";
  host: string;
  path: string;
  query: Record<string, string>;
  body: Record<string, string>;
  rawBody: string;
  headers: Record<string, string>;
}

export interface HttpResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
}

// A route handler may want to update game state (set a flag, nudge risk).
// It returns the patch instead of calling the store directly, so the whole
// fictional backend stays a pure function of (request, game state).
export interface HostResult {
  response: HttpResponse;
  patch?: Partial<GameState>;
}

export type RouteHandler = (req: HttpRequest, game: GameState) => Promise<HostResult> | HostResult;

export interface Route {
  method: "GET" | "POST";
  path: string;
  handler: RouteHandler;
}

export interface Host {
  name: string;
  /** Shown by `curl` when the host isn't reachable yet (not unlocked). */
  unlock?: (g: GameState) => boolean;
  routes: Route[];
}

export const STATUS_TEXT: Record<number, string> = {
  200: "OK",
  201: "Created",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  500: "Internal Server Error",
};
