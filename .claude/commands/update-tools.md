---
description: Cập nhật & đồng bộ các tool dev hỗ trợ giảm token (CodeGraph, Headroom)
---

# /update-tools — Kéo bản mới nhất + đồng bộ index

Cập nhật các công cụ giảm-token đã tích hợp, rồi đồng bộ lại index của repo.
Chạy lần lượt và BÁO CÁO kết quả (phiên bản trước → sau), không tự ý cài thêm gì khác.

## Các bước

1. **CodeGraph — kiểm tra bản mới:**
   ```bash
   codegraph upgrade --check
   ```
   Nếu có bản mới thì cập nhật tại chỗ:
   ```bash
   codegraph upgrade
   ```
   → verify: `codegraph --version` đổi (hoặc báo "đã mới nhất").

2. **Đồng bộ index repo** (sau khi code thay đổi nhiều):
   ```bash
   codegraph sync
   ```
   → verify: `codegraph status` báo "Index is up to date".

3. **token-saver** — helper nén local (`.claude/tools/ctx-compress.mjs`) là code
   thuần, KHÔNG có bản ngoài để kéo. Bỏ qua bước cập nhật cho nó.

## Lưu ý
- Headroom KHÔNG được tích hợp ở đây: bản Python không build được (thiếu Rust/MSVC
  toolchain), bản npm là dịch vụ cloud cần API key (lộ context). Đã thay bằng
  helper local trong skill `token-saver`. Đừng tự cài lại Headroom trừ khi người
  dùng yêu cầu rõ.
- Sau khi nâng cấp MCP server (CodeGraph), cần khởi động lại phiên Claude Code để
  nạp lại tool.
- Báo rõ phiên bản trước/sau để người dùng biết đã đổi gì.
