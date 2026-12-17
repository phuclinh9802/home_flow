import type { en } from "./en";

export const vi = {
  common: {
    save: "Lưu",
    cancel: "Hủy",
    close: "Đóng",
    done: "Xong",
    edit: "Chỉnh sửa",
    delete: "Xóa",
    retry: "Thử lại",
    loading: "Đang tải…",
    search: "Tìm kiếm",
    clear: "Xóa",
    today: "Hôm nay",
    yesterday: "Hôm qua",
    unavailable: "Không khả dụng",
    back: "Quay lại",
    confirm: "Xác nhận",
    optional: "Không bắt buộc",
    required: "Bắt buộc",
    somethingWentWrong: "Đã xảy ra lỗi",
    dismissNotification: "Đóng thông báo",
  },

  calendar: {
    selectDate: "Chọn ngày",
    placeholder: "Chọn ngày",
    openPicker: "Mở bộ chọn ngày",
    quickSelect: "Chọn nhanh",
    confirmDate: "Xác nhận ngày",
    clearDate: "Xóa ngày",
    previousDay: "Ngày trước",
    nextDay: "Ngày sau",
    previous30Days: "-30 ngày",
    next30Days: "+30 ngày",
    oneWeekAgo: "1 tuần trước",
    oneMonthAgo: "1 tháng trước",
    threeMonthsAgo: "3 tháng trước",
    oneYearAgo: "1 năm trước",
  },

  navigation: {
    home: "Nhà",
    money: "Tài chính",
    forecast: "Dự báo",
    projects: "Dự án",
    services: "Dịch vụ",
  },

  home: {
    welcome: "Chào mừng bạn về nhà.",
    quickActions: "Thao tác nhanh",
    property: "Nhà của bạn",
    tagline: "Quản lý nhà tốt hơn. Sống tốt hơn.",
  },

  settings: {
    title: "Cài đặt",
    subtitle: "Tùy chỉnh trải nghiệm HomeFlow.",
    preferences: "Tùy chọn",
    about: "Thông tin",
    language: "Ngôn ngữ",
    selectLanguage: "Chọn ngôn ngữ",
    systemLanguage: "Ngôn ngữ thiết bị",
    systemLanguageDescription: "Theo cài đặt thiết bị",
    languageDescription:
      "Chọn ngôn ngữ hiển thị của HomeFlow.",
    languageDataNotice:
      "Thay đổi ngôn ngữ không ảnh hưởng đến dữ liệu tài chính của bạn.",
    languageChangeError:
      "Không thể thay đổi ngôn ngữ. Vui lòng thử lại.",
    changingLanguage: "Đang thay đổi ngôn ngữ…",
    englishDescription: "Tiếng Anh (Hoa Kỳ)",
    vietnameseDescription: "Tiếng Việt",
  },

  finance: {
    title: "Tài chính",
    eyebrow: "Tài chính của bạn",
    subtitle: "Hiểu rõ dòng tiền của bạn.",
    cashInflow: "Tiền vào",
    cashOutflow: "Tiền ra",
    netCashOutflow: "Dòng tiền chi ròng",
    coverage: "Tỷ lệ bù đắp dòng tiền chi",
    transactions: "Giao dịch",
    addTransaction: "Thêm giao dịch",
    searchTransactions: "Tìm kiếm giao dịch",
    updatingRecords: "Đang cập nhật giao dịch…",
    clearFilters: "Xóa bộ lọc",
  },

  periods: {
    month: "1T",
    threeMonths: "3T",
    sixMonths: "6T",
    yearToDate: "TĐN",
    allTime: "Tất cả",
  },

  transactionKinds: {
    expense: "Chi phí",
    income: "Thu nhập",
    reimbursement: "Hoàn trả chi phí",
    principal: "Tiền gốc",
    escrow: "Quỹ ký quỹ",
  },
} satisfies typeof en;