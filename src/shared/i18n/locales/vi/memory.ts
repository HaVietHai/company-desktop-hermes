export default {
  title: "Bộ nhớ",
  subtitle:
    "Những gì Hermes ghi nhớ về bạn và môi trường của bạn qua các phiên làm việc.",
  sessions: "Phiên",
  messages: "Tin nhắn",
  memories: "Ký ức",
  providersTitle: "Nhà cung cấp",
  agentMemory: "Bộ nhớ Agent",
  userProfile: "Hồ sơ người dùng",
  entries: "{{count}} mục",
  addMemory: "Thêm ký ức",
  loadFailed: "Không thể tải bộ nhớ",
  addFailed: "Không thể thêm mục",
  updateFailed: "Không thể cập nhật mục",
  saveFailed: "Không thể lưu",
  entriesPlaceholder:
    "ví dụ: Người dùng thích TypeScript hơn JavaScript. Luôn dùng strict mode.",
  userProfilePlaceholder:
    "ví dụ: Tên: Alex. Lập trình viên cấp cao. Thích câu trả lời ngắn gọn. Dùng macOS với zsh. Múi giờ: PST.",
  noProvidersFound: "Không tìm thấy nhà cung cấp bộ nhớ nào trong bản cài đặt này.",
  openProviderWebsite: "Mở website nhà cung cấp",
  noMemoriesYet:
    "Chưa có ký ức nào. Hermes sẽ lưu các thông tin quan trọng khi bạn trò chuyện.",
  noMemoryEntries: "Chưa có mục bộ nhớ nào.",
  noToolsetsFound: "Không tìm thấy bộ công cụ nào.",
  addManuallyHint: "Bạn cũng có thể thêm ký ức thủ công bằng nút phía trên.",
  userProfileHint:
    "Hãy cho Hermes biết về bạn — tên, vai trò, sở thích, phong cách giao tiếp.",
  providersHint:
    "Các nhà cung cấp bộ nhớ gắn thêm mang lại cho Hermes bộ nhớ dài hạn nâng cao. Bộ nhớ tích hợp sẵn (phía trên) luôn hoạt động song song với nhà cung cấp đã chọn.",
  providersHintActive: "Đang hoạt động: <strong>{{provider}}</strong>",
  providersHintInactive: "Không có nhà cung cấp bên ngoài nào hoạt động — chỉ dùng bộ nhớ tích hợp sẵn.",
  enterEnvKey: "Nhập {{key}}",
  chars: "{{count}} ký tự",
  cancel: "Hủy",
  save: "Lưu",
  edit: "Sửa",
  deleteConfirm: "Xóa?",
  yes: "Có",
  no: "Không",
  saveProfile: "Lưu hồ sơ",
  active: "Đang hoạt động",
  deactivate: "Tắt kích hoạt",
  activating: "Đang kích hoạt...",
  activate: "Kích hoạt",
  providers: {
    honcho:
      "Mô hình hóa người dùng xuyên phiên gốc AI với hỏi-đáp biện chứng và tìm kiếm ngữ nghĩa",
    hindsight:
      "Bộ nhớ dài hạn với đồ thị tri thức và truy xuất đa chiến lược",
    mem0: "Trích xuất sự kiện bằng LLM phía máy chủ với tìm kiếm ngữ nghĩa và tự động loại trùng",
    retaindb: "API bộ nhớ đám mây với tìm kiếm lai và 7 loại bộ nhớ",
    supermemory:
      "Bộ nhớ dài hạn ngữ nghĩa với gợi nhớ hồ sơ và trích xuất thực thể",
    holographic:
      "Kho lưu sự kiện SQLite cục bộ với tìm kiếm FTS5 và chấm điểm tin cậy (không cần Khóa API)",
    openviking:
      "Bộ nhớ quản lý theo phiên với truy xuất phân tầng và duyệt tri thức",
    byterover: "Cây tri thức bền vững với truy xuất phân tầng qua brv CLI",
  },
} as const;
