export type Language = "vi" | "en" | "ja";

export interface TranslationDictionary {
  university: string;
  systemName: string;
  adminRole: string;
  studentRole: string;
  teacherRole: string;
  activeStatus: string;
  // Header & Profile
  notifications: string;
  markAllRead: string;
  noNotifications: string;
  viewAllNotifs: string;
  userProfile: string;
  changePassword: string;
  logout: string;
  confirmLogoutTitle: string;
  confirmLogoutDesc: string;
  cancel: string;
  staffCode: string;
  workUnit: string;
  accountStatus: string;
  systemPermission: string;
  superAdminPerm: string;
  studentPerm: string;
  teacherPerm: string;
  sidebarAriaLabel: string;
  toggleMenuTitle: string;
  langSwitchTitle: string;
  // Sidebar Items
  nav: {
    home: string;
    overview: string;
    courses: string;
    publications: string;
    masterGuide: string;
    bachelorGuide: string;
    studentResearch: string;
    lecturerTopics: string;
    phd: string;
    lecturerInfo: string;
    certificate: string;
    accounts: string;
    conference: string;
  };
  // Common UI
  breadcrumbRoot: string;
  searchPlaceholder: string;
  recordsCount: string;
  itemsPerPage: string;
  addNew: string;
  save: string;
  submitApproval: string;
  close: string;
  selectedRecordTitle: string;
  editRecord: string;
  uploadPrompt: string;
  uploadDrag: string;
  selectedFilePrefix: string;
  // CRUD Common
  crud: {
    actionsCol: string;
    noRecords: string;
    resetSample: string;
    deleteBtn: string;
    deleteTitle: string;
    deleteConfirmMsg: string;
    addedSuccess: string;
    updatedSuccess: string;
    deletedSuccess: string;
    resetSuccess: string;
    addTitlePrefix: string;
    editTitlePrefix: string;
    stt: string;
    all: string;
    requiredField: string;
    prevTab: string;
    nextTab: string;
    notes: string;
  };
  modalTabs: {
    overview: [string, string, string];
    publications: [string, string, string];
    masterGuide: [string, string, string];
    bachelorGuide: [string, string, string];
    studentResearch: [string, string, string];
    lecturerTopics: [string, string, string];
    phd: [string, string, string];
    lecturerInfo: [string, string, string];
    certificate: [string, string, string];
    accounts: [string, string, string];
    conference: [string, string, string];
  };
  permissions: {
    viewOnlyBadge: string;
    managePermBtn: string;
    managePermTitle: string;
    permRoleLabel: string;
    permModuleCol: string;
    permCreateCol: string;
    permEditCol: string;
    permDeleteCol: string;
    permSavedSuccess: string;
    editOwnProfile: string;
    profileSavedSuccess: string;
    phoneLabel: string;
    fullNameLabel: string;
    emailLabel: string;
  };
  // Statuses
  statuses: {
    need_supplement: string;
    processing: string;
    on_time: string;
    done: string;
    updated: string;
    doing: string;
    pending_defense: string;
    defended: string;
    pending_report: string;
    active: string;
    locked: string;
    pending: string;
    approved: string;
    ongoing: string;
    doing_ungraded: string;
    researching: string;
    pending_resolve: string;
    resolving: string;
  };
  // Form Labels (Password)
  passwordOld: string;
  passwordNew: string;
  passwordConfirm: string;
  passwordOldPlaceholder: string;
  passwordNewPlaceholder: string;
  passwordConfirmPlaceholder: string;
  passwordSaveBtn: string;
  passwordSuccess: string;
  passwordMismatch: string;
  passwordMinLength: string;
  passwordOldRequired: string;
  // Overview Page
  overview: {
    academicYear: string;
    allUnits: string;
    unitIT: string;
    unitEnv: string;
    kpiTopics: string;
    kpiTopicsSub: string;
    kpiPubs: string;
    kpiPubsSub: string;
    kpiAdvising: string;
    kpiAdvisingSub: string;
    kpiConferences: string;
    kpiConferencesSub: string;
    chartDistTitle: string;
    chartPubTitle: string;
    international: string;
    domestic: string;
    fieldTech: string;
    fieldEnv: string;
    fieldEcon: string;
    fieldSocial: string;
    sem1_2324: string;
    sem2_2324: string;
    sem1_2425: string;
    sem2_2425: string;
    upcomingTasks: string;
    colTaskName: string;
    colModule: string;
    colAssignee: string;
    colDeadline: string;
    colStatus: string;
    searchTasks: string;
    modalTitle: string;
  };
  // Courses Page
  courses: {
    searchPlaceholder: string;
    allLevels: string;
    levelBachelor: string;
    levelMaster: string;
    levelPhd: string;
    colSttName: string;
    colCode: string;
    colLevel: string;
    colProgram: string;
    colLecturer: string;
    modalTitleAdd: string;
    modalTitleEdit: string;
    tabInfo: string;
    tabLecturer: string;
    tabSchedule: string;
    fieldCode: string;
    fieldName: string;
    fieldLevel: string;
    fieldProgram: string;
    fieldLecturer: string;
    fieldCoLecturer: string;
    fieldLanguage: string;
    fieldStartDate: string;
    fieldEndDate: string;
    fieldCredits: string;
    fieldAcademicYear: string;
    fieldStatus: string;
  };
  // Publications Page
  publications: {
    listTitle: string;
    searchPlaceholder: string;
    allSemesters: string;
    allJournalTypes: string;
    colTitle: string;
    colAuthorsCount: string;
    colAuthors: string;
    colJournalType: string;
    colJournalName: string;
    colPublishDate: string;
    colSemester: string;
    colEvidence: string;
    colIssn: string;
    colVolPage: string;
    colBudget: string;
    colLanguage: string;
    colTopic: string;
    colGroup: string;
    colProofFile: string;
    colPages: string;
    colLink: string;
    modalTitle: string;
  };
  // Master Guide Page
  masterGuide: {
    listTitle: string;
    searchPlaceholder: string;
    colStudentCode: string;
    colStudent: string;
    colThesis: string;
    colCohort: string;
    colDegreeProgram: string;
    colDegree: string;
    colProgram: string;
    colStatus: string;
    colDefenseDate: string;
    colSupervisor: string;
    colCoSupervisor: string;
    colLanguage: string;
    colStartDate: string;
    colNotes: string;
    detailSuffix: string;
    modalTitle: string;
  };
  // Bachelor Guide Page
  bachelorGuide: {
    listTitle: string;
    searchPlaceholder: string;
    colStudentCode: string;
    colStudent: string;
    colCapstone: string;
    colStatus: string;
    colCohort: string;
    colClassName: string;
    colCohortOnly: string;
    colProgram: string;
    colAssignDate: string;
    colExpectedEnd: string;
    colProgress: string;
    colSupervisor: string;
    colLanguage: string;
    colNotes: string;
    detailSuffix: string;
    modalTitle: string;
  };
  // Student Research Page
  studentResearch: {
    listTitle: string;
    searchPlaceholder: string;
    colTopicCode: string;
    colTopic: string;
    colField: string;
    colLevel: string;
    colStatus: string;
    colStudents: string;
    colCohort: string;
    colSupervisor: string;
    colReportDate: string;
    colDuration: string;
    colLanguage: string;
    colNotes: string;
    modalTitle: string;
  };
  // Faculty Topics Page
  lecturerTopics: {
    listTitle: string;
    searchPlaceholder: string;
    colCode: string;
    colCodeTitle: string;
    colTitle: string;
    colLeader: string;
    colUnit: string;
    colDuration: string;
    colEvaluation: string;
    colMembersCount: string;
    colMembers: string;
    colTopicType: string;
    colReward: string;
    colAcceptanceDate: string;
    colProgram: string;
    colProofFile: string;
    modalTitle: string;
  };
  // PhD Candidates Page
  phd: {
    listTitle: string;
    searchPlaceholder: string;
    colCandidateCode: string;
    colCandidate: string;
    colThesis: string;
    colCohort: string;
    colStatus: string;
    colUnit: string;
    colInstitution: string;
    colDegree: string;
    colSupervisor: string;
    colNotes: string;
    detailSuffix: string;
    modalTitle: string;
  };
  // Lecturer Info Page
  lecturerInfo: {
    listTitle: string;
    searchPlaceholder: string;
    colCode: string;
    colUnit: string;
    colName: string;
    colTitle: string;
    colEnglishCert: string;
    colItCert: string;
    colLeadBooks: string;
    colCoBooks: string;
    colPhdAdvisees: string;
    colBachelorAdvisees: string;
    colProjectsLed: string;
    colPassport: string;
    detailSuffix: string;
    modalTitle: string;
  };
  // Certificates Page
  certificate: {
    listTitle: string;
    searchPlaceholder: string;
    colLecturerCode: string;
    colUnit: string;
    colCertNumber: string;
    colIssueDate: string;
    colIssuedBy: string;
    colCertStatus: string;
    colName: string;
    colDob: string;
    colBirthPlace: string;
    colGender: string;
    colDegree: string;
    colMajor: string;
    colEntryYear: string;
    colCertTypes: string;
    colPedagogy: string;
    colManager: string;
    colItBasic: string;
    colItAdvanced: string;
    detailSuffix: string;
    modalTitle: string;
  };
  // Accounts Page
  accounts: {
    totalLabel: string;
    totalSub: string;
    activeLabel: string;
    activeSub: string;
    lockedLabel: string;
    lockedSub: string;
    listTitle: string;
    searchPlaceholder: string;
    colUnit: string;
    colCode: string;
    colFullName: string;
    colEmail: string;
    colRole: string;
    colStatus: string;
    modalTitle: string;
  };
  // Conference Page
  conference: {
    listTitle: string;
    searchPlaceholder: string;
    colConference: string;
    colOrganizer: string;
    colDeadline: string;
    colEventDates: string;
    colLocation: string;
    colField: string;
    colStatus: string;
    modalTitle: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  vi: {
    university: "TRƯỜNG ĐẠI HỌC VIỆT NHẬT",
    systemName: "QUẢN LÝ KHOA HỌC CÔNG NGHỆ",
    adminRole: "Quản trị viên",
    studentRole: "Sinh viên",
    teacherRole: "Giảng viên",
    activeStatus: "Đang hoạt động",
    notifications: "Thông báo",
    markAllRead: "Đánh dấu tất cả đã đọc",
    noNotifications: "Không có thông báo mới",
    viewAllNotifs: "Xem tất cả thông báo",
    userProfile: "Thông tin tài khoản",
    changePassword: "Đổi mật khẩu",
    logout: "Đăng xuất",
    confirmLogoutTitle: "Xác nhận đăng xuất?",
    confirmLogoutDesc: "",
    cancel: "Hủy",
    staffCode: "Mã định danh",
    workUnit: "Đơn vị công tác",
    accountStatus: "Trạng thái",
    systemPermission: "Quyền hạn hệ thống",
    superAdminPerm: "Toàn quyền Quản trị (SuperAdmin)",
    studentPerm: "Tài khoản Sinh viên",
    teacherPerm: "Tài khoản Giảng viên",
    sidebarAriaLabel: "Thanh điều hướng",
    toggleMenuTitle: "Thu gọn / mở rộng menu",
    langSwitchTitle: "Chuyển đổi ngôn ngữ",
    nav: {
      home: "Trang chủ",
      overview: "Tổng quan khoa học công nghệ",
      courses: "Danh sách học phần",
      publications: "Báo cáo sách văn bằng",
      masterGuide: "Hướng dẫn Cao học",
      bachelorGuide: "Hướng dẫn Đại học",
      studentResearch: "Nghiên cứu khoa học sinh viên",
      lecturerTopics: "Đề tài giảng viên",
      phd: "Nghiên cứu sinh",
      lecturerInfo: "Thông tin giảng viên",
      certificate: "Chứng chỉ sư phạm",
      accounts: "Tài khoản",
      conference: "Hội thảo khoa học",
    },
    breadcrumbRoot: "Quản lý khoa học công nghệ",
    searchPlaceholder: "Tìm kiếm...",
    recordsCount: "bản ghi",
    itemsPerPage: "/ trang",
    addNew: "+ Thêm mới",
    save: "Lưu",
    submitApproval: "Gửi phê duyệt",
    close: "Đóng",
    selectedRecordTitle: "BẢN GHI ĐANG CHỌN",
    editRecord: "Chỉnh sửa",
    uploadPrompt: "Chọn tệp",
    uploadDrag: "hoặc kéo thả vào đây",
    selectedFilePrefix: "Đã chọn:",
    crud: {
      actionsCol: "Tác vụ",
      noRecords: "Không tìm thấy bản ghi nào phù hợp.",
      resetSample: "Khôi phục dữ liệu mẫu",
      deleteBtn: "Xóa",
      deleteTitle: "Xác nhận xóa bản ghi",
      deleteConfirmMsg: "Bạn có chắc chắn muốn xóa bản ghi",
      addedSuccess: "Đã thêm bản ghi mới thành công!",
      updatedSuccess: "Đã cập nhật bản ghi thành công!",
      deletedSuccess: "Đã xóa bản ghi thành công!",
      resetSuccess: "Đã khôi phục dữ liệu mẫu!",
      addTitlePrefix: "Thêm mới",
      editTitlePrefix: "Chỉnh sửa",
      stt: "Số thứ tự",
      all: "Tất cả",
      requiredField: "Vui lòng nhập thông tin bắt buộc",
      prevTab: "Quay lại",
      nextTab: "Tiếp tục",
      notes: "Ghi chú",
    },
    modalTabs: {
      overview: ["Công việc", "Phân hệ & Phụ trách", "Hạn & Trạng thái"],
      publications: ["Thông tin", "Tạp chí", "Đánh giá"],
      masterGuide: ["Thông tin", "Luận văn - GV", "Kế hoạch bảo vệ"],
      bachelorGuide: ["Thông tin", "Đồ án", "Lịch trình"],
      studentResearch: ["Đề tài", "SV - GV", "Kế hoạch"],
      lecturerTopics: ["Thông tin đề tài", "Thành viên & Đơn vị", "Tiến độ & Minh chứng"],
      phd: ["Nghiên cứu sinh", "Luận án & GV", "Tiến độ"],
      lecturerInfo: ["Thông tin cơ bản", "Chứng chỉ & Công bố", "Hướng dẫn & Hộ chiếu"],
      certificate: ["Cá nhân", "Chuyên môn", "Chứng chỉ"],
      accounts: ["Đơn vị & Tài khoản", "Phân quyền", "Trạng thái"],
      conference: ["Hội thảo", "Thời gian & Địa điểm", "Trạng thái xử lý"],
    },
    permissions: {
      viewOnlyBadge: "Chế độ chỉ xem",
      managePermBtn: "Phân quyền",
      managePermTitle: "Cấp quyền & Phân vai trò",
      permRoleLabel: "Vai trò hệ thống",
      permModuleCol: "Phân hệ nghiệp vụ",
      permCreateCol: "Thêm mới",
      permEditCol: "Chỉnh sửa",
      permDeleteCol: "Xóa",
      permSavedSuccess: "Đã lưu phân quyền và vai trò thành công!",
      editOwnProfile: "Cập nhật hồ sơ cá nhân",
      profileSavedSuccess: "Đã cập nhật thông tin tài khoản cá nhân!",
      phoneLabel: "Số điện thoại",
      fullNameLabel: "Họ và tên",
      emailLabel: "Email liên hệ",
    },
    statuses: {
      need_supplement: "Cần bổ sung",
      processing: "Đang xử lý",
      on_time: "Đúng hạn",
      done: "Đã hoàn thành",
      updated: "Đã cập nhật",
      doing: "Đang thực hiện",
      pending_defense: "Chờ bảo vệ",
      defended: "Đã bảo vệ",
      pending_report: "Chờ báo cáo",
      active: "Hoạt động",
      locked: "Tạm khóa",
      pending: "Chờ giải quyết",
      approved: "Đã duyệt",
      ongoing: "Đang diễn ra",
      doing_ungraded: "Đang thực hiện / Chưa xếp loại",
      researching: "Đang nghiên cứu",
      pending_resolve: "Chờ giải quyết",
      resolving: "Đang giải quyết",
    },
    passwordOld: "Mật khẩu cũ",
    passwordNew: "Mật khẩu mới",
    passwordConfirm: "Xác nhận mật khẩu mới",
    passwordOldPlaceholder: "Nhập mật khẩu",
    passwordNewPlaceholder: "Nhập mật khẩu",
    passwordConfirmPlaceholder: "Nhập lại mật khẩu mới",
    passwordSaveBtn: "Lưu mật khẩu",
    passwordSuccess: "Đổi mật khẩu thành công!",
    passwordMismatch: "Mật khẩu xác nhận không trùng khớp.",
    passwordMinLength: "Mật khẩu mới phải có tối thiểu 6 ký tự.",
    passwordOldRequired: "Vui lòng nhập mật khẩu cũ.",
    overview: {
      academicYear: "Năm học",
      allUnits: "Tất cả đơn vị",
      unitIT: "Khoa CNTT",
      unitEnv: "Khoa Môi trường",
      kpiTopics: "Đề tài nghiên cứu",
      kpiTopicsSub: "đề tài nghiên cứu",
      kpiPubs: "Công bố khoa học",
      kpiPubsSub: "công bố quốc tế",
      kpiAdvising: "Hoạt động hướng dẫn",
      kpiAdvisingSub: "NCS · Cao học · Đại học",
      kpiConferences: "Hội thảo quốc tế",
      kpiConferencesSub: "hội thảo sắp diễn ra",
      chartDistTitle: "Phân bố đề tài nghiên cứu theo lĩnh vực",
      chartPubTitle: "Công bố khoa học theo học kỳ",
      international: "Quốc tế",
      domestic: "Trong nước",
      fieldTech: "Kỹ thuật và công nghệ",
      fieldEnv: "Khoa học môi trường",
      fieldEcon: "Kinh tế và quản trị",
      fieldSocial: "Khoa học xã hội",
      sem1_2324: "Học kỳ 1 · 23–24",
      sem2_2324: "Học kỳ 2 · 23–24",
      sem1_2425: "Học kỳ 1 · 24–25",
      sem2_2425: "Học kỳ 2 · 24–25",
      upcomingTasks: "Danh sách công việc sắp tới",
      colTaskName: "Tên công việc",
      colModule: "Phân hệ quản lý",
      colAssignee: "Người phụ trách",
      colDeadline: "Hạn xử lý",
      colStatus: "Trạng thái",
      searchTasks: "Tìm tên công việc, phân hệ, người phụ trách...",
      modalTitle: "Công việc sắp tới",
    },
    courses: {
      searchPlaceholder: "Tìm theo tên hoặc mã học phần...",
      allLevels: "Tất cả cấp học...",
      levelBachelor: "Cử nhân",
      levelMaster: "Thạc sĩ",
      levelPhd: "Tiến sĩ",
      colSttName: "Số thứ tự: Học phần",
      colCode: "Mã học phần",
      colLevel: "Cấp học",
      colProgram: "Chương trình đào tạo",
      colLecturer: "Giảng viên hướng dẫn",
      modalTitleAdd: "Học phần mới",
      modalTitleEdit: "Chỉnh sửa học phần",
      tabInfo: "Thông tin học phần",
      tabLecturer: "GV hướng dẫn",
      tabSchedule: "Thời gian học",
      fieldCode: "Mã học phần",
      fieldName: "Tên học phần",
      fieldLevel: "Bậc đào tạo",
      fieldProgram: "Chương trình đào tạo",
      fieldLecturer: "Giảng viên hướng dẫn",
      fieldCoLecturer: "Đồng hướng dẫn",
      fieldLanguage: "Ngôn ngữ giảng dạy",
      fieldStartDate: "Ngày bắt đầu dự kiến",
      fieldEndDate: "Ngày kết thúc dự kiến",
      fieldCredits: "Số tín chỉ",
      fieldAcademicYear: "Năm học",
      fieldStatus: "Tình trạng",
    },
    publications: {
      listTitle: "Danh sách báo cáo",
      searchPlaceholder: "Tìm tên bài, tác giả, mã số chuẩn...",
      allSemesters: "Học kỳ: Tất cả",
      allJournalTypes: "Loại tạp chí: Tất cả",
      colTitle: "Tên bài / Sách / Văn bằng",
      colAuthorsCount: "Số tác giả",
      colAuthors: "Tác giả",
      colJournalType: "Loại công bố",
      colJournalName: "Tên tạp chí / NXB",
      colPublishDate: "Thời điểm xuất bản",
      colSemester: "Học kỳ / Năm học",
      colEvidence: "Tình trạng / Phê duyệt",
      colIssn: "ISSN / ISBN",
      colVolPage: "Tập / Số",
      colBudget: "Kinh phí hỗ trợ",
      colLanguage: "Ngôn ngữ",
      colTopic: "Thuộc đề tài",
      colGroup: "Nhóm nghiên cứu",
      colProofFile: "File minh chứng",
      colPages: "Trang bài viết",
      colLink: "DOI / Liên kết",
      modalTitle: "Báo cáo sách / văn bằng",
    },
    masterGuide: {
      listTitle: "Danh sách hướng dẫn cao học",
      searchPlaceholder: "Tìm tên sinh viên, luận văn, GV...",
      colStudentCode: "Mã học viên",
      colStudent: "Họ và tên học viên",
      colThesis: "Tên luận văn thạc sĩ",
      colCohort: "Lớp / Khóa",
      colDegreeProgram: "Bậc / Chương trình",
      colDegree: "Bậc đào tạo",
      colProgram: "Chương trình đào tạo",
      colStatus: "Tình trạng",
      colDefenseDate: "Ngày bảo vệ dự kiến",
      colSupervisor: "Giảng viên hướng dẫn",
      colCoSupervisor: "Đồng hướng dẫn",
      colLanguage: "Ngôn ngữ",
      colStartDate: "Ngày bắt đầu",
      colNotes: "Ghi chú kế hoạch bảo vệ",
      detailSuffix: "Luận văn thạc sĩ",
      modalTitle: "Luận văn thạc sĩ",
    },
    bachelorGuide: {
      listTitle: "Danh sách hướng dẫn đại học",
      searchPlaceholder: "Tìm tên sinh viên hoặc tên đồ án...",
      colStudentCode: "Mã SV",
      colStudent: "Họ và tên sinh viên",
      colCapstone: "Tên đồ án tốt nghiệp",
      colStatus: "Tình trạng",
      colCohort: "Lớp và khóa",
      colClassName: "Lớp",
      colCohortOnly: "Khóa học",
      colProgram: "Ngành đào tạo",
      colAssignDate: "Ngày giao đồ án",
      colExpectedEnd: "Ngày hoàn thành dự kiến",
      colProgress: "Tiến độ (%)",
      colSupervisor: "Giảng viên hướng dẫn",
      colLanguage: "Ngôn ngữ",
      colNotes: "Ghi chú tiến độ",
      detailSuffix: "Đồ án tốt nghiệp",
      modalTitle: "Đồ án tốt nghiệp",
    },
    studentResearch: {
      listTitle: "Danh sách đề tài sinh viên",
      searchPlaceholder: "Tìm đề tài, sinh viên, GV...",
      colTopicCode: "Mã đề tài",
      colTopic: "Tên đề tài",
      colField: "Lĩnh vực",
      colLevel: "Cấp",
      colStatus: "Tình trạng",
      colStudents: "Sinh viên",
      colCohort: "Lớp",
      colSupervisor: "Giáo viên hướng dẫn",
      colReportDate: "Ngày báo cáo",
      colDuration: "Thời gian",
      colLanguage: "Ngôn ngữ",
      colNotes: "Ghi chú",
      modalTitle: "Đề tài NCKH Sinh viên",
    },
    lecturerTopics: {
      listTitle: "Danh sách đề tài giảng viên",
      searchPlaceholder: "Tìm mã đề tài, tên, chủ nhiệm...",
      colCode: "Mã đề tài",
      colCodeTitle: "Mã đề tài / Tên đề tài",
      colTitle: "Tên đề tài",
      colLeader: "Chủ nhiệm đề tài",
      colUnit: "Đơn vị chủ trì",
      colDuration: "Thời gian thực hiện",
      colEvaluation: "Phân loại kết quả",
      colMembersCount: "Số thành viên",
      colMembers: "Tên các thành viên",
      colTopicType: "Loại đề tài",
      colReward: "Khen thưởng",
      colAcceptanceDate: "Ngày nghiệm thu",
      colProgram: "Chương trình dự án",
      colProofFile: "File minh chứng",
      modalTitle: "Đề tài giảng viên",
    },
    phd: {
      listTitle: "Danh sách nghiên cứu sinh",
      searchPlaceholder: "Tìm tên NCS, luận án, GV...",
      colCandidateCode: "Mã NCS",
      colCandidate: "Tên nghiên cứu sinh",
      colThesis: "Luận án",
      colCohort: "Khóa",
      colStatus: "Tình trạng",
      colUnit: "Đơn vị",
      colInstitution: "Đơn vị đào tạo",
      colDegree: "Học vị",
      colSupervisor: "Giáo viên hướng dẫn",
      colNotes: "Ghi chú tiến độ",
      detailSuffix: "Hồ sơ nghiên cứu sinh",
      modalTitle: "Nghiên cứu sinh",
    },
    lecturerInfo: {
      listTitle: "Danh sách giảng viên",
      searchPlaceholder: "Tìm họ tên, chức danh...",
      colCode: "Mã GV",
      colUnit: "Đơn vị / Khoa",
      colName: "Tên giảng viên",
      colTitle: "Chức danh",
      colEnglishCert: "Chứng chỉ tiếng Anh",
      colItCert: "Chứng chỉ CNTT",
      colLeadBooks: "Sách chủ biên",
      colCoBooks: "Sách tham gia",
      colPhdAdvisees: "Hướng dẫn NCS",
      colBachelorAdvisees: "Hướng dẫn Đại học",
      colProjectsLed: "Đề tài chủ trì",
      colPassport: "Hộ chiếu",
      detailSuffix: "Hồ sơ chuyên môn",
      modalTitle: "Thông tin giảng viên",
    },
    certificate: {
      listTitle: "Danh sách hồ sơ chứng chỉ",
      searchPlaceholder: "Tìm họ tên, chuyên ngành...",
      colLecturerCode: "Mã GV",
      colUnit: "Đơn vị / Khoa",
      colCertNumber: "Số chứng chỉ",
      colIssueDate: "Ngày cấp",
      colIssuedBy: "Nơi cấp",
      colCertStatus: "Hiệu lực / Tình trạng",
      colName: "Họ và tên giảng viên",
      colDob: "Ngày sinh",
      colBirthPlace: "Quê quán",
      colGender: "Giới tính",
      colDegree: "Trình độ",
      colMajor: "Chuyên môn / Ngành giảng dạy",
      colEntryYear: "Năm vào ngành",
      colCertTypes: "Các loại chứng chỉ",
      colPedagogy: "Nghiệp vụ sư phạm",
      colManager: "Cán bộ quản lý giáo dục",
      colItBasic: "CNTT cơ bản",
      colItAdvanced: "CNTT nâng cao",
      detailSuffix: "Hồ sơ chứng chỉ",
      modalTitle: "Chứng chỉ sư phạm",
    },
    accounts: {
      totalLabel: "Tổng số tài khoản",
      totalSub: "người dùng hệ thống",
      activeLabel: "Đang hoạt động",
      activeSub: "có quyền truy cập",
      lockedLabel: "Tạm khóa",
      lockedSub: "chờ rà soát phân quyền",
      listTitle: "Danh sách tài khoản",
      searchPlaceholder: "Tìm đơn vị, mã định danh hoặc email...",
      colUnit: "Đơn vị",
      colCode: "Mã định danh",
      colFullName: "Họ và tên",
      colEmail: "Địa chỉ thư điện tử",
      colRole: "Vai trò",
      colStatus: "Trạng thái",
      modalTitle: "Tài khoản người dùng",
    },
    conference: {
      listTitle: "Danh sách hội thảo quốc tế",
      searchPlaceholder: "Tìm hội nghị, địa điểm, lĩnh vực...",
      colConference: "Hội nghị",
      colOrganizer: "Đơn vị tổ chức",
      colDeadline: "Hạn nộp",
      colEventDates: "Thời gian",
      colLocation: "Địa điểm",
      colField: "Lĩnh vực",
      colStatus: "Giải quyết",
      modalTitle: "Hội thảo khoa học",
    },
  },
  en: {
    university: "VIETNAM JAPAN UNIVERSITY",
    systemName: "SCIENCE & TECHNOLOGY MANAGEMENT",
    adminRole: "Administrator",
    studentRole: "Student",
    teacherRole: "Lecturer",
    activeStatus: "Active",
    notifications: "Notifications",
    markAllRead: "Mark all as read",
    noNotifications: "No new notifications",
    viewAllNotifs: "View all notifications",
    userProfile: "Account Info",
    changePassword: "Change Password",
    logout: "Log out",
    confirmLogoutTitle: "Confirm Sign Out?",
    confirmLogoutDesc: "",
    cancel: "Cancel",
    staffCode: "ID Code",
    workUnit: "Department / Unit",
    accountStatus: "Status",
    systemPermission: "System Role",
    superAdminPerm: "Full Administrator (SuperAdmin)",
    studentPerm: "Student Account",
    teacherPerm: "Lecturer Account",
    sidebarAriaLabel: "Navigation Sidebar",
    toggleMenuTitle: "Collapse / Expand Menu",
    langSwitchTitle: "Switch Language",
    nav: {
      home: "Home",
      overview: "S&T Overview",
      courses: "Course List",
      publications: "Publications & Patents",
      masterGuide: "Master's Advising",
      bachelorGuide: "Bachelor's Advising",
      studentResearch: "Student Research",
      lecturerTopics: "Faculty Projects",
      phd: "PhD Candidates",
      lecturerInfo: "Faculty Profiles",
      certificate: "Teaching Certificates",
      accounts: "User Accounts",
      conference: "Conferences",
    },
    breadcrumbRoot: "Science & Technology Management",
    searchPlaceholder: "Search...",
    recordsCount: "records",
    itemsPerPage: "/ page",
    addNew: "+ Add New",
    save: "Save",
    submitApproval: "Submit for Approval",
    close: "Close",
    selectedRecordTitle: "SELECTED RECORD",
    editRecord: "Edit",
    uploadPrompt: "Browse file",
    uploadDrag: "or drag and drop here",
    selectedFilePrefix: "Selected:",
    crud: {
      actionsCol: "Actions",
      noRecords: "No matching records found.",
      resetSample: "Reset Sample Data",
      deleteBtn: "Delete",
      deleteTitle: "Confirm Deletion",
      deleteConfirmMsg: "Are you sure you want to delete record",
      addedSuccess: "New record added successfully!",
      updatedSuccess: "Record updated successfully!",
      deletedSuccess: "Record deleted successfully!",
      resetSuccess: "Sample data restored!",
      addTitlePrefix: "Add New",
      editTitlePrefix: "Edit",
      stt: "No.",
      all: "All",
      requiredField: "This field is required",
      prevTab: "Back",
      nextTab: "Next",
      notes: "Notes",
    },
    modalTabs: {
      overview: ["Task Info", "Module & Assignee", "Deadline & Status"],
      publications: ["Basic Info", "Journal", "Evaluation"],
      masterGuide: ["Student Info", "Thesis & Advisors", "Defense Plan"],
      bachelorGuide: ["Student Info", "Capstone Project", "Schedule"],
      studentResearch: ["Project Info", "Students & Advisor", "Plan"],
      lecturerTopics: ["Project Info", "Team & Unit", "Progress & Evidence"],
      phd: ["Candidate", "Dissertation & Advisor", "Progress"],
      lecturerInfo: ["Basic Info", "Certificates & Books", "Advising & Passport"],
      certificate: ["Personal", "Academic", "Certificates"],
      accounts: ["Unit & Account", "Permissions", "Status"],
      conference: ["Conference", "Date & Location", "Resolution"],
    },
    permissions: {
      viewOnlyBadge: "View Only",
      managePermBtn: "Permissions",
      managePermTitle: "Role & Permission Assignment",
      permRoleLabel: "System Role",
      permModuleCol: "Module",
      permCreateCol: "Create",
      permEditCol: "Edit",
      permDeleteCol: "Delete",
      permSavedSuccess: "Role & permissions saved successfully!",
      editOwnProfile: "Update My Profile",
      profileSavedSuccess: "Personal account info updated!",
      phoneLabel: "Phone Number",
      fullNameLabel: "Full Name",
      emailLabel: "Contact Email",
    },
    statuses: {
      need_supplement: "Needs Supplement",
      processing: "In Review",
      on_time: "On Time",
      done: "Completed",
      updated: "Updated",
      doing: "In Progress",
      pending_defense: "Pending Defense",
      defended: "Defended",
      pending_report: "Pending Report",
      active: "Active",
      locked: "Locked",
      pending: "Pending",
      approved: "Approved",
      ongoing: "Ongoing",
      doing_ungraded: "In Progress / Ungraded",
      researching: "Researching",
      pending_resolve: "Pending",
      resolving: "In Progress",
    },
    passwordOld: "Current Password",
    passwordNew: "New Password",
    passwordConfirm: "Confirm New Password",
    passwordOldPlaceholder: "Enter password",
    passwordNewPlaceholder: "Enter password",
    passwordConfirmPlaceholder: "Confirm new password",
    passwordSaveBtn: "Save Password",
    passwordSuccess: "Password changed successfully!",
    passwordMismatch: "Confirmation password does not match.",
    passwordMinLength: "New password must have at least 6 characters.",
    passwordOldRequired: "Please enter your current password.",
    overview: {
      academicYear: "Academic Year",
      allUnits: "All Units",
      unitIT: "Faculty of IT",
      unitEnv: "Faculty of Environment",
      kpiTopics: "Research Projects",
      kpiTopicsSub: "research projects",
      kpiPubs: "Scientific Publications",
      kpiPubsSub: "international publications",
      kpiAdvising: "Advising Activities",
      kpiAdvisingSub: "PhD · Master · Bachelor",
      kpiConferences: "International Conferences",
      kpiConferencesSub: "upcoming conferences",
      chartDistTitle: "Research Topics by Field",
      chartPubTitle: "Publications by Semester",
      international: "International",
      domestic: "Domestic",
      fieldTech: "Engineering & Technology",
      fieldEnv: "Environmental Science",
      fieldEcon: "Economics & Management",
      fieldSocial: "Social Sciences",
      sem1_2324: "Sem 1 · 23–24",
      sem2_2324: "Sem 2 · 23–24",
      sem1_2425: "Sem 1 · 24–25",
      sem2_2425: "Sem 2 · 24–25",
      upcomingTasks: "Upcoming Tasks",
      colTaskName: "Task Name",
      colModule: "Management Module",
      colAssignee: "Assignee",
      colDeadline: "Deadline",
      colStatus: "Status",
      searchTasks: "Search task, module, assignee...",
      modalTitle: "Upcoming Task",
    },
    courses: {
      searchPlaceholder: "Search by course name or code...",
      allLevels: "All levels...",
      levelBachelor: "Bachelor",
      levelMaster: "Master",
      levelPhd: "PhD",
      colSttName: "No. : Course Name",
      colCode: "Course Code",
      colLevel: "Level",
      colProgram: "Program",
      colLecturer: "Lecturer",
      modalTitleAdd: "New Course",
      modalTitleEdit: "Edit Course",
      tabInfo: "Course Info",
      tabLecturer: "Lecturer",
      tabSchedule: "Schedule",
      fieldCode: "Course Code",
      fieldName: "Course Name",
      fieldLevel: "Degree Level",
      fieldProgram: "Training Program",
      fieldLecturer: "Lead Lecturer",
      fieldCoLecturer: "Co-Lecturer",
      fieldLanguage: "Teaching Language",
      fieldStartDate: "Expected Start Date",
      fieldEndDate: "Expected End Date",
      fieldCredits: "Credits",
      fieldAcademicYear: "Academic Year",
      fieldStatus: "Status",
    },
    publications: {
      listTitle: "Publications List",
      searchPlaceholder: "Search title, author, ISSN...",
      allSemesters: "Semester: All",
      allJournalTypes: "Type: All",
      colTitle: "Title / Book / Patent",
      colAuthorsCount: "Authors Count",
      colAuthors: "Author Names",
      colJournalType: "Publication Type",
      colJournalName: "Journal / Publisher",
      colPublishDate: "Publish Date",
      colSemester: "Semester / Academic Year",
      colEvidence: "Approval Status",
      colIssn: "ISSN / ISBN",
      colVolPage: "Volume / Issue",
      colBudget: "Funding Support",
      colLanguage: "Language",
      colTopic: "Related Project",
      colGroup: "Research Group",
      colProofFile: "Proof File",
      colPages: "Pages",
      colLink: "DOI / Link",
      modalTitle: "Publication / Patent",
    },
    masterGuide: {
      listTitle: "Master's Advising List",
      searchPlaceholder: "Search student, thesis, supervisor...",
      colStudentCode: "Student ID",
      colStudent: "Student Full Name",
      colThesis: "Master's Thesis Title",
      colCohort: "Class / Cohort",
      colDegreeProgram: "Degree / Program",
      colDegree: "Degree",
      colProgram: "Program",
      colStatus: "Status",
      colDefenseDate: "Expected Defense Date",
      colSupervisor: "Supervisor",
      colCoSupervisor: "Co-Supervisor",
      colLanguage: "Language",
      colStartDate: "Start Date",
      colNotes: "Defense Plan Notes",
      detailSuffix: "Master's Thesis",
      modalTitle: "Master's Thesis",
    },
    bachelorGuide: {
      listTitle: "Bachelor's Advising List",
      searchPlaceholder: "Search student or capstone title...",
      colStudentCode: "Student ID",
      colStudent: "Student Full Name",
      colCapstone: "Capstone Project Title",
      colStatus: "Status",
      colCohort: "Class & Cohort",
      colClassName: "Class",
      colCohortOnly: "Cohort",
      colProgram: "Major / Program",
      colAssignDate: "Assigned Date",
      colExpectedEnd: "Expected Completion",
      colProgress: "Progress (%)",
      colSupervisor: "Supervisor",
      colLanguage: "Language",
      colNotes: "Progress Notes",
      detailSuffix: "Bachelor's Capstone",
      modalTitle: "Bachelor's Capstone",
    },
    studentResearch: {
      listTitle: "Student Research Projects",
      searchPlaceholder: "Search project, student, supervisor...",
      colTopicCode: "Project Code",
      colTopic: "Project Title",
      colField: "Research Field",
      colLevel: "Level",
      colStatus: "Status",
      colStudents: "Students",
      colCohort: "Class",
      colSupervisor: "Supervisor",
      colReportDate: "Report Date",
      colDuration: "Duration",
      colLanguage: "Language",
      colNotes: "Notes",
      modalTitle: "Student Research Project",
    },
    lecturerTopics: {
      listTitle: "Faculty Research Projects",
      searchPlaceholder: "Search code, title, leader...",
      colCode: "Project Code",
      colCodeTitle: "Code / Project Title",
      colTitle: "Project Title",
      colLeader: "Principal Investigator",
      colUnit: "Host Unit",
      colDuration: "Duration",
      colEvaluation: "Evaluation",
      colMembersCount: "Members Count",
      colMembers: "Team Members",
      colTopicType: "Project Type",
      colReward: "Award",
      colAcceptanceDate: "Acceptance Date",
      colProgram: "Program",
      colProofFile: "Proof File",
      modalTitle: "Faculty Research Project",
    },
    phd: {
      listTitle: "PhD Candidates List",
      searchPlaceholder: "Search candidate, dissertation, supervisor...",
      colCandidateCode: "Candidate ID",
      colCandidate: "Candidate Name",
      colThesis: "Dissertation Title",
      colCohort: "Cohort",
      colStatus: "Status",
      colUnit: "Unit",
      colInstitution: "Institution",
      colDegree: "Degree",
      colSupervisor: "Supervisor",
      colNotes: "Progress Notes",
      detailSuffix: "PhD Profile",
      modalTitle: "PhD Candidate",
    },
    lecturerInfo: {
      listTitle: "Faculty Profiles List",
      searchPlaceholder: "Search name, academic title...",
      colCode: "Lecturer ID",
      colUnit: "Department / Faculty",
      colName: "Lecturer Name",
      colTitle: "Academic Title",
      colEnglishCert: "English Certificate",
      colItCert: "IT Certificate",
      colLeadBooks: "Lead Books",
      colCoBooks: "Co-Authored Books",
      colPhdAdvisees: "PhD Advisees",
      colBachelorAdvisees: "Bachelor Advisees",
      colProjectsLed: "Projects Led",
      colPassport: "Passport",
      detailSuffix: "Academic Profile",
      modalTitle: "Faculty Profile",
    },
    certificate: {
      listTitle: "Teaching Certificates List",
      searchPlaceholder: "Search name, major...",
      colLecturerCode: "Lecturer ID",
      colUnit: "Department / Faculty",
      colCertNumber: "Certificate No.",
      colIssueDate: "Issue Date",
      colIssuedBy: "Issued By",
      colCertStatus: "Validity / Status",
      colName: "Lecturer Full Name",
      colDob: "Date of Birth",
      colBirthPlace: "Birthplace",
      colGender: "Gender",
      colDegree: "Degree",
      colMajor: "Teaching Major",
      colEntryYear: "Entry Year",
      colCertTypes: "Certificate Types",
      colPedagogy: "Pedagogy Certificate",
      colManager: "Education Management",
      colItBasic: "Basic IT",
      colItAdvanced: "Advanced IT",
      detailSuffix: "Certificate Record",
      modalTitle: "Teaching Certificate",
    },
    accounts: {
      totalLabel: "Total Accounts",
      totalSub: "system users",
      activeLabel: "Active",
      activeSub: "with system access",
      lockedLabel: "Locked",
      lockedSub: "pending permission review",
      listTitle: "User Accounts List",
      searchPlaceholder: "Search unit, ID code, or email...",
      colUnit: "Unit",
      colCode: "ID Code",
      colFullName: "Full Name",
      colEmail: "Email Address",
      colRole: "Role",
      colStatus: "Status",
      modalTitle: "User Account",
    },
    conference: {
      listTitle: "International Conferences",
      searchPlaceholder: "Search conference, location, field...",
      colConference: "Conference",
      colOrganizer: "Organizer",
      colDeadline: "Submission Deadline",
      colEventDates: "Event Dates",
      colLocation: "Location",
      colField: "Field",
      colStatus: "Status",
      modalTitle: "Scientific Conference",
    },
  },
  ja: {
    university: "日越大学 (VJU)",
    systemName: "科学技術マネジメントシステム",
    adminRole: "管理者",
    studentRole: "学生",
    teacherRole: "教員",
    activeStatus: "アクティブ",
    notifications: "通知",
    markAllRead: "すべて既読にする",
    noNotifications: "新しい通知はありません",
    viewAllNotifs: "すべての通知を見る",
    userProfile: "アカウント情報",
    changePassword: "パスワード変更",
    logout: "ログアウト",
    confirmLogoutTitle: "ログアウトしますか？",
    confirmLogoutDesc: "",
    cancel: "キャンセル",
    staffCode: "職員・学生番号",
    workUnit: "所属部署",
    accountStatus: "ステータス",
    systemPermission: "システム権限",
    superAdminPerm: "フル管理者権限 (SuperAdmin)",
    studentPerm: "学生アカウント",
    teacherPerm: "教員アカウント",
    sidebarAriaLabel: "ナビゲーションメニュー",
    toggleMenuTitle: "メニューの開閉",
    langSwitchTitle: "言語切替",
    nav: {
      home: "ホーム",
      overview: "科学技術概要",
      courses: "開講科目一覧",
      publications: "著作・特許報告",
      masterGuide: "修士論文指導",
      bachelorGuide: "学士論文指導",
      studentResearch: "学生科学研究",
      lecturerTopics: "教員研究プロジェクト",
      phd: "博士後期課程生",
      lecturerInfo: "教員情報一覧",
      certificate: "教育・教職資格",
      accounts: "アカウント管理",
      conference: "国際学術会議",
    },
    breadcrumbRoot: "科学技術管理ポータル",
    searchPlaceholder: "検索...",
    recordsCount: "件",
    itemsPerPage: "/ ページ",
    addNew: "+ 新規追加",
    save: "保存",
    submitApproval: "承認申請を送信",
    close: "閉じる",
    selectedRecordTitle: "選択中のレコード",
    editRecord: "編集",
    uploadPrompt: "ファイルを選択",
    uploadDrag: "またはここにドラッグ＆ドロップ",
    selectedFilePrefix: "選択済み:",
    crud: {
      actionsCol: "操作",
      noRecords: "該当するレコードが見つかりません。",
      resetSample: "サンプルデータに戻す",
      deleteBtn: "削除",
      deleteTitle: "レコード削除の確認",
      deleteConfirmMsg: "次のレコードを削除してもよろしいですか",
      addedSuccess: "新しいレコードを追加しました！",
      updatedSuccess: "レコードを更新しました！",
      deletedSuccess: "レコードを削除しました！",
      resetSuccess: "サンプルデータを復元しました！",
      addTitlePrefix: "新規追加",
      editTitlePrefix: "編集",
      stt: "番号",
      all: "すべて",
      requiredField: "必須項目を入力してください",
      prevTab: "戻る",
      nextTab: "次へ",
      notes: "備考",
    },
    modalTabs: {
      overview: ["タスク情報", "担当・部門", "期限・状態"],
      publications: ["基本情報", "掲載誌", "評価・費用"],
      masterGuide: ["学生情報", "論文・指導教員", "審査計画"],
      bachelorGuide: ["学生情報", "卒業研究", "スケジュール"],
      studentResearch: ["研究課題", "学生・指導教員", "実施計画"],
      lecturerTopics: ["課題情報", "メンバー・部署", "進捗・添付書類"],
      phd: ["課程生情報", "論文・指導教員", "進捗状況"],
      lecturerInfo: ["基本情報", "資格・著書", "指導・旅券"],
      certificate: ["個人情報", "専門分野", "保有資格"],
      accounts: ["部署・アカウント", "権限設定", "ステータス"],
      conference: ["会議情報", "日程・開催地", "対応状況"],
    },
    permissions: {
      viewOnlyBadge: "閲覧のみ",
      managePermBtn: "権限設定",
      managePermTitle: "役割・権限の割り当て",
      permRoleLabel: "システム役割",
      permModuleCol: "業務モジュール",
      permCreateCol: "新規追加",
      permEditCol: "編集",
      permDeleteCol: "削除",
      permSavedSuccess: "役割と権限を保存しました！",
      editOwnProfile: "個人プロフィールを更新",
      profileSavedSuccess: "アカウント情報を更新しました！",
      phoneLabel: "電話番号",
      fullNameLabel: "氏名",
      emailLabel: "連絡先メール",
    },
    statuses: {
      need_supplement: "補足が必要",
      processing: "審査中",
      on_time: "期限内",
      done: "完了",
      updated: "更新済み",
      doing: "進行中",
      pending_defense: "審査待ち",
      defended: "審査完了",
      pending_report: "報告待ち",
      active: "有効",
      locked: "ロック中",
      pending: "未対応",
      approved: "承認済み",
      ongoing: "実施中",
      doing_ungraded: "進行中 / 未評価",
      researching: "研究進行中",
      pending_resolve: "対応待ち",
      resolving: "対応中",
    },
    passwordOld: "現在のパスワード",
    passwordNew: "新しいパスワード",
    passwordConfirm: "新しいパスワード（確認）",
    passwordOldPlaceholder: "パスワードを入力",
    passwordNewPlaceholder: "新しいパスワードを入力",
    passwordConfirmPlaceholder: "新しいパスワードを再入力",
    passwordSaveBtn: "パスワードを保存",
    passwordSuccess: "パスワードを更新しました！",
    passwordMismatch: "確認用パスワードが一致しません。",
    passwordMinLength: "新しいパスワードは6文字以上で入力してください。",
    passwordOldRequired: "現在のパスワードを入力してください。",
    overview: {
      academicYear: "年度",
      allUnits: "すべての学部・部署",
      unitIT: "情報技術学部",
      unitEnv: "環境工学部",
      kpiTopics: "研究課題数",
      kpiTopicsSub: "件の研究プロジェクト",
      kpiPubs: "学術論文・出版",
      kpiPubsSub: "件の国際論文",
      kpiAdvising: "研究指導活動",
      kpiAdvisingSub: "博士 · 修士 · 学士",
      kpiConferences: "国際学術会議",
      kpiConferencesSub: "件の開催予定",
      chartDistTitle: "分野別研究プロジェクト分布",
      chartPubTitle: "学期別学術発表数",
      international: "国際",
      domestic: "国内",
      fieldTech: "工学・テクノロジー",
      fieldEnv: "環境科学",
      fieldEcon: "経済・経営",
      fieldSocial: "社会科学",
      sem1_2324: "23–24 第1学期",
      sem2_2324: "23–24 第2学期",
      sem1_2425: "24–25 第1学期",
      sem2_2425: "24–25 第2学期",
      upcomingTasks: "今後のタスク一覧",
      colTaskName: "タスク名",
      colModule: "管理モジュール",
      colAssignee: "担当者",
      colDeadline: "期限",
      colStatus: "状態",
      searchTasks: "タスク名、部署、担当者で検索...",
      modalTitle: "今後のタスク",
    },
    courses: {
      searchPlaceholder: "科目名または科目コードで検索...",
      allLevels: "すべての課程...",
      levelBachelor: "学士",
      levelMaster: "修士",
      levelPhd: "博士",
      colSttName: "番号 : 科目名",
      colCode: "科目コード",
      colLevel: "課程",
      colProgram: "教育プログラム",
      colLecturer: "担当教員",
      modalTitleAdd: "新規開講科目",
      modalTitleEdit: "開講科目の編集",
      tabInfo: "科目情報",
      tabLecturer: "担当教員",
      tabSchedule: "開講スケジュール",
      fieldCode: "科目コード",
      fieldName: "科目名",
      fieldLevel: "学位課程",
      fieldProgram: "教育プログラム",
      fieldLecturer: "主担当教員",
      fieldCoLecturer: "副担当教員",
      fieldLanguage: "授業言語",
      fieldStartDate: "開始予定日",
      fieldEndDate: "終了予定日",
      fieldCredits: "単位数",
      fieldAcademicYear: "年度",
      fieldStatus: "状態",
    },
    publications: {
      listTitle: "論文・特許一覧",
      searchPlaceholder: "論文名、著者、ISSNで検索...",
      allSemesters: "学期: すべて",
      allJournalTypes: "種別: すべて",
      colTitle: "論文・書籍・特許名",
      colAuthorsCount: "著者数",
      colAuthors: "著者",
      colJournalType: "掲載誌・会議種別",
      colJournalName: "誌名・出版社",
      colPublishDate: "発行年月",
      colSemester: "学期・年度",
      colEvidence: "承認ステータス",
      colIssn: "ISSN / ISBN",
      colVolPage: "巻 / 号",
      colBudget: "研究助成金",
      colLanguage: "言語",
      colTopic: "関連課題",
      colGroup: "研究グループ",
      colProofFile: "証明書類",
      colPages: "ページ数",
      colLink: "DOI / リンク",
      modalTitle: "著作・特許報告",
    },
    masterGuide: {
      listTitle: "修士論文指導一覧",
      searchPlaceholder: "学生名、論文題目、指導教員で検索...",
      colStudentCode: "学籍番号",
      colStudent: "院生氏名",
      colThesis: "修士論文題目",
      colCohort: "クラス・期生",
      colDegreeProgram: "課程 / プログラム",
      colDegree: "課程",
      colProgram: "教育プログラム",
      colStatus: "進捗状況",
      colDefenseDate: "審査予定日",
      colSupervisor: "指導教員",
      colCoSupervisor: "副指導教員",
      colLanguage: "執筆言語",
      colStartDate: "開始日",
      colNotes: "審査計画メモ",
      detailSuffix: "修士論文",
      modalTitle: "修士論文",
    },
    bachelorGuide: {
      listTitle: "学士論文指導一覧",
      searchPlaceholder: "学生名または卒業研究題目で検索...",
      colStudentCode: "学籍番号",
      colStudent: "学生氏名",
      colCapstone: "卒業研究題目",
      colStatus: "進捗状況",
      colCohort: "クラス・期生",
      colClassName: "クラス",
      colCohortOnly: "期生",
      colProgram: "専攻・プログラム",
      colAssignDate: "配属日",
      colExpectedEnd: "完了予定日",
      colProgress: "進捗率 (%)",
      colSupervisor: "指導教員",
      colLanguage: "言語",
      colNotes: "進捗メモ",
      detailSuffix: "卒業研究",
      modalTitle: "卒業研究",
    },
    studentResearch: {
      listTitle: "学生科学研究プロジェクト一覧",
      searchPlaceholder: "課題名、学生、指導教員で検索...",
      colTopicCode: "課題コード",
      colTopic: "研究課題名",
      colField: "研究分野",
      colLevel: "区分",
      colStatus: "状態",
      colStudents: "参加学生",
      colCohort: "クラス",
      colSupervisor: "指導教員",
      colReportDate: "報告予定日",
      colDuration: "実施期間",
      colLanguage: "言語",
      colNotes: "備考",
      modalTitle: "学生科学研究",
    },
    lecturerTopics: {
      listTitle: "教員研究プロジェクト一覧",
      searchPlaceholder: "課題コード、名称、代表者で検索...",
      colCode: "課題コード",
      colCodeTitle: "課題コード / 研究課題名",
      colTitle: "研究課題名",
      colLeader: "研究代表者",
      colUnit: "主管部署",
      colDuration: "実施期間",
      colEvaluation: "評価区分",
      colMembersCount: "メンバー数",
      colMembers: "研究分担者",
      colTopicType: "課題種別",
      colReward: "表彰・実績",
      colAcceptanceDate: "検収予定日",
      colProgram: "研究プログラム",
      colProofFile: "添付書類",
      modalTitle: "教員研究プロジェクト",
    },
    phd: {
      listTitle: "博士後期課程生一覧",
      searchPlaceholder: "院生名、論文題目、指導教員で検索...",
      colCandidateCode: "院生番号",
      colCandidate: "博士課程生氏名",
      colThesis: "博士論文題目",
      colCohort: "在籍期間",
      colStatus: "進捗状況",
      colUnit: "所属部門",
      colInstitution: "養成機関",
      colDegree: "学位",
      colSupervisor: "指導教員",
      colNotes: "進捗メモ",
      detailSuffix: "博士課程プロフィール",
      modalTitle: "博士後期課程生",
    },
    lecturerInfo: {
      listTitle: "教員情報一覧",
      searchPlaceholder: "氏名、職位で検索...",
      colCode: "教員番号",
      colUnit: "所属学部・部門",
      colName: "教員氏名",
      colTitle: "職位・学位",
      colEnglishCert: "英語資格",
      colItCert: "IT資格",
      colLeadBooks: "主著書数",
      colCoBooks: "共著書数",
      colPhdAdvisees: "博士指導数",
      colBachelorAdvisees: "学士指導数",
      colProjectsLed: "主宰課題数",
      colPassport: "旅券情報",
      detailSuffix: "教員プロフィール",
      modalTitle: "教員情報",
    },
    certificate: {
      listTitle: "教育・教職資格一覧",
      searchPlaceholder: "氏名、専門分野で検索...",
      colLecturerCode: "教員番号",
      colUnit: "所属学部・部門",
      colCertNumber: "資格証番号",
      colIssueDate: "交付日",
      colIssuedBy: "発行機関",
      colCertStatus: "有効性・状態",
      colName: "教員氏名",
      colDob: "生年月日",
      colBirthPlace: "出身地",
      colGender: "性別",
      colDegree: "学位",
      colMajor: "専門分野",
      colEntryYear: "入職年",
      colCertTypes: "保有資格種別",
      colPedagogy: "大学教授法資格",
      colManager: "教育管理職資格",
      colItBasic: "IT基礎資格",
      colItAdvanced: "IT応用資格",
      detailSuffix: "資格記録",
      modalTitle: "教育・教職資格",
    },
    accounts: {
      totalLabel: "総アカウント数",
      totalSub: "システム利用者",
      activeLabel: "有効",
      activeSub: "アクセス権あり",
      lockedLabel: "ロック中",
      lockedSub: "権限確認待ち",
      listTitle: "アカウント一覧",
      searchPlaceholder: "部署、IDコード、メールで検索...",
      colUnit: "所属部署",
      colCode: "IDコード",
      colFullName: "氏名",
      colEmail: "メールアドレス",
      colRole: "役割",
      colStatus: "ステータス",
      modalTitle: "ユーザーアカウント",
    },
    conference: {
      listTitle: "国際学術会議一覧",
      searchPlaceholder: "会議名、開催地、分野で検索...",
      colConference: "会議名",
      colOrganizer: "主催機関",
      colDeadline: "投稿締切",
      colEventDates: "開催日程",
      colLocation: "開催地",
      colField: "研究分野",
      colStatus: "対応状況",
      modalTitle: "国際学術会議",
    },
  },
};
