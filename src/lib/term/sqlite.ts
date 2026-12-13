import { DB_GROUPS, getSchema, listTables, runConsoleQuery } from "@/lib/sandboxDb";

export function knownDatabases(): string[] {
  return Object.keys(DB_GROUPS);
}

export async function dotCommand(dbName: string, cmd: string): Promise<string[]> {
  const [verb, arg] = cmd.trim().split(/\s+/);
  if (verb === ".tables") {
    const tables = await listTables(dbName);
    return tables ? [tables.join("   ")] : [];
  }
  if (verb === ".schema") {
    const schema = await getSchema(dbName, arg);
    return schema && schema.length > 0 ? schema : [`(no matching table)`];
  }
  if (verb === ".help") {
    return [".tables              列出資料表", ".schema [table]      顯示建表語法", ".headers on|off      是否輸出欄位名稱", ".quit                離開主控台"];
  }
  if (verb === ".headers" || verb === ".mode") {
    return []; // accepted, cosmetic only in this sandbox
  }
  return [`Error: unknown command or invalid arguments: "${cmd}". Enter ".help" for help`];
}

// Renders rows the way the real sqlite3 CLI's default "list" mode does:
// pipe-separated, headers only when the student has asked for them.
export async function runQuery(dbName: string, sql: string, showHeaders: boolean): Promise<string[]> {
  const result = await runConsoleQuery(dbName, sql);
  if (result.error) return [result.error];
  if (result.rows.length === 0) return [];
  const lines: string[] = [];
  if (showHeaders) lines.push(result.columns.join("|"));
  for (const row of result.rows) lines.push(row.map((v) => (v === null ? "" : String(v))).join("|"));
  return lines;
}
