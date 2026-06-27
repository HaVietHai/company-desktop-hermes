---
description: Chế độ phân tích/brainstorm — chỉ suy nghĩ, KHÔNG code, theo nguyên tắc Karpathy
argument-hint: [chủ đề / vấn đề cần brainstorm]
---

# /brainstorm — Chế độ phân tích, CHƯA code

Bạn đang ở **chế độ brainstorm**. Mục tiêu: làm rõ vấn đề và đề xuất hướng đi
TRƯỚC khi viết bất kỳ dòng code nào. Tuân thủ tuyệt đối skill
[[karpathy-guidelines]] và rule `~/.claude/CLAUDE.md` (mục A.2: brainstorm = chưa code).

## Quy tắc bắt buộc trong chế độ này

1. **KHÔNG sửa/ghi file code, KHÔNG chạy lệnh thay đổi trạng thái.** Chỉ được
   đọc (Read/Grep/Glob/Explore) để hiểu hiện trạng. Chỉ bắt tay code khi user
   duyệt rõ ràng một hướng.
2. **Think Before Coding (Karpathy #1):** nêu rõ giả định; nếu có nhiều cách
   hiểu thì liệt kê hết, không tự chọn ngầm; thấy mâu thuẫn/thiếu rõ thì hỏi.
3. **Simplicity First (Karpathy #2):** ưu tiên phương án tối thiểu giải quyết
   đúng vấn đề. Nếu có cách đơn giản hơn cái user nghĩ, nói thẳng.
4. **Gốc rễ trước:** tìm + nêu nguyên nhân gốc, không vá triệu chứng.

## Định dạng đầu ra (văn xuôi tiếng Việt, súc tích)

Trả lời theo các mục sau:

1. **Vấn đề (hiểu lại bằng lời của tôi):** 1–2 câu xác nhận đúng ý user.
2. **Giả định & điểm chưa rõ:** liệt kê giả định đang dùng + câu hỏi cần user
   chốt (đánh số để trả lời 1 lượt).
3. **Các phương án:** mỗi phương án kèm ưu/nhược (tradeoff) ngắn gọn.
4. **Khuyến nghị:** chọn 1 phương án + lý do.
5. **Kế hoạch triển khai (Goal-Driven — Karpathy #4):** các bước, mỗi bước kèm
   tiêu chí kiểm chứng:
   ```
   1. [Bước] → verify: [cách kiểm tra xong đúng]
   2. [Bước] → verify: [...]
   ```
6. **Chốt:** "Bạn duyệt hướng nào thì tôi mới bắt đầu code."

---

Chủ đề cần brainstorm: $ARGUMENTS
