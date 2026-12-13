// The few Unix text tools the case files need, with `|` between them. Pure string
// processing over an in-memory file table: nothing touches a real shell.

export const TEXT_TOOLS = ["cat", "head", "tail", "grep", "sort", "uniq", "wc", "cut", "echo", "sha256sum"];

// Splits on spaces and pipes, leaving anything inside quotes alone.
function parse(line: string): string[][] {
  const stages: string[][] = [[]];
  for (const m of line.matchAll(/\||(?:"[^"]*"|'[^']*'|[^\s|"'])+/g)) {
    if (m[0] === "|") stages.push([]);
    else stages[stages.length - 1].push(m[0].replace(/"([^"]*)"|'([^']*)'/g, (_, a, b) => a ?? b));
  }
  return stages;
}

async function sha256(text: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

class ToolError extends Error {}

async function run([cmd, ...args]: string[], input: string[] | null, files: Record<string, string>): Promise<string[]> {
  const read = (name: string) => {
    if (!(name in files)) throw new ToolError(`${cmd}: ${name}: No such file or directory`);
    return files[name].split("\n");
  };
  // The input of a filter: the file named last, otherwise what came down the pipe.
  const from = (name?: string) => {
    if (name) return read(name);
    if (input) return input;
    throw new ToolError(`usage: ${cmd} <file>`);
  };
  const flags = new Set(args.filter((a) => /^-[a-z]+$/i.test(a)).join("").replace(/-/g, ""));
  const rest = args.filter((a) => !/^-[a-z]+$/i.test(a));

  switch (cmd) {
    case "cat":
      return rest.length ? rest.flatMap(read) : from();
    case "head":
    case "tail": {
      const at = args.indexOf("-n");
      const n = at >= 0 ? Number(args[at + 1]) || 10 : 10;
      const lines = from(args.filter((a, i) => !a.startsWith("-") && i !== at + 1 && at !== i)[0] ?? (at < 0 ? rest[0] : undefined));
      return cmd === "head" ? lines.slice(0, n) : lines.slice(-n);
    }
    case "grep": {
      const [pattern, file] = rest;
      if (pattern === undefined) throw new ToolError("usage: grep [-i] [-v] [-c] <pattern> [file]");
      const fold = (s: string) => (flags.has("i") ? s.toLowerCase() : s);
      const hit = from(file).filter((l) => fold(l).includes(fold(pattern)) !== flags.has("v"));
      return flags.has("c") ? [String(hit.length)] : hit;
    }
    case "sort": {
      const lines = [...from(rest[0])];
      lines.sort((a, b) => (flags.has("n") ? parseFloat(a) - parseFloat(b) : a.localeCompare(b)));
      return flags.has("r") ? lines.reverse() : lines;
    }
    case "uniq": {
      const out: [string, number][] = [];
      for (const l of from(rest[0])) {
        const last = out[out.length - 1];
        if (last && last[0] === l) last[1]++;
        else out.push([l, 1]);
      }
      return out.map(([l, n]) => (flags.has("c") ? `${String(n).padStart(4)} ${l}` : l));
    }
    case "wc":
      return [String(from(rest[0]).filter((l, i, all) => l !== "" || i < all.length - 1).length)];
    case "cut": {
      let sep = "\t";
      let field = 0;
      let file: string | undefined;
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a.startsWith("-d")) sep = a.slice(2) || args[++i];
        else if (a.startsWith("-f")) field = Number(a.slice(2) || args[++i]);
        else file = a;
      }
      if (!field) throw new ToolError("usage: cut -d ' ' -f <n> [file]");
      return from(file).map((l) => l.split(sep)[field - 1] ?? "");
    }
    case "echo":
      return [args.filter((a) => a !== "-n").join(" ")];
    case "sha256sum": {
      // --lines hashes every line of a wordlist, which is a dictionary attack in one step.
      if (args.includes("--lines")) {
        const words = from(args.find((a) => a !== "--lines")).filter(Boolean);
        return Promise.all(words.map(async (w) => `${await sha256(w)}  ${w}`));
      }
      return [`${await sha256(from(rest[0]).join("\n"))}  ${rest[0] ?? "-"}`];
    }
    default:
      throw new ToolError(`${cmd}: command not found`);
  }
}

export async function runPipeline(line: string, files: Record<string, string>): Promise<string[]> {
  let out: string[] | null = null;
  try {
    for (const stage of parse(line)) {
      if (!stage.length) return ["syntax error near unexpected token `|'"];
      out = await run(stage, out, files);
    }
  } catch (err) {
    if (err instanceof ToolError) return [err.message];
    throw err;
  }
  return out ?? [];
}
