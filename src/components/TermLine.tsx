// 兩個終端機(遊戲內與首頁)共用的輸出上色:指令、狀態列、標頭、錯誤、分析提示。
export const PROMPT = "student@vins:~$";

function tone(line: string) {
  if (line.startsWith(PROMPT) || line.startsWith("sqlite>")) return "text-white font-bold";
  const status = /^HTTP\/1\.1 (\d)/.exec(line);
  if (status) return status[1] === "2" ? "text-[#5ee6a8] font-bold" : status[1] === "4" ? "text-[#ffc857] font-bold" : "text-[#ff6b81] font-bold";
  if (/^[a-z][a-z-]*: /.test(line) && !line.startsWith("curl:")) return "text-[#7cc8ff]";
  if (/^(curl:|Error:|sqlite3: Error)|command not found|No such file/.test(line)) return "text-[#ff6b81]";
  if (line.startsWith("[分析]")) return "mt-1 border-l-2 border-[#ffc857] pl-2 text-[#ffe3a6]";
  if (line.startsWith("#") || /^[A-Z]{4,}$/.test(line)) return "text-[#9fc3ff] font-bold";
  return "";
}

export default function TermLine({ line }: { line: string }) {
  if (line.startsWith(PROMPT)) {
    return (
      <div className="whitespace-pre-wrap break-all">
        <span className="text-[#5ee6a8]">student@vins</span>
        <span className="text-[#7a8094]">:</span>
        <span className="text-[#7cc8ff]">~</span>
        <span className="text-[#7a8094]">$</span>
        <span className="text-white font-bold">{line.slice(PROMPT.length)}</span>
      </div>
    );
  }
  return <div className={`whitespace-pre-wrap break-all ${tone(line)}`}>{line || " "}</div>;
}
