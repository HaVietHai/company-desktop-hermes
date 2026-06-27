#!/usr/bin/env node
// ctx-compress — nén ngữ cảnh LOCAL, zero-dependency, không gọi cloud.
// Mục tiêu: trước khi đọc 1 file lớn (JSON/log/text), nén lại để tốn ít token hơn.
// Dùng:  node .claude/tools/ctx-compress.mjs <file> [--max-array N] [--max-str N]
//                                                  [--head N] [--tail N]
//        cat file | node .claude/tools/ctx-compress.mjs
// In kết quả nén ra stdout; thống kê kích thước ra stderr.

import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const opt = { maxArray: 20, maxStr: 200, head: 40, tail: 20, file: null };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--max-array") opt.maxArray = Number(args[++i]);
  else if (a === "--max-str") opt.maxStr = Number(args[++i]);
  else if (a === "--head") opt.head = Number(args[++i]);
  else if (a === "--tail") opt.tail = Number(args[++i]);
  else if (!a.startsWith("--")) opt.file = a;
}

const raw = opt.file ? readFileSync(opt.file, "utf8") : readFileSync(0, "utf8");

// ---- JSON: rút gọn mảng dài, cắt chuỗi dài, bỏ thụt lề (giữ cấu trúc) ----
function compressJson(value) {
  if (Array.isArray(value)) {
    const kept = value.slice(0, opt.maxArray).map(compressJson);
    if (value.length > opt.maxArray)
      kept.push(`…(+${value.length - opt.maxArray} mục nữa)`);
    return kept;
  }
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = compressJson(v);
    return out;
  }
  if (typeof value === "string" && value.length > opt.maxStr)
    return value.slice(0, opt.maxStr) + `…(+${value.length - opt.maxStr} ký tự)`;
  return value;
}

// ---- Text/log: gộp dòng trùng liên tiếp, gộp dòng trống, lược bớt phần giữa ----
function compressText(text) {
  // bỏ mã màu/escape ANSI (rất hay gặp trong output terminal, tốn token vô ích)
  const clean = text.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "").replace(/\x1b/g, "");
  // tách theo cả \r (progress bar ghi đè dòng bằng carriage return) lẫn \n
  let lines = clean.split(/\r\n|\r|\n/);
  // gộp dòng trùng liên tiếp -> "dòng (×N)"
  const dedup = [];
  for (const line of lines) {
    const last = dedup[dedup.length - 1];
    if (last && last.text === line) last.n++;
    else dedup.push({ text: line, n: 1 });
  }
  lines = dedup.map((d) => (d.n > 1 ? `${d.text}  (×${d.n})` : d.text));
  // gộp nhiều dòng trống liên tiếp thành 1
  lines = lines.filter(
    (l, i) => !(l.trim() === "" && (lines[i - 1] ?? "").trim() === ""),
  );
  // lược phần giữa nếu quá dài
  if (lines.length > opt.head + opt.tail + 10) {
    const omitted = lines.length - opt.head - opt.tail;
    lines = [
      ...lines.slice(0, opt.head),
      `… (lược ${omitted} dòng giữa) …`,
      ...lines.slice(-opt.tail),
    ];
  }
  return lines.join("\n");
}

let output;
let mode;
try {
  output = JSON.stringify(compressJson(JSON.parse(raw)));
  mode = "json";
} catch {
  output = compressText(raw);
  mode = "text";
}

const before = Buffer.byteLength(raw, "utf8");
const after = Buffer.byteLength(output, "utf8");
const pct = before ? Math.round((1 - after / before) * 100) : 0;
process.stderr.write(
  `[ctx-compress:${mode}] ${before} → ${after} bytes (giảm ${pct}%)\n`,
);
process.stdout.write(output + "\n");
