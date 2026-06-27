# Hermes One — Ghi chú công việc (handoff)

> Cập nhật: 2026-06-26 (cuối ngày).
> **QUAN TRỌNG: code nguồn còn nguyên vẹn, KHÔNG mất gì.** Mọi thay đổi đang ở
> working tree (chưa commit). Việc "bấm Cập nhật làm mất code" chỉ là **app đã
> cài bị auto-updater tải bản gốc v0.7.0 đè lên** — nguồn không bị đụng.

## ⚠️ Sự cố hôm nay
- Bấm **Cập nhật** trong app → `electron-updater` tải release `v0.7.0` từ GitHub
  (`fathah/hermes-desktop`) về **cài đè app đã cài** ở
  `C:\Users\Hai\AppData\Local\Programs\hermes-desktop\`.
- Hậu quả: **app đang chạy mất các tính năng của chúng ta**, NHƯNG code nguồn
  (`d:\hermes-desktop\src`) **vẫn đầy đủ**.

## ✅ Cách khôi phục (rất nhanh — KHÔNG phải code lại)
1. (Khuyến nghị) **Commit local** để bảo vệ (xem mục dưới).
2. Build lại + cài đè:
   ```
   npm run build:win
   # rồi chạy: dist\hermes-desktop-0.7.0-setup.exe
   ```
3. **Tắt/ô hiệu hoá auto-updater** để khỏi bị đè lần nữa (xem "Việc cần làm").

## 🔒 Bảo vệ công việc — nên COMMIT LOCAL ngay
Toàn bộ ~1 ngày làm việc đang **chưa commit**. Nếu lỡ có lệnh git reset/checkout
là mất sạch. Nên tạo 1 commit local (KHÔNG push) để chốt an toàn. Nhánh hiện tại:
`main`.

## 📦 Đã làm trong phiên (tất cả đang ở working tree)
1. **Lệnh `/brainstorm`** + skill **karpathy-guidelines** (`.claude/`).
2. **Tiếng Việt (vi)** — dịch đủ 23 file `src/shared/i18n/locales/vi/` + đấu nối
   (`config.ts`, `types.ts`, `index.ts`, `Settings.tsx` tên "Tiếng Việt") +
   test parity en↔vi.
3. **Build Windows + shortcut Desktop** (`build:win`; workaround winCodeSign
   symlink: giải nén tay loại thư mục `darwin` vào cache electron-builder).
4. **CodeGraph** (tool giảm token): `.mcp.json`, skill `.claude/skills/codegraph`,
   lệnh `/update-tools`, skill **token-saver** + helper
   `.claude/tools/ctx-compress.mjs`. (Headroom bỏ — Python không build được/
   npm là cloud cần API key.)
5. **Bộ lọc nhóm ở tab Kỹ năng**: `src/renderer/src/screens/Skills/skillGroups.ts`
   + `Skills.tsx` + i18n (8 nhóm).
6. **Tên agent có dấu**: `src/shared/profileSlug.ts` (+ test), `profile-meta.ts`
   (`displayName`), `profiles.ts`, IPC `set-profile-display-name`, preload,
   hiển thị ở Agents/ProfileSwitcher/ProfileModal/office3d, CSS, i18n.
7. **Gán Khả năng cho từng agent**: mục "Khả năng" trong ProfileModal nhúng
   `<Tools profile=... />`.
8. **Chức nghiệp (Class)**: `src/shared/agentClass.ts`, `src/main/classes.ts`
   (+ `classes.test.ts`), IPC (list/save/delete/apply), preload,
   `src/renderer/src/components/classes/ClassesModal.tsx`, nút "Chức nghiệp" ở
   màn Hồ sơ, i18n, CSS. (Đã fix modal trong suốt — thiếu nền `.classes-modal`.)
9. **Nút xoá agent** trên card (ẩn khi còn 1 agent, `default` không xoá). Đã fix
   xung đột CSS: xoá block orphan `.agents-card-delete` cũ; gói 2 nút vào
   `.agents-card-actions` (flex ngang hàng).
10. **Vai trò CEO (Phase 3 — Slice 1)**: `src/main/roles.ts` (+ `roles.test.ts`),
    IPC `get-ceo`/`set-ceo`, preload, badge "CEO" trên card, nút bật/tắt trong
    mục Nâng cao của ProfileModal, i18n, CSS.
11. **Fix lỗi xoá agent `[WinError 32]`**: `src/main/profiles.ts` `deleteProfile`
    giờ `closeDbConnection()` (giải phóng state.db) → CLI → `rmSync` có retry
    (dọn lock tạm AV/indexer). Test: `src/main/profiles.delete.test.ts` (unit,
    deterministic) + **Playwright E2E** `scripts/e2e-delete-agent.js`
    (`npm run test:e2e:delete`). E2E launch cần strip `ELECTRON_RUN_AS_NODE` +
    `HERMES_DISABLE_GPU=1`.

**Tình trạng kiểm thử lần cuối:** typecheck ✅ · 1517 test ✅ · E2E ✅ · build+cài ✅.

## 📋 Việc cần làm (mai)
- [ ] **Tắt auto-updater** để không bị đè bản gốc nữa. Updater ở
      `src/main/app/updater.ts` (electron-updater). Cách an toàn: chỉ kiểm tra
      cập nhật khi người dùng chủ động, hoặc tắt hẳn `autoDownload`/check khi
      đang dùng bản build nội bộ. Cân nhắc đổi `version` trong `package.json`
      cao hơn `0.7.0` để updater không coi bản gốc là "mới hơn".
- [ ] Build lại + cài để khôi phục tính năng (mục "Cách khôi phục").
- [ ] (Tuỳ chọn) Commit local toàn bộ công việc.
- [ ] **Phase 3 — Slice 2**: CEO xem TẤT CẢ session (gộp DB đa-profile, gắn nhãn
      chủ sở hữu). Nền tảng roles đã có.
- [ ] **Phase 3 — Slice 3**: xin/cấp phép session giữa các agent (v1 cấp GUI).
- [ ] Model/Provider per-agent UI (IPC `setModelConfig(..., profile)` đã sẵn).
- [ ] Cho Class gói thêm Tools/MCP (hiện mới skill + model + persona).

## Ghi chú môi trường
- Build: `npm run build:win` → `dist\hermes-desktop-0.7.0-setup.exe` (oneClick,
  tự tạo shortcut "Hermes One" trên Desktop).
- Mọi thứ **local, chưa push**.
