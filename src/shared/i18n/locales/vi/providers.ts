export default {
  title: "Nhà cung cấp",
  subtitle: "Cấu hình nhà cung cấp LLM, khóa API và nhóm thông tin xác thực",
  oauth: {
    sectionTitle: "Gói thuê bao / OAuth",
    sectionHint:
      "Đăng nhập bằng gói thuê bao của nhà cung cấp thay vì khóa API. Việc cấp quyền diễn ra trên trình duyệt của bạn.",
    signIn: "Đăng nhập",
    runningHint: "Làm theo các bước dưới đây để hoàn tất đăng nhập.",
    successHint: "Đăng nhập thành công. Bây giờ bạn có thể chọn nhà cung cấp này.",
    failed: "Đăng nhập thất bại.",
    codexDesc: "Dùng gói ChatGPT Codex của bạn",
    xaiDesc: "Dùng gói thuê bao xAI Grok của bạn",
    qwenDesc: "Dùng gói thuê bao Qwen của bạn",
    geminiDesc: "Dùng gói Google AI Pro / Gemini của bạn",
    minimaxDesc: "Dùng gói thuê bao MiniMax của bạn",
    nousDesc: "Đăng nhập bằng gói thuê bao Nous Portal của bạn",
  },
} as const;
