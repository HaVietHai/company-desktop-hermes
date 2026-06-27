# Kế hoạch chi tiết — Phòng Họp / Văn phòng ảo nối mạng (Hermes One)

> Bản thiết kế đã KHÓA sau nhiều vòng brainstorm. Dùng làm tài liệu tham chiếu
> khi triển khai từng pha. Cập nhật: 2026-06-27.

## 0. Triết lý & quyết định đã khóa
- **Fractal org:** mỗi người vừa là **thành viên** ở Phòng Họp, vừa là **CEO**
  của Văn phòng riêng (có sub-agent làm song song).
- **Hai không gian:** **Văn phòng** (cục bộ, GIỮ NGUYÊN) + **Phòng Họp** (TRANG
  MỚI, 3D, nối mạng).
- **On-prem:** **máy sếp = Office Hub** (server chung). **KHÔNG VPS, không cloud
  bắt buộc.** Cài tay theo từng doanh nghiệp (bespoke).
- **Bảo mật nền tảng:** *Quyền ở SERVER (hub), client chỉ hiển thị* — không tin
  client, không cho tự nâng quyền.
- **Điều khiển 3D:** **WASD.**
- **Thứ tự:** lõi-chức-năng TRƯỚC, nhân vật/animation (art) polish SAU.
- **Hướng art:** quyết định sau, khi tới sub-phase art.

## 1. Kiến trúc tổng thể
- **Hub-and-spoke + presence/command relay.** Office Hub (WebSocket) chạy trên
  máy sếp.
- **Client kết nối RA hub** (vượt NAT/firewall dễ), đăng ký + heartbeat, nghe
  lệnh dành cho mình, thực thi cục bộ.
- **Hub-address-agnostic:** app chỉ cần **một địa chỉ hub cấu hình được** — LAN
  IP / tên DDNS / **IP ảo Mesh VPN**. Cùng một app chạy cả 3.

## 2. Mạng & khả năng kết nối
| Kịch bản | Giải pháp |
|---|---|
| Cùng 1 LAN | Địa chỉ IP riêng của hub trực tiếp |
| **Khác ISP (FPT/Viettel), IP động** | **🥇 Mesh VPN (Tailscale/ZeroTier/WireGuard)** — IP ảo cố định, xuyên NAT, mã hoá. Dùng dịch vụ điều phối miễn phí của hãng (KHÔNG phải VPS của ta) |
| Không cài VPN | 🥈 DDNS + mở cổng router + token + TLS |

## 3. Xác thực & gia nhập (enrollment)
- **Mã mời 1 lần (single-use enrollment token):** sếp tạo MÃ ngắn (hạn ~10 phút,
  dùng 1 lần, tùy chọn gắn sẵn vai trò) → nhân viên nhập (địa chỉ hub + mã) →
  hub cấp **member token (đã KÝ)** cho máy đó → **huỷ mã ngay**.
- Lần sau máy dùng member token, không cần mã lại.
- **KHÔNG dùng khớp-IP làm cổng bảo mật** (IP động + đa-ISP làm nó gãy).

## 4. Vai trò & phân quyền (RBAC 3 cấp)
| Cấp | Quyền |
|---|---|
| **CEO/Owner** (chủ hub) | Toàn quyền: gán role, giao việc, cấp skill, khoá/kick, xem hết tiến độ + audit |
| **Lead/Manager** | Quyền GIỚI HẠN trên **đội con của mình** (CEO ủy quyền): giao việc + xem tiến độ nhóm |
| **Member** | Nhận việc/skill, làm việc; không quản trị |
- **Thực thi ở hub:** mọi lệnh nhạy cảm → kiểm member token → tra vai trò THẬT
  hub đã gán. Sửa client chỉ giả được UI, **vô quyền**.
- Hardening: token ký (chống giả role), re-check mỗi lệnh, **kick/thu hồi token**,
  **audit log**.

