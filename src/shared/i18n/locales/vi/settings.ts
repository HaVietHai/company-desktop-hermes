export default {
  title: "Cài đặt",
  sections: {
    hermesAgent: "Tác nhân Hermes",
    appearance: "Giao diện",
    privacy: "Quyền riêng tư",
    credentialPool: "Nhóm thông tin xác thực",
  },
  theme: {
    label: "Chủ đề",
    system: "Hệ thống",
    light: "Sáng",
    dark: "Tối",
  },
  roundedCorners: {
    label: "Bo góc",
    hint: "Tắt để dùng góc vuông trên toàn ứng dụng",
  },
  font: {
    label: "Phông chữ",
    manrope: "Manrope",
    system: "Hệ thống",
    hint: "Chọn phông chữ giao diện",
  },
  language: {
    label: "Ngôn ngữ",
    english: "English",
    indonesian: "Bahasa Indonesia",
    japanese: "日本語",
    spanish: "Español",
    chinese: "中文",
    portuguese: "Português",
    turkish: "Türkçe",
    hint: "Chọn ngôn ngữ giao diện",
  },
  analytics: {
    label: "Gửi dữ liệu phân tích sử dụng ẩn danh",
    hint: "Giúp cải thiện Hermes One bằng cách gửi dữ liệu sử dụng ẩn danh, tổng hợp đến dịch vụ phân tích của dự án. Bạn có thể tắt bất cứ lúc nào.",
    disclosure: {
      uuid: "Một mã định danh ngẫu nhiên cho mỗi lần cài đặt, chỉ lưu trên thiết bị này (không có tên, email hay thông tin tài khoản).",
      platform: "Hệ điều hành, phiên bản Electron và phiên bản Node.js của bạn.",
      navigation:
        "Những màn hình bạn truy cập trong ứng dụng (ví dụ Trò chuyện, Phiên, Cài đặt). Không thu thập nội dung trò chuyện, câu lệnh, phản hồi của mô hình hay nội dung tệp.",
      endpoint:
        "Dữ liệu được gửi đến dịch vụ phân tích của Hermes (analytics.hermesone.org). Tính năng ghi lại phiên và tự động ghi nhận lượt xem trang đã được tắt.",
      notCollected:
        "Không bao giờ thu thập: tin nhắn trò chuyện, đường dẫn tệp, Khóa API, cấu hình mô hình, thông tin xác thực tài khoản.",
    },
  },
  notDetected: "Không phát hiện",
  updatedSuccessfully: "Cập nhật thành công!",
  updateSuccess: "Đã cập nhật Hermes thành công.",
  updateFailed: "Cập nhật thất bại.",
  version: "v{{version}}",
  proxyPlaceholder: "vd. socks5://127.0.0.1:1080 hoặc http://proxy:8080",
  modelNamePlaceholder: "vd. anthropic/claude-opus-4.6",
  modelBaseUrlPlaceholder: "http://localhost:1234/v1",
  networkSection: "Mạng",
  forceIpv4: "Buộc dùng IPv4",
  forceIpv4Hint:
    "Tắt IPv6 để khắc phục lỗi hết thời gian kết nối trên một số mạng",
  httpProxy: "HTTP Proxy",
  httpProxyHint:
    "Proxy SOCKS hoặc HTTP cho mọi kết nối đi ra (để trống để tự động phát hiện)",
  saved: "Đã lưu",
  providerHint: "Chọn một nhà cung cấp suy luận, hoặc tự động phát hiện dựa trên Khóa API",
  customProviderHint:
    "Dùng bất kỳ API tương thích OpenAI nào (LM Studio, Ollama, vLLM, v.v.)",
  modelHint: "Tên mô hình mặc định (để trống để dùng mặc định của nhà cung cấp)",
  refreshModels: "Làm mới danh sách mô hình",
  discoveringModels: "Đang tải các mô hình khả dụng…",
  discoveredCount: "{{count}} mô hình khả dụng — bắt đầu gõ để lọc",
  discoveryNoKey:
    "Đặt Khóa API của nhà cung cấp này trong .env để tải danh sách mô hình khả dụng",
  discoveryError:
    "Không thể truy cập danh sách mô hình của nhà cung cấp — bạn vẫn có thể gõ tên mô hình",
  customBaseUrlHint: "Điểm cuối API tương thích OpenAI",
  compatApiKeyHint:
    "Lưu dưới dạng {{envVar}} — bắt buộc cho điểm cuối từ xa, tùy chọn cho localhost.",
  poolHint:
    "Thêm nhiều Khóa API cho cùng một nhà cung cấp để tự động xoay vòng và cân bằng tải. Hermes sẽ luân phiên qua chúng.",
  add: "Thêm",
  remove: "Gỡ bỏ",
  keyLabel: "Khóa",
  empty: "(trống)",
  dataSection: "Dữ liệu",
  dataHint:
    "Xuất hoặc nhập cấu hình, phiên, kỹ năng và bộ nhớ Hermes của bạn.",
  backingUp: "Đang sao lưu...",
  exportBackup: "Xuất bản sao lưu",
  importing: "Đang nhập...",
  importBackup: "Nhập bản sao lưu",
  logsSection: "Nhật ký",
  refresh: "Làm mới",
  emptyLog: "(trống)",
  updating: "Đang cập nhật...",
  updateEngine: "Cập nhật engine",
  latestVersion: "Đã là phiên bản mới nhất",
  autoUpgradeDesktop: "Tự động nâng cấp ứng dụng desktop",
  autoUpgradeDesktopHint:
    "Tự động tải các bản phát hành Hermes One mới từ GitHub khi ứng dụng khởi động. Tắt tùy chọn này để hiển thị nút nâng cấp lúc khởi động mà không tải về cho đến khi bạn nhấn vào.",
  runningDiagnosis: "Đang chẩn đoán...",
  runDiagnosis: "Chạy chẩn đoán",
  running: "Đang chạy...",
  debugDump: "Kết xuất gỡ lỗi",
  migrationDetected: "Phát hiện bản cài đặt OpenClaw",
  migrationDesc:
    "Đã tìm thấy OpenClaw tại <code>{{path}}</code>. Bạn có thể di chuyển cấu hình, Khóa API, phiên và kỹ năng sang Hermes.",
  migrationDismiss: "Không hiển thị lại",
  migrating: "Đang di chuyển...",
  migrateToHermes: "Di chuyển sang Hermes",
  skip: "Bỏ qua",
  appearanceHint: "Chọn giao diện ưa thích của bạn",
  apiKeyPlaceholder: "Khóa API",
  labelPlaceholder: "Nhãn ({{optional}})",
  connectionSection: "Kết nối",
  modeLocal: "Cục bộ",
  modeRemote: "Từ xa",
  modeLocalHint: "Dùng Hermes đã cài trên thiết bị này",
  modeRemoteHint: "Kết nối đến một máy chủ API Hermes trên mạng hoặc đám mây của bạn",
  remoteUrl: "URL từ xa",
  remoteUrlHint:
    "URL máy chủ API Hermes (phải có /health và /v1/chat/completions)",
  remoteApiKey: "Khóa API",
  remoteApiKeyHint:
    "Khớp với API_SERVER_KEY trên máy chủ từ xa. Để trống nếu máy chủ chấp nhận yêu cầu không xác thực.",
  testingConnection: "Đang kiểm tra...",
  testConnection: "Kiểm tra kết nối",
  save: "Lưu",
  serverConfigTitle: "Cấu hình máy chủ",
  serverConfigHint:
    "Bạn đang kết nối đến một máy chủ Hermes từ xa. Việc chọn mô hình, Khóa API của nhà cung cấp và thông tin xác thực được quản lý trên <code>~/.hermes/.env</code> và <code>config.yaml</code> của máy chủ. Hãy chỉnh sửa chúng trên máy chủ (vd. <code>docker exec -it hermes vi /opt/data/.env</code>) và khởi động lại container.",
  connectionMode: "Chế độ",
  switchedToLocal: "Đã chuyển sang chế độ cục bộ",

  // Community
  communityTitle: "Cộng đồng",
  communityHint:
    "Tham gia kênh Discord của chúng tôi để đặt câu hỏi, báo lỗi và trò chuyện với những người dùng Hermes khác.",
  joinDiscord: "Tham gia kênh Discord",

  // SSH & Server Config
  modeSsh: "Đường hầm SSH",
  modeSshHint:
    "Tạo đường hầm đến một Hermes từ xa qua SSH — không cần mở cổng hay Khóa API.",
  sessionDisabledTitle: "Lịch sử phiên đã bị tắt — chưa đặt API_SERVER_KEY",
  sessionDisabledDesc:
    "Nếu không có khóa máy chủ API, cổng kết nối không thể xác thực các yêu cầu tiếp tục phiên. Tin nhắn vẫn được gửi, nhưng lịch sử cuộc trò chuyện sẽ không được giữ lại sau mỗi lần khởi động lại.",
  generateKey: "Tạo & lưu khóa giúp tôi",
  generating: "Đang tạo…",
  remoteEnvTitle: "Đặt API_SERVER_KEY trên máy chủ từ xa",
  remoteEnvSshDesc:
    "Chế độ SSH: thêm API_SERVER_KEY=<khóa-của-bạn> vào ~/.hermes/profiles/<profile>/.env trên máy chủ từ xa, rồi khởi động lại cổng kết nối ở đó.",
  remoteEnvDesc:
    "Chế độ từ xa: thêm API_SERVER_KEY=<khóa-của-bạn> vào tệp .env trên máy chủ Hermes từ xa của bạn, rồi khởi động lại cổng kết nối.",
  sshHost: "Máy chủ SSH",
  sshPort: "Cổng SSH",
  sshUsername: "Tên người dùng",
  sshKeyPath: "Đường dẫn khóa riêng",
  sshKeyPathOptional: "(tùy chọn, mặc định là ~/.ssh/id_rsa)",
  sshRemotePort: "Cổng Hermes từ xa",
  sshRemotePortDefault: "(mặc định 8642)",
  sshHint:
    "Hãy đảm bảo bạn có thể chạy ssh {{cmd}} mà không bị hỏi mật khẩu. Lần kết nối đầu tiên sẽ tin cậy khóa máy chủ và lưu vào ~/.ssh/known_hosts; SSH sẽ từ chối kết nối nếu khóa đó thay đổi về sau.",
  sshHintWelcome:
    "Dùng SSH của hệ thống. Hãy đảm bảo bạn đã có thể chạy ssh {{cmd}} mà không bị hỏi mật khẩu.",
  testingSsh: "Đang kiểm tra SSH…",
  testSsh: "Kiểm tra kết nối SSH",
  connectSsh: "Kết nối qua SSH",
  sshTitle: "Kết nối qua SSH",
  sshSubtitle:
    "Tạo đường hầm đến một Hermes từ xa qua SSH — không cần mở cổng hay Khóa API.",
  sshHostPlaceholder: "192.168.1.100 hoặc myserver.local",
  sshUsernamePlaceholder: "hermes",
  sshErrorRequired: "Cần nhập máy chủ và tên người dùng.",
  sshErrorConnection:
    "Không thể kết nối qua SSH hoặc truy cập Hermes trên máy từ xa. Hãy đảm bảo:\n• Khóa SSH đúng (hoặc ~/.ssh/id_rsa mặc định hoạt động)\n• Cổng kết nối Hermes đang chạy trên máy từ xa\n• Cổng từ xa đúng (mặc định 8642)",
  sshErrorFailed: "Kiểm tra kết nối SSH thất bại: {{msg}}",
  sshErrorFailedSimple: "Kiểm tra kết nối SSH thất bại.",
  remoteErrorUrl: "Vui lòng nhập một URL.",
  remoteErrorConnection:
    "Không thể truy cập Hermes tại URL này. Hãy kiểm tra URL và Khóa API.\n\nĐể trống khóa nếu máy chủ chấp nhận yêu cầu không xác thực (vd. qua đường hầm SSH đến localhost).",
  remoteErrorFailed: "Kiểm tra kết nối thất bại.",
  sshSuccess: "Đã kết nối đường hầm SSH!",
  sshErrorRequiredSimple: "Cần nhập máy chủ và tên người dùng",
  remoteSuccess: "Kết nối thành công!",
  remoteErrorRequiredSimple: "Vui lòng nhập một URL",
  remoteErrorFailedSimple: "Không thể truy cập máy chủ",
  apiGenerated: "Đã tạo Khóa API — cổng kết nối đang khởi động lại…",
} as const;
