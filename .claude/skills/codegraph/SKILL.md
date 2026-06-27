---
name: codegraph
description: Use the local CodeGraph semantic index to locate symbols, definitions, callers, and architecture in THIS repo instead of grep/read sweeps. Use first when you need to find where something is defined, what calls it, or how a subsystem fits together — it returns file:line + signatures in one call, cutting token usage.
---

# CodeGraph — truy vấn trước, đọc file sau

Dự án này đã có index ngữ nghĩa CodeGraph (`.codegraph/codegraph.db`, tree-sitter
+ SQLite FTS5). Mục tiêu: **giảm token mỗi phiên** bằng cách thay vòng lặp
grep → read nhiều file bằng 1 truy vấn trả về `file:line` + chữ ký.

## Khi nào dùng (ưu tiên TRƯỚC Grep/Read)

- Tìm nơi định nghĩa 1 symbol (hàm/class/biến/hằng).
- Tìm cái gì gọi 1 hàm (callers / impact analysis).
- Hỏi kiến trúc / "phần X nằm ở đâu, luồng Y chạy thế nào".

## Cách dùng

**Qua MCP (ưu tiên — Claude Code tự có tool sau khi nạp `.mcp.json`):**
- `codegraph_explore` — trả lời gần như mọi câu hỏi cấu trúc trong 1 lượt.
- `codegraph_query` — tìm symbol theo tên.
- `codegraph_callers` — ai gọi hàm này.

**Qua CLI (fallback nếu MCP chưa nạp trong phiên hiện tại):**
```bash
codegraph explore "luồng đổi ngôn ngữ chạy thế nào"
codegraph query setLocale
codegraph callers setLocale
```

## Quy tắc

1. Cần định vị code → **hỏi CodeGraph trước**. Chỉ `Read` đúng `file:line` nó trả về.
2. Chỉ quay lại Grep/Read diện rộng khi CodeGraph không đủ (vd nội dung không phải code,
   chuỗi literal, file mới chưa kịp sync).
3. Index tự sync khi file đổi; nếu nghi lệch, chạy `codegraph sync` (tăng tốc) hoặc
   `codegraph index --force` (build lại toàn bộ).
4. Đừng commit `.codegraph/` (đã gitignore) — đây là index dựng lại được tại máy.