## 5. Mô hình dữ liệu (trên Hub)
```
Member   { id, displayName, role, machine, status, position(x,y,z),
           capabilities[], tokenId, online }
InviteCode { code, role?, expiresAt, used:false }
Task     { id, title, assignees[], status, progress%, ownerLead }   // Kanban dùng chung
SkillGrant { id, from(CEO/Lead), to(member), skill, status:pending|accepted|rejected, reason }
AuditLog { ts, actor, action, target }
```

## 6. Các luồng nghiệp vụ
### 6.1 Gia nhập
Sếp tạo mã (gắn role tùy chọn) → nhân viên nhập → máy tự gửi thông tin → **tự
hiện trong trang "Nhân sự/Roster"** của sếp (auto-điền, không nhập tay) → sếp
gán/thăng vai trò 1-click.

### 6.2 Giao việc phân cấp (task cascade)
```
CEO/Lead gán task ──▶ Member E
                       │ (E = CEO office riêng)
                       ├─ Hermes DELEGATION tự chia nhỏ (native)
                       ├─▶ sub-agent 1 ┐
                       ├─▶ sub-agent 2 ┼ làm song song
                       └─▶ sub-agent 3 ┘
                       ▼ tổng hợp → báo tiến độ/kết quả lên Phòng Họp
```
Tái dùng **Kanban** (`assignee`/`profile`) làm bảng việc chung trên hub.

### 6.3 Cấp skill + agent tự thẩm định (capability negotiation)
```
CEO cấp Skill X cho agent E → trạng thái "ĐỀ XUẤT" (CHƯA cài)
   ▼ Hermes core của E đánh giá (đọc SKILL.md + ngữ cảnh việc → LLM chấm, tùy chọn chạy thử)
   ▼ ✅ NHẬN (installSkill) / ❌ LOẠI (bỏ) + lý do  →  báo lại CEO
```

### 6.4 Tiến độ (sếp xem từng người)
Member báo tiến độ task lên hub → **Supervisor dashboard** ở Phòng Họp: theo
người → task → trạng thái + % + hoạt động sub-agent, realtime (WS).

### 6.5 Khoá / kick
CEO thu hồi token hoặc đánh dấu member bị khoá → client chặn tham gia.

## 7. Trải nghiệm 3D (Phòng Họp)
- **Nền tảng có sẵn:** React Three Fiber + Three.js, `office3d/` (`RiggedCharacter`,
  `avatars/`, `AgentsLayer`, `OfficeShell`). → MỞ RỘNG, không làm lại.
- **Avatar:** mỗi member = 1 nhân vật (từ roster), **WASD** điều khiển avatar của
  mình, **đồng bộ vị trí realtime** qua hub (dữ liệu nhẹ, ~11 người vô tư).
- **Tương tác vật thể:** bảng việc = **hotspot raycast** → bấm → mở **panel
  React qua drei `<Html>`** (bảng trắng + giấy nhớ tên từng người → bấm giấy → việc).
- **Phân quyền bảng (quan trọng):** bảng KHÔNG tự lọc ở client. **Hub trả về
  đúng task mà token người bấm là `assignee`** (gồm task giao chung cho nhiều
  người). Người khác không nằm trong assignee → không thấy, dù hack client.
- **"Nội dung bảng" là UI 2D thường** → DỄ. Phần 3D chỉ là avatar + di chuyển +
  điểm-bấm.

## 8. Tận dụng primitive có sẵn (~70%)
| Cần | Dùng |
|---|---|
| Sub-agent song song | **Hermes Delegation** (native) + profiles + Classes |
| Phối nhiều model | **MoA** (native) |
| Giao việc | **Kanban** (`assignee`/`profile`) |
| Realtime | **ws** |
| CEO theo ngữ cảnh | **Vai trò CEO** (đã làm Phase 3) |
| Nhận/loại skill | `installSkill`/`uninstallSkill` |
| Phòng 3D + nhân vật | `office3d/` (R3F/three) |
| Kết nối máy khác | remote/SSH (đã có) |

