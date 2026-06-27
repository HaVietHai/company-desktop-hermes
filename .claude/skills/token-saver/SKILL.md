---
name: token-saver
description: Reduce token usage in this Claude Code session. Compress large files/logs/JSON locally before reading them, and apply read-discipline habits. Use when about to read a big file, a noisy command log, or a large JSON/config, or whenever a session is getting token-heavy.
---

# token-saver — tối ưu token NGAY trong phiên chat

Bộ thói quen + 1 helper local (zero-dependency, không gọi cloud) để giảm token
mỗi phiên. Đây là bản thay thế local cho Headroom — vì Headroom bản Python không
build được trên máy này (thiếu Rust/MSVC toolchain) và bản npm là dịch vụ cloud
cần API key (lộ context). Helper này nén ngay tại máy, riêng tư.

## 1. Helper nén ngữ cảnh: `.claude/tools/ctx-compress.mjs`

Trước khi đọc 1 file LỚN (log nhiều màu, JSON/lock đồ sộ, output dài), nén trước
rồi đọc bản nén — thay vì nuốt nguyên bản vào context.

```bash
# nén 1 file rồi xem (in thống kê giảm bao nhiêu % ra stderr)
node .claude/tools/ctx-compress.mjs path/to/big.json

# nén output của 1 lệnh ồn ào (log có ANSI/progress bar)
some-command 2>&1 | node .claude/tools/ctx-compress.mjs

# tinh chỉnh độ mạnh
node .claude/tools/ctx-compress.mjs big.json --max-array 5 --max-str 80
node .claude/tools/ctx-compress.mjs run.log --head 30 --tail 15
```

Cơ chế: **JSON** → bỏ thụt lề, cắt mảng dài (giữ N mục đầu), cắt chuỗi dài, giữ
nguyên cấu trúc khóa. **Text/log** → bỏ mã màu ANSI, gộp dòng trùng liên tiếp,
lược bớt phần giữa nếu quá dài. Thực đo: log màu 71KB → 2.3KB (−97%);
package-lock.json −25%.

Khi nào dùng: log build/test, dump JSON, file lock, output CLI dài. KHÔNG cần
dùng cho file nhỏ hoặc khi cần đọc chính xác từng dòng.

## 2. Thói quen đọc tiết kiệm (áp dụng mặc định)

- **Định vị code → hỏi [[codegraph]] trước**, chỉ `Read` đúng `file:line` nó trả về
  (đừng quét grep + đọc cả file).
- `Read` file lớn → luôn dùng `offset`/`limit`, đừng đổ cả ngàn dòng.
- Lệnh shell → lọc ngay trong lệnh (`head`, `tail`, `Select-Object -First`,
  `grep`), đừng đổ thô rồi mới đọc.
- Đừng đọc lại file vừa sửa để "kiểm tra" — Edit/Write lỗi sẽ tự báo.
- Tìm diện rộng → giao agent Explore (nhận kết luận, không nhận dump file).

## 3. Cập nhật
Helper là code local, không có "bản mới" để kéo. CodeGraph thì cập nhật qua
`/update-tools`. Xem [[codegraph]].
