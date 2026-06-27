export default {
  title: "Kanban",
  subtitle:
    "Bảng đa agent bền vững cho các nhiệm vụ mà agent có thể tự nhận và hoàn thành.",

  // Header actions
  refresh: "Làm mới",
  refreshTooltip: "Tải lại các bảng và nhiệm vụ từ agent",
  dispatch: "Điều phối",
  dispatchTooltip:
    "Chạy một lượt điều phối — đưa các nhiệm vụ sẵn sàng lên và khởi tạo worker",
  newTask: "Nhiệm vụ mới",
  newTaskTooltip: "Tạo một nhiệm vụ mới trên bảng hiện tại",
  newBoard: "Bảng mới",
  newBoardTooltip: "Tạo một bảng Kanban mới",
  showArchived: "Hiện mục đã lưu trữ",
  hideArchived: "Ẩn mục đã lưu trữ",
  archivedTooltip: "Bật/tắt cột đã lưu trữ",

  // Remote-mode unsupported notice
  remoteUnsupportedTitle:
    "Kanban yêu cầu cài đặt Hermes cục bộ hoặc chế độ SSH tunnel.",
  remoteUnsupportedHint:
    "Chế độ remote thuần (HTTP + Khóa API) hiện chưa hỗ trợ API kanban. Hãy chuyển sang chế độ cục bộ hoặc SSH tunnel trong Cài đặt để quản lý bảng.",

  // Column / task statuses
  status: {
    triage: "Phân loại",
    todo: "Cần làm",
    scheduled: "Đã lên lịch",
    ready: "Sẵn sàng",
    running: "Đang chạy",
    blocked: "Bị chặn",
    review: "Xem xét",
    done: "Hoàn thành",
    archived: "Đã lưu trữ",
  },

  // Card action tooltips
  cardSpecify: "Đặc tả (mở rộng spec → cần làm)",
  cardMarkDone: "Đánh dấu hoàn thành",
  cardReclaim: "Thu hồi worker",
  cardUnblock: "Bỏ chặn",
  cardBlock: "Chặn",
  cardArchive: "Lưu trữ",

  // Create-task modal
  createTitle: "Nhiệm vụ Kanban mới",
  fieldTitle: "Tiêu đề",
  titlePlaceholder: "Cần làm gì?",
  fieldBody: "Nội dung (tùy chọn)",
  bodyPlaceholder: "Bối cảnh, tiêu chí chấp nhận, liên kết…",
  fieldAssignee: "Hồ sơ người được giao",
  assigneeNone: "— Phân loại (chưa giao)",
  fieldPriority: "Mức ưu tiên",
  priorityNormal: "Bình thường (0)",
  priorityLow: "Thấp (P2)",
  priorityHigh: "Cao (P1)",
  priorityUrgent: "Khẩn cấp (P0)",
  fieldWorkspace: "Không gian làm việc",
  workspaceScratch: "Tạm (thư mục tạm)",
  workspaceWorktree: "Worktree (repo hiện tại)",
  workspaceChoose: "Chọn thư mục…",
  workspaceNoFolder: "Chưa chọn thư mục",
  browse: "Duyệt…",
  triageCheckbox:
    "Đưa vào phân loại (bộ đặc tả mở rộng spec trước khi chuyển sang cần làm)",
  create: "Tạo nhiệm vụ",
  creating: "Đang tạo…",

  // New-board modal
  newBoardTitle: "Bảng mới",
  fieldSlug: "Slug",
  slugPlaceholder: "kebab-case, ví dụ atm10-server",
  fieldDisplayName: "Tên hiển thị (tùy chọn)",
  displayNamePlaceholder: "ATM10 Server",
  createBoard: "Tạo bảng",

  // Task-detail modal
  detailFallbackTitle: "Nhiệm vụ",
  detailBody: "Nội dung",
  detailSummary: "Tóm tắt lượt chạy gần nhất",
  detailResult: "Kết quả",
  detailComments: "Bình luận ({{count}})",
  detailEvents: "Sự kiện ({{count}})",
  commentAnon: "ẩn danh",

  // Prompts / confirmations
  blockReasonPrompt: "Lý do chặn?",
  confirmMarkDone: 'Đánh dấu "{{title}}" là hoàn thành?',
  confirmArchive: 'Lưu trữ "{{title}}"?',

  // Errors
  moveNotAllowed:
    "Không thể di chuyển {{from}} → {{to}} từ desktop. Hãy dùng agent hoặc CLI.",
  errLoadBoards: "Không tải được các bảng",
  errLoadTasks: "Không tải được các nhiệm vụ",
  errMoveTask: "Không di chuyển được nhiệm vụ",
  errPickFolder: "Hãy chọn thư mục không gian làm việc trước.",
  errCreateTask: "Không tạo được nhiệm vụ",
  errSwitchBoard: "Không chuyển được bảng",
  errCreateBoard: "Không tạo được bảng",
  errSpecify: "Không đặc tả được nhiệm vụ",
  errArchive: "Không lưu trữ được nhiệm vụ",
  errReclaim: "Không thu hồi được",
  errDispatch: "Điều phối thất bại",

  // Tooltips & buttons
  hqBoardTooltip: "Bảng tổng hành dinh Claw3D (bản sao chỉ đọc)",
  dismissError: "Bỏ qua lỗi",
  closeTaskDetails: "Đóng chi tiết nhiệm vụ",
} as const;