## 9. Kế hoạch phân pha (verify mỗi pha)
```
Pha 0 — Scaffolding: khung Office Hub (WS) + cấu hình "địa chỉ hub".
        verify: client kết nối được tới hub, ping/pong.

Pha 1 — Phòng Họp 3D + Hiện diện + Enrollment [MVP "wow"]:
        Hub roster + mã mời→member token + trang Nhân sự tự điền;
        Phòng Họp 3D vẽ avatar mọi người ONLINE (tái dùng office3d).
        verify: 2+ máy LAN cùng thấy nhau (có mặt) trong Phòng Họp 3D.

Pha 1.5 — Di chuyển: WASD điều khiển avatar + đồng bộ vị trí realtime.
        verify: máy A di chuyển → máy B thấy A đi realtime.

Pha 2 — Giao việc + Bảng việc 3D + Tiến độ:
        Kanban chung; CEO/Lead gán task → member nhận → Delegation sinh sub-agent
        làm song song; bấm BẢNG → panel việc theo người (ACL); dashboard tiến độ.
        verify: task của CEO được member chia cho sub-agent; bảng chỉ hiện việc
        của người bấm (+ việc chung); sếp thấy % từng người.

Pha 3 — Cấp skill + tự thẩm định + RBAC:
        CEO/Lead cấp skill → pending → agent đánh giá → nhận/loại + lý do;
        Lead quản đội con (quyền giới hạn); audit log; kick/thu hồi token.
        verify: skill hữu ích→nhận, vô dụng→từ chối; Lead chỉ quản nhóm mình.

Pha 4 — Đa-mạng & vận hành:
        hướng dẫn Mesh VPN/DDNS; chịu lỗi khi member offline; gói cài bespoke.
        verify: sếp FPT + nhân viên Viettel vẫn vào chung phòng qua VPN.

Pha ART (SONG SONG, làm dần — không chặn lõi):
        chọn hướng art → thay nhân vật/animation xịn (Ready Player Me + Mixamo).
        verify: avatar có walk/idle mượt; mỗi người 1 nhân vật riêng.
```

## 10. Đóng gói & triển khai
- **Một .exe duy nhất** (electron-builder) cho mọi máy; khác nhau chỉ ở
  **cấu hình/vai trò** (máy sếp host hub; nhân viên join).
- **Đấu Hermes:** qua **flow cài sẵn** của HermesOne (lần đầu tự cài Hermes
  Agent ~2 GB, cần Internet 1 lần/máy).
- **Đa-ISP:** cài thêm **client Mesh VPN** (1 lần, ngoài .exe của ta).
- **KHÔNG VPS.** (Tương lai: nếu máy sếp không bật 24/7 → tách hub sang 1 Mini PC
  luôn-bật, vẫn không cần VPS.)

## 11. Rủi ro & giảm thiểu
| Rủi ro | Giảm thiểu |
|---|---|
| Thực thi lệnh xuyên máy (nhạy cảm) | office token + CEO token + **đồng thuận** (accept/reject skill) + audit |
| Máy sếp tắt → phòng offline | dùng trong giờ làm; tương lai tách box luôn-bật |
| Member offline/mạng chập chờn | presence chịu lỗi mềm, tự reconnect |
| Tự nâng quyền | quyền ở server, token ký, re-check, kick |
| Art 3D tốn công | tách track, dùng asset free |

## 12. Nguồn nhân vật + animation FREE (tham chiếu khi tới Pha ART)
Định dạng: **glTF/GLB** (chuẩn three.js). Load: drei `useGLTF` + `useAnimations`.
- **Mixamo** (Adobe, free) — kho animation + auto-rig. *Chuẩn vàng.*
- **Ready Player Me** (free) — avatar cá nhân hoá từng người (GLB) + SDK.
- **Quaternius** (CC0) — nhân vật low-poly đã có animation.
- **Kenney.nl** (CC0) — nhân vật + đồ nội thất/vật dụng văn phòng.
- **Poly Pizza** (CC) · **Sketchfab** (lọc Free+CC+Downloadable) · **itch.io** ·
  **OpenGameArt.org** — kho model/asset.
*(Khi làm Pha ART: lấy link + license cụ thể, hướng dẫn tải → convert GLB → gắn
animation từng bước.)*
