export default {
  title: "Tình trạng cấu hình",
  description:
    "Kiểm tra cấu hình của desktop (biến môi trường, config.yaml, mô hình). Phát hiện các điểm không nhất quán thường khiến trò chuyện thất bại, kèm sửa nhanh một chạm ở những chỗ an toàn để tự động áp dụng.",
  rerun: "Chạy kiểm tra lại",
  allGood: "Không phát hiện vấn đề nào. Cấu hình của bạn trông nhất quán.",
  banner: {
    lead: "Phát hiện vấn đề cấu hình:",
    errors: "{{count}} lỗi",
    warnings: "{{count}} cảnh báo",
    infos: "{{count}} ghi chú",
    showDetails: "Xem chi tiết",
  },
  apiKeyBanner: {
    lead: "Chưa đặt Khóa API máy chủ — trò chuyện sẽ thất bại.",
    setNow: "ĐẶT NGAY",
  },
  apiKeyModal: {
    title: "Đặt Khóa API máy chủ",
    description:
      "API_SERVER_KEY là bắt buộc để cổng kết nối Hermes xác thực yêu cầu. Hãy đặt ngay để bật trò chuyện. Nếu bạn lưu bí mật trong vault (KeePassXC, Bitwarden, v.v.) và `secrets.provider` của Hermes đã trỏ tới đó, bạn có thể bỏ qua cảnh báo này — nhà cung cấp sẽ cấp khóa trực tiếp.",
    label: "Khóa API máy chủ",
    placeholder: "sk-… hoặc bí mật bất kỳ",
    autoGenerate: "Tự sinh",
    hint: "Bạn có thể dán khóa của riêng mình hoặc sinh một UUID ngẫu nhiên.",
  },
  fix: {
    apply: "Áp dụng sửa",
    running: "Đang áp dụng…",
    success: "Đã áp dụng sửa.",
    failure: "Sửa thất bại.",
  },
};
