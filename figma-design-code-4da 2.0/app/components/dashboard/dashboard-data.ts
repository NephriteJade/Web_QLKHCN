import type { Language } from "@/i18n/translations";

/** Attachment metadata saved alongside each record in localStorage. */
export interface AttachmentMeta {
  name: string;
  size: number;
  uploadedAt: string;
  mimeType?: string;
}

/** Approval lifecycle shared by every academic record. */
export type ApprovalStatus = "pending" | "approved" | "supplement";

export interface WorkflowFields {
  approvalStatus?: ApprovalStatus;
  approvalNote?: string;
  approvalUpdatedAt?: string;
  submittedBy?: string;
  approvedBy?: string;
  attachment?: AttachmentMeta | null;
}

export interface CourseRow extends WorkflowFields {
  stt: string;
  name: string;
  code?: string;
  level?: string;
  program?: string;
  credits?: number;
  academicYear?: string;
  lecturer?: string;
  coLecturer?: string;
  language?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
  notes?: string;
}

export const INITIAL_COURSES: CourseRow[] = [
  { stt: "01", name: "Phương pháp luận nghiên cứu khoa học", code: "RES1001", level: "Thạc sĩ", program: "Khoa học máy tính", credits: 3, academicYear: "2025-2026", lecturer: "Phó giáo sư Lê Thu Hà", coLecturer: "Chưa có đồng hướng dẫn", language: "Tiếng Anh", startDate: "01/09/2025", endDate: "20/12/2025", status: "Đang diễn ra" },
  { stt: "02", name: "Khoa học dữ liệu và trí tuệ nhân tạo", code: "DSA2002", level: "Thạc sĩ", program: "Khoa học máy tính", credits: 3, academicYear: "2025-2026", lecturer: "TS. Nguyễn Hoàng Nam", coLecturer: "Chưa có đồng hướng dẫn", language: "Tiếng Anh", startDate: "01/09/2025", endDate: "20/12/2025", status: "Đang diễn ra" },
  { stt: "03", name: "Công nghệ môi trường bền vững", code: "ENV3003", level: "Thạc sĩ", program: "Kỹ thuật môi trường", credits: 3, academicYear: "2025-2026", lecturer: "PGS. TS. Trần Thu Hương", coLecturer: "Chưa có đồng hướng dẫn", language: "Tiếng Anh", startDate: "05/09/2025", endDate: "22/12/2025", status: "Đang diễn ra" },
  { stt: "04", name: "Quản trị kinh doanh quốc tế", code: "IBA4004", level: "Thạc sĩ", program: "Quản trị kinh doanh", credits: 3, academicYear: "2025-2026", lecturer: "GS. TS. Vũ Đình Lãm", coLecturer: "Chưa có đồng hướng dẫn", language: "Tiếng Anh", startDate: "08/09/2025", endDate: "24/12/2025", status: "Đang diễn ra" },
  { stt: "05", name: "Công nghệ nano và vật liệu tiên tiến", code: "NAN5005", level: "Cử nhân", program: "Công nghệ nano", credits: 2, academicYear: "2025-2026", lecturer: "TS. Đỗ Xuân Bách", coLecturer: "Chưa có đồng hướng dẫn", language: "Tiếng Việt", startDate: "10/09/2025", endDate: "28/12/2025", status: "Đang diễn ra" },
  { stt: "06", name: "Kỹ thuật xây dựng công trình ngầm", code: "CIV6006", level: "Cử nhân", program: "Kỹ thuật xây dựng", credits: 3, academicYear: "2025-2026", lecturer: "TS. Phạm Đức Anh", coLecturer: "Chưa có đồng hướng dẫn", language: "Tiếng Việt", startDate: "10/09/2025", endDate: "28/12/2025", status: "Đang diễn ra" },
];

export interface NotificationItem {
  id: string;
  title: string;
  content: string;
  time: string;
  category: "NCKH" | "Báo cáo" | "Hội thảo" | "Đào tạo" | "Hệ thống";
  read: boolean;
  /** Navigation target when the notification is clicked. */
  targetView?: string;
  /** Pre-translated payload so generated notifications follow VI / EN / JA. */
  i18n?: Partial<Record<Language, { title: string; content: string }>>;
}

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "Phê duyệt đề tài NCKH sinh viên VJU-2025",
    content: "Đề tài 'Hành vi phân loại rác của sinh viên tại Hà Nội' đã được Hội đồng Khoa học thông qua với điểm số 92/100.",
    time: "10 phút trước",
    category: "NCKH",
    read: false,
    targetView: "student-research",
  },
  {
    id: "notif-2",
    title: "Hạn nộp báo cáo tiến độ học kỳ 1 (2025-2026)",
    content: "Đề nghị các nhóm nghiên cứu hoàn thành biểu mẫu minh chứng xuất bản trước ngày 15/10/2025.",
    time: "2 giờ trước",
    category: "Báo cáo",
    read: false,
    targetView: "publications",
  },
  {
    id: "notif-3",
    title: "Lịch Diễn đàn quốc tế về Phát triển bền vững 2025",
    content: "Diễn đàn hợp tác khoa học Việt - Nhật sẽ diễn ra từ ngày 15-17/12/2025 tại Tokyo và Hà Nội.",
    time: "1 ngày trước",
    category: "Hội thảo",
    read: false,
    targetView: "conference",
  },
  {
    id: "notif-4",
    title: "Cập nhật danh sách học phần giảng dạy K68",
    content: "Phòng Đào tạo đã đồng bộ 42 học phần mới cho năm học 2026-2027 vào hệ thống.",
    time: "3 ngày trước",
    category: "Đào tạo",
    read: true,
    targetView: "courses",
  },
];

// Dữ liệu Tổng quan KHCN (Image 3)
export interface OverviewTask extends WorkflowFields {
  stt: string;
  title: string;
  department: string;
  assignee: string;
  deadline: string;
  status: "need_supplement" | "processing" | "on_time" | "done";
  statusText: string;
  notes?: string;
}

export const OVERVIEW_TASKS: OverviewTask[] = [
  {
    stt: "01",
    title: "Hoàn thiện minh chứng công bố quốc tế",
    department: "Công bố khoa học",
    assignee: "Nguyễn Minh Anh",
    deadline: "12/10/2025",
    status: "need_supplement",
    statusText: "Cần bổ sung",
  },
  {
    stt: "02",
    title: "Nộp báo cáo chuyên đề nghiên cứu sinh đợt 2",
    department: "Nghiên cứu sinh",
    assignee: "PGS. TS. Lê Thu Hà",
    deadline: "20/10/2025",
    status: "processing",
    statusText: "Đang xử lý",
  },
  {
    stt: "03",
    title: "Rà soát hồ sơ chứng chỉ giảng viên cơ hữu",
    department: "Chứng chỉ sư phạm",
    assignee: "Trần Quốc Huy",
    deadline: "25/10/2025",
    status: "on_time",
    statusText: "Đúng hạn",
  },
  {
    stt: "04",
    title: "Gửi bài tham luận Diễn đàn quốc tế Tokyo",
    department: "Hội thảo khoa học",
    assignee: "GS. TS. Vũ Đình Lãm",
    deadline: "30/10/2025",
    status: "done",
    statusText: "Đã hoàn thành",
  },
];

// Dữ liệu Báo cáo sách văn bằng (Image 5)
export interface PublicationRecord extends WorkflowFields {
  stt: string;
  title: string;
  authorsCount: number;
  authors: string;
  journalType: string;
  journalName: string;
  publishDate: string;
  semesterYear: string;
  evidenceCode: "updated" | "need_supplement";
  evidenceCodeText: string;
  issn: string;
  volumeIssuePage: string;
  pages?: string;
  budget: string;
  category: string;
  link: string;
  language: string;
  topic: string;
  researchGroup: string;
  proofFile: string;
  notes?: string;
}

export const INITIAL_PUBLICATIONS: PublicationRecord[] = [
  {
    stt: "01",
    title: "Vật liệu xanh cho phát triển đô thị bền vững",
    authorsCount: 2,
    authors: "Trần Quốc Huy, Lê Thu Hà",
    journalType: "Tạp chí quốc tế",
    journalName: "Journal of Sustainable Materials",
    publishDate: "15/09/2025",
    semesterYear: "Học kỳ 1 / 2025-2026",
    evidenceCode: "updated",
    evidenceCodeText: "Đã cập nhật",
    issn: "0000-0000",
    volumeIssuePage: "Tập 12 / Số 3 / 145-158",
    budget: "35.000.000 VNĐ",
    category: "Kỹ thuật môi trường",
    link: "https://example.org/xep-tai-lieu-xanh",
    language: "Tiếng Anh",
    topic: "VJU-NH-2025-01: Vật liệu xanh",
    researchGroup: "Vật liệu & Phát triển bền vững",
    proofFile: "Đề tài hoàn chỉnh.pdf (2.4 MB)",
    approvalStatus: "approved",
  },
  {
    stt: "02",
    title: "Chuyển đổi số trong quản trị đại học",
    authorsCount: 1,
    authors: "Nguyễn Minh Anh",
    journalType: "Hội thảo quốc tế",
    journalName: "IEEE Conference on Digital University",
    publishDate: "08/2025",
    semesterYear: "Học kỳ 1 / 2025-2026",
    evidenceCode: "need_supplement",
    evidenceCodeText: "Cần bổ sung",
    issn: "2145-8902",
    volumeIssuePage: "Tập 4 / pp. 88-96",
    budget: "20.000.000 VNĐ",
    category: "Khoa học dữ liệu",
    link: "https://example.org/digital-vju",
    language: "Tiếng Anh",
    topic: "VJU-IT-2025-02",
    researchGroup: "Nhóm Khoa học dữ liệu",
    proofFile: "Ban-thao-chuyen-doi-so.pdf (1.8 MB)",
    approvalStatus: "pending",
    submittedBy: "PGS. TS. Trần Thu Hương",
  },
];

// Dữ liệu Hướng dẫn Cao học (Image 6)
export interface MasterThesisRecord extends WorkflowFields {
  stt: string;
  studentCode?: string;
  studentName: string;
  thesisName: string;
  classCohort: string;
  degree: string;
  program: string;
  status: "doing" | "pending_defense" | "defended";
  statusText: string;
  defenseDate: string;
  supervisor: string;
  coSupervisor: string;
  language: string;
  startDate: string;
  notes: string;
}

export const INITIAL_MASTER_THESES: MasterThesisRecord[] = [
  {
    stt: "01",
    studentName: "Nguyễn Hà My",
    thesisName: "Đánh giá chất lượng nước tại lưu vực sông Hồng",
    classCohort: "MEE / K2023",
    degree: "Thạc sĩ",
    program: "Kỹ thuật môi trường",
    status: "doing",
    statusText: "Đang thực hiện",
    defenseDate: "20/12/2025 (dự kiến)",
    supervisor: "Phó giáo sư Lê Thu Hà",
    coSupervisor: "Chưa có đồng hướng dẫn",
    language: "Tiếng Anh",
    startDate: "10/02/2025",
    notes: "Đang hoàn thiện phân tích mẫu nước và chuẩn bị bản thảo luận văn để gửi giảng viên góp ý.",
    approvalStatus: "approved",
  },
  {
    stt: "02",
    studentName: "Trần Minh Đức",
    thesisName: "Ứng dụng học máy trong dự báo nhu cầu năng lượng",
    classCohort: "MSE / K2023",
    degree: "Thạc sĩ",
    program: "Khoa học máy tính",
    status: "pending_defense",
    statusText: "Chờ bảo vệ",
    defenseDate: "15/11/2025",
    supervisor: "Tiến sĩ Trần Quốc Huy",
    coSupervisor: "GS. TS. Vũ Đình Lãm",
    language: "Tiếng Anh",
    startDate: "01/09/2024",
    notes: "Đã hoàn thành bảo vệ cấp cơ sở, đang làm thủ tục phản biện độc lập.",
    approvalStatus: "pending",
    submittedBy: "TS. Nguyễn Hoàng Nam",
  },
];

// Dữ liệu Hướng dẫn Đại học (Image 7)
export interface BachelorThesisRecord extends WorkflowFields {
  stt: string;
  studentCode?: string;
  studentName: string;
  capstoneName: string;
  status: "doing" | "defended";
  statusText: string;
  classCohort: string;
  className?: string;
  cohort?: string;
  program: string;
  assignDate: string;
  supervisorDate: string;
  expectedEndDate: string;
  progressPercent: number;
  supervisor: string;
  language: string;
  notes: string;
}

export const INITIAL_BACHELOR_THESES: BachelorThesisRecord[] = [
  {
    stt: "01",
    studentName: "Lê Minh Khang",
    capstoneName: "Xây dựng nền tảng học tập tiếng Nhật trực tuyến",
    status: "doing",
    statusText: "Đang thực hiện",
    classCohort: "BJS / K2022",
    program: "Nhật Bản học",
    assignDate: "05/09/2025",
    supervisorDate: "08/09/2025",
    expectedEndDate: "18/01/2026",
    progressPercent: 60,
    supervisor: "Phó giáo sư Lê Thu Hà",
    language: "Tiếng Việt",
    notes: "Đã hoàn thành thiết kế giao diện; đang phát triển nội dung bài học và tính năng luyện tập.",
    approvalStatus: "approved",
  },
  {
    stt: "02",
    studentName: "Nguyễn Bảo Ngọc",
    capstoneName: "Văn hóa doanh nghiệp Nhật Bản tại Việt Nam",
    status: "doing",
    statusText: "Đang thực hiện",
    classCohort: "BJS / K2022",
    program: "Nhật Bản học",
    assignDate: "05/09/2025",
    supervisorDate: "08/09/2025",
    expectedEndDate: "20/01/2026",
    progressPercent: 50,
    supervisor: "TS. Nguyễn Hoàng Nam",
    language: "Tiếng Nhật",
    notes: "Đang khảo sát thực địa tại các doanh nghiệp FDI Nhật Bản tại Hà Nội.",
    approvalStatus: "supplement",
    approvalNote: "Bổ sung bảng khảo sát đã ký xác nhận của doanh nghiệp.",
    submittedBy: "Lê Văn Nam",
  },
];

// Dữ liệu NCKH Sinh viên (Image 8)
export interface StudentResearchRecord extends WorkflowFields {
  stt: string;
  topicCode?: string;
  topicName: string;
  level: string;
  field?: string;
  status: "doing" | "pending_report" | "done";
  statusText: string;
  students: string;
  classCohort: string;
  supervisor: string;
  reportDate: string;
  startDate: string;
  language: string;
  notes: string;
}

export const INITIAL_STUDENT_RESEARCH: StudentResearchRecord[] = [
  {
    stt: "01",
    topicName: "Hành vi phân loại rác của sinh viên tại Hà Nội",
    level: "Cấp trường",
    status: "doing",
    statusText: "Đang thực hiện / Chưa xếp loại",
    students: "Nguyễn Bảo Ngọc, Lê Minh Khang",
    classCohort: "BJS-K2022",
    supervisor: "Phó giáo sư Lê Thu Hà",
    reportDate: "18/12/2025 - dự kiến",
    startDate: "01/2025 - 12/2025",
    language: "Tiếng Việt",
    notes: "Đã hoàn thành khảo sát, đang tổng hợp và phân tích dữ liệu.",
    approvalStatus: "approved",
  },
  {
    stt: "02",
    topicName: "Trợ lý học tiếng Nhật ứng dụng Trí tuệ nhân tạo",
    level: "Cấp trường",
    status: "pending_report",
    statusText: "Chờ báo cáo",
    students: "Trần Gia Hân, Cù Bảo Anh",
    classCohort: "BCS-K2022",
    supervisor: "Tiến sĩ Trần Quốc Huy",
    reportDate: "05/11/2025",
    startDate: "03/2025 - 11/2025",
    language: "Tiếng Việt",
    notes: "Đang kiểm thử mô hình NLP trên tập dữ liệu ngữ cảnh VJU.",
    approvalStatus: "pending",
    submittedBy: "Nguyễn Bảo Ngọc",
  },
];

// Dữ liệu Đề tài giảng viên (Image 9)
export interface FacultyTopicRecord extends WorkflowFields {
  stt: string;
  code: string;
  title: string;
  leader: string;
  unit: string;
  duration: string;
  evaluation: string;
  membersCount: number;
  members: string;
  topicType: string;
  reward: string;
  acceptanceDate: string;
  projectProgram: string;
  proofFile: string;
}

export const INITIAL_FACULTY_TOPICS: FacultyTopicRecord[] = [
  {
    stt: "01",
    code: "VJU-NH-2025-01",
    title: "Vật liệu xanh cho đô thị bền vững",
    leader: "Tiến sĩ Trần Quốc Huy",
    unit: "Nhóm Kỹ thuật môi trường",
    duration: "01/01/2025 - 31/12/2026",
    evaluation: "Chưa xếp loại - Đang thực hiện",
    membersCount: 3,
    members: "Lê Thu Hà, Vũ Đức Long, Nguyễn Hà My",
    topicType: "Đề tài nghiên cứu cấp cơ sở",
    reward: "Chưa có",
    acceptanceDate: "15/12/2026 - dự kiến",
    projectProgram: "Nghiên cứu phát triển bền vững 2025-2030",
    proofFile: "* Thuyết minh đề tài.pdf - 1.8 megabyte",
    approvalStatus: "approved",
  },
  {
    stt: "02",
    code: "VJU-NN-2025-02",
    title: "Chuyển đổi số trong giáo dục đại học định hướng Nhật Bản",
    leader: "Nguyễn Minh Anh",
    unit: "Nhóm Khoa học dữ liệu",
    duration: "03/01/2025 - 28/12/2027",
    evaluation: "Chưa xếp loại",
    membersCount: 4,
    members: "Trần Thu Hương, Đỗ Xuân Bách, Mori Takahashi",
    topicType: "Đề tài hợp tác quốc tế",
    reward: "Khen thưởng cấp ĐHQGHN",
    acceptanceDate: "20/12/2027",
    projectProgram: "Chiến lược chuyển đổi số VJU",
    proofFile: "* Đề cương chi tiết.pdf - 2.2 megabyte",
    approvalStatus: "pending",
    submittedBy: "TS. Nguyễn Hoàng Nam",
  },
];

// Dữ liệu Nghiên cứu sinh (Image 10)
export interface PhdCandidateRecord extends WorkflowFields {
  stt: string;
  candidateCode?: string;
  candidateName: string;
  thesis: string;
  cohort: string;
  status: "doing" | "pending_defense";
  statusText: string;
  unit: string;
  institution: string;
  degree: string;
  supervisor: string;
  notes: string;
}

export const INITIAL_PHD_CANDIDATES: PhdCandidateRecord[] = [
  {
    stt: "01",
    candidateName: "Nguyễn Thành Trung",
    thesis: "Vật liệu hấp phụ cho xử lý nước thải công nghiệp",
    cohort: "2023 - 2026",
    status: "doing",
    statusText: "Đang nghiên cứu",
    unit: "Nhóm Kỹ thuật môi trường",
    institution: "Trường Đại học Việt Nhật",
    degree: "Tiến sĩ",
    supervisor: "Phó giáo sư Lê Thu Hà; Tiến sĩ Trần Quốc Huy",
    notes: "Đã báo cáo chuyên đề 1, dự kiến báo cáo tiến độ vào tháng 12/2025.",
    approvalStatus: "approved",
  },
  {
    stt: "02",
    candidateName: "Lê Hoài Phương",
    thesis: "Mô hình quản trị đổi mới sáng tạo trong đại học",
    cohort: "2022 - 2025",
    status: "pending_defense",
    statusText: "Chờ bảo vệ",
    unit: "Kinh tế và Quản trị",
    institution: "Trường Đại học Việt Nhật",
    degree: "Tiến sĩ",
    supervisor: "Tiến sĩ Nguyễn Minh Anh",
    notes: "Đã công bố 2 bài báo ISI Q2, đang hoàn thiện hồ sơ bảo vệ cấp cơ sở.",
    approvalStatus: "pending",
    submittedBy: "PGS. TS. Lê Thu Hà",
  },
];

// Dữ liệu Thông tin giảng viên (Image 11)
export interface FacultyProfileRecord extends WorkflowFields {
  stt: string;
  lecturerCode?: string;
  fullName: string;
  title: string;
  unit?: string;
  englishCert: string;
  itCert: string;
  leadBooks: number;
  coBooks: number;
  phdAdvisees: number;
  bachelorAdvisees: number;
  projectsLed: number;
  passport: string;
}

export const INITIAL_FACULTY_PROFILES: FacultyProfileRecord[] = [
  {
    stt: "01",
    fullName: "Phó giáo sư Lê Thu Hà",
    title: "Phó giáo sư",
    englishCert: "IELTS 7.5 - Cấp ngày 15/04/2025",
    itCert: "Ứng dụng công nghệ thông tin nâng cao - Cấp ngày 20/06/2024",
    leadBooks: 2,
    coBooks: 3,
    phdAdvisees: 2,
    bachelorAdvisees: 4,
    projectsLed: 3,
    passport: "Hộ chiếu phổ thông - Phòng Hành chính tổng hợp - Hạn 13/07/2025",
  },
  {
    stt: "02",
    fullName: "Tiến sĩ Trần Quốc Huy",
    title: "Tiến sĩ",
    englishCert: "IELTS 7.0 - Cấp ngày 10/11/2024",
    itCert: "Ứng dụng công nghệ thông tin nâng cao - Cấp ngày 15/05/2024",
    leadBooks: 1,
    coBooks: 4,
    phdAdvisees: 1,
    bachelorAdvisees: 5,
    projectsLed: 2,
    passport: "Hộ chiếu công vụ - Hạn 05/09/2027",
  },
];

// Dữ liệu Chứng chỉ sư phạm (Image 12)
export interface CertificateRecord extends WorkflowFields {
  stt: string;
  lecturerCode?: string;
  fullName: string;
  dob: string;
  birthPlace: string;
  gender: string;
  unit?: string;
  academicDegree: string;
  major: string;
  entryYear: number;
  certNumber?: string;
  certTypes: string;
  issueDate?: string;
  issuedBy?: string;
  certStatus?: string;
  notes?: string;
  pedagogyCert: string;
  managerCert: string;
  itBasicCert: string;
  itAdvancedCert: string;
}

export const INITIAL_CERTIFICATES: CertificateRecord[] = [
  {
    stt: "01",
    fullName: "Lê Thu Hà",
    dob: "12/05/1980",
    birthPlace: "Hà Nội",
    gender: "Nữ",
    academicDegree: "Tiến sĩ",
    major: "Kỹ thuật môi trường",
    entryYear: 2006,
    certTypes: "nghiệp vụ sư phạm; cán bộ quản lý giáo dục; công nghệ thông tin cơ bản/nâng cao",
    pedagogyCert: "Đã có - Cấp ngày 18/08/2007",
    managerCert: "Đã có - Cấp ngày 12/06/2021",
    itBasicCert: "Có bản - Cấp ngày 20/06/2024",
    itAdvancedCert: "Đã có - Cấp ngày 20/06/2024",
  },
  {
    stt: "02",
    fullName: "Trần Quốc Huy",
    dob: "18/09/1983",
    birthPlace: "Hải Phòng",
    gender: "Nam",
    academicDegree: "Tiến sĩ",
    major: "Khoa học vật liệu",
    entryYear: 2010,
    certTypes: "nghiệp vụ sư phạm; công nghệ thông tin nâng cao",
    pedagogyCert: "Đã có - Cấp ngày 10/10/2011",
    managerCert: "Chưa có",
    itBasicCert: "Đã có",
    itAdvancedCert: "Đã có - Cấp ngày 15/05/2024",
  },
];

// Dữ liệu Tài khoản (Image 13)
export interface AccountRecord extends WorkflowFields {
  stt: string;
  unit: string;
  code: string;
  fullName?: string;
  email: string;
  role: string;
  status: "active" | "locked";
  statusText: string;
  notes?: string;
}

export const INITIAL_ACCOUNTS: AccountRecord[] = [
  {
    stt: "01",
    unit: "Ban Giám hiệu - Phòng Quản lý KH&CN",
    code: "AD-001",
    fullName: "TS. Nguyễn Hoàng Nam",
    email: "admin@vju.edu.vn",
    role: "Quản trị viên",
    status: "active",
    statusText: "Hoạt động",
  },
  {
    stt: "02",
    unit: "Khoa Công nghệ Thông tin & Truyền thông",
    code: "GV0012",
    fullName: "PGS. TS. Trần Thu Hương",
    email: "huong.tt@vju.edu.vn",
    role: "Giảng viên",
    status: "active",
    statusText: "Hoạt động",
  },
  {
    stt: "03",
    unit: "Chương trình Kỹ thuật Máy tính - Khóa K68",
    code: "21020001",
    fullName: "Lê Văn Nam",
    email: "nam.lv@vju.edu.vn",
    role: "Sinh viên",
    status: "active",
    statusText: "Hoạt động",
  },
  {
    stt: "04",
    unit: "Nhóm Kỹ thuật môi trường",
    code: "GV-002",
    fullName: "Phó giáo sư Lê Thu Hà",
    email: "lethuha@vju.ac.vn",
    role: "Giảng viên",
    status: "active",
    statusText: "Hoạt động",
  },
  {
    stt: "05",
    unit: "Nhóm Khoa học dữ liệu",
    code: "GV-003",
    fullName: "Tiến sĩ Trần Quốc Huy",
    email: "tranquochuy@vju.ac.vn",
    role: "Giảng viên",
    status: "active",
    statusText: "Hoạt động",
  },
];

// Dữ liệu Hội thảo khoa học (Image 14) - Danh mục sự kiện, không phải hồ sơ phê duyệt
export interface ConferenceRecord extends WorkflowFields {
  stt: string;
  conference: string;
  organizer?: string;
  deadline: string;
  eventDates: string;
  location: string;
  field: string;
  status: "open" | "upcoming" | "ended";
  statusText: string;
  notes?: string;
}

export const INITIAL_CONFERENCES: ConferenceRecord[] = [
  {
    stt: "01",
    conference: "Diễn đàn quốc tế về phát triển bền vững 2025",
    organizer: "Ban Khoa học Công nghệ",
    deadline: "20/10/2025",
    eventDates: "15-17/12/2025",
    location: "Tokyo, Nhật Bản",
    field: "Môi trường và Phát triển bền vững",
    status: "ended",
    statusText: "Đã kết thúc",
  },
  {
    stt: "02",
    conference: "Hội nghị khoa học Dữ liệu và AI châu Á",
    organizer: "Viện Nghiên cứu Khoa học Dữ liệu",
    deadline: "25/10/2025",
    eventDates: "10-12/03/2026",
    location: "Seoul, Hàn Quốc",
    field: "Khoa học dữ liệu",
    status: "upcoming",
    statusText: "Sắp diễn ra",
  },
];

// Bảng ánh xạ đa ngôn ngữ cho dữ liệu mẫu VJU (VI -> EN / JA)
const SAMPLE_DATA_I18N: Record<string, { en: string; ja: string }> = {
  // Notifications
  "Phê duyệt đề tài NCKH sinh viên VJU-2025": { en: "Approval of VJU-2025 Student Research Project", ja: "VJU-2025 学生科学研究プロジェクト承認" },
  "Đề tài 'Hành vi phân loại rác của sinh viên tại Hà Nội' đã được Hội đồng Khoa học thông qua với điểm số 92/100.": { en: "The project 'Waste sorting behavior of students in Hanoi' was approved by the Science Council with 92/100.", ja: "「ハノイにおける学生の廃棄物分別行動」課題が科学評議会により92/100点で承認されました。" },
  "10 phút trước": { en: "10 mins ago", ja: "10分前" },
  "Hạn nộp báo cáo tiến độ học kỳ 1 (2025-2026)": { en: "Semester 1 (2025-2026) Progress Report Deadline", ja: "2025-2026年度 第1学期 進捗報告提出期限" },
  "Đề nghị các nhóm nghiên cứu hoàn thành biểu mẫu minh chứng xuất bản trước ngày 15/10/2025.": { en: "Research groups are requested to submit publication evidence forms before Oct 15, 2025.", ja: "各研究グループは2025年10月15日までに出版証明書類の提出を完了してください。" },
  "2 giờ trước": { en: "2 hours ago", ja: "2時間前" },
  "Lịch Diễn đàn quốc tế về Phát triển bền vững 2025": { en: "2025 International Forum on Sustainable Development Schedule", ja: "2025年持続可能な開発国際フォーラム日程" },
  "Diễn đàn hợp tác khoa học Việt - Nhật sẽ diễn ra từ ngày 15-17/12/2025 tại Tokyo và Hà Nội.": { en: "The Vietnam-Japan Science Cooperation Forum will take place Dec 15-17, 2025 in Tokyo and Hanoi.", ja: "日越科学協力フォーラムは2025年12月15日〜17日に東京とハノイで開催されます。" },
  "1 ngày trước": { en: "1 day ago", ja: "1日前" },
  "Cập nhật danh sách học phần giảng dạy K68": { en: "Updated K68 Teaching Course List", ja: "K68 開講科目リストの更新" },
  "Phòng Đào tạo đã đồng bộ 42 học phần mới cho năm học 2026-2027 vào hệ thống.": { en: "Academic Affairs synced 42 new courses for academic year 2026-2027.", ja: "教務部は2026-2027年度の新規42科目をシステムに同期しました。" },
  "3 ngày trước": { en: "3 days ago", ja: "3日前" },
  "NCKH": { en: "Research", ja: "研究" },
  "Báo cáo": { en: "Reports", ja: "報告" },
  "Hội thảo": { en: "Conferences", ja: "会議" },
  "Đào tạo": { en: "Training", ja: "教育" },
  "Hệ thống": { en: "System", ja: "システム" },
  "Vừa xong": { en: "Just now", ja: "たった今" },
  "Bổ sung bảng khảo sát đã ký xác nhận của doanh nghiệp.": { en: "Please add the survey form signed by the enterprise.", ja: "企業の署名済みアンケート調査票を追加してください。" },

  // Common values, degrees, languages, levels
  "Cử nhân": { en: "Bachelor", ja: "学士" },
  "Thạc sĩ": { en: "Master", ja: "修士" },
  "Tiến sĩ": { en: "PhD", ja: "博士" },
  "Phó giáo sư": { en: "Associate Professor", ja: "准教授" },
  "Tiếng Anh": { en: "English", ja: "英語" },
  "Tiếng Việt": { en: "Vietnamese", ja: "ベトナム語" },
  "Tiếng Nhật": { en: "Japanese", ja: "日本語" },
  "Khoa học máy tính": { en: "Computer Science", ja: "計算機科学" },
  "Kỹ thuật môi trường": { en: "Environmental Engineering", ja: "環境工学" },
  "Quản trị kinh doanh": { en: "Business Administration", ja: "経営管理学" },
  "Công nghệ nano": { en: "Nanotechnology", ja: "ナノテクノロジー" },
  "Kỹ thuật xây dựng": { en: "Civil Engineering", ja: "土木工学" },
  "Khoa học dữ liệu": { en: "Data Science", ja: "データサイエンス" },
  "Nhật Bản học": { en: "Japanese Studies", ja: "日本学" },
  "Khoa học vật liệu": { en: "Materials Science", ja: "材料科学" },
  "Cấp trường": { en: "University Level", ja: "学内レベル" },
  "Chưa có đồng hướng dẫn": { en: "No co-supervisor", ja: "副指導教員なし" },
  "Chưa có": { en: "None", ja: "なし" },
  "Đã có": { en: "Available", ja: "取得済み" },
  "Nam": { en: "Male", ja: "男性" },
  "Nữ": { en: "Female", ja: "女性" },
  "Hà Nội": { en: "Hanoi", ja: "ハノイ" },
  "Hải Phòng": { en: "Hai Phong", ja: "ハイフォン" },
  "Trường Đại học Việt Nhật": { en: "Vietnam Japan University", ja: "日越大学" },

  // Courses
  "Phương pháp luận nghiên cứu khoa học": { en: "Scientific Research Methodology", ja: "科学研究方法論" },
  "Khoa học dữ liệu và trí tuệ nhân tạo": { en: "Data Science and Artificial Intelligence", ja: "データサイエンスと人工知能" },
  "Công nghệ môi trường bền vững": { en: "Sustainable Environmental Technology", ja: "持続可能な環境技術" },
  "Quản trị kinh doanh quốc tế": { en: "International Business Administration", ja: "国際経営管理" },
  "Công nghệ nano và vật liệu tiên tiến": { en: "Nanotechnology and Advanced Materials", ja: "ナノテクノロジーと先端材料" },
  "Kỹ thuật xây dựng công trình ngầm": { en: "Underground Construction Engineering", ja: "地下構造物建設工学" },

  // Overview tasks
  "Hoàn thiện minh chứng công bố quốc tế": { en: "Complete international publication evidence", ja: "国際論文の証明書類を完成させる" },
  "Công bố khoa học": { en: "Scientific Publications", ja: "学術出版" },
  "Cần bổ sung": { en: "Needs Supplement", ja: "補足が必要" },
  "Nộp báo cáo chuyên đề nghiên cứu sinh đợt 2": { en: "Submit PhD thematic report (Phase 2)", ja: "博士課程研究報告書の提出（第2期）" },
  "Nghiên cứu sinh": { en: "PhD Candidates", ja: "博士課程" },
  "Đang xử lý": { en: "In Review", ja: "審査中" },
  "Rà soát hồ sơ chứng chỉ giảng viên cơ hữu": { en: "Review full-time faculty certificate records", ja: "専任教員の資格書類の確認" },
  "Chứng chỉ sư phạm": { en: "Teaching Certificates", ja: "教育資格" },
  "Đúng hạn": { en: "On Time", ja: "期限内" },
  "Gửi bài tham luận Diễn đàn quốc tế Tokyo": { en: "Submit paper to Tokyo International Forum", ja: "東京国際フォーラムへの論文提出" },
  "Hội thảo khoa học": { en: "Scientific Conferences", ja: "学術会議" },
  "Đã hoàn thành": { en: "Completed", ja: "完了" },

  // Publications
  "Vật liệu xanh cho phát triển đô thị bền vững": { en: "Green Materials for Sustainable Urban Development", ja: "持続可能な都市開発のためのグリーン材料" },
  "Tạp chí quốc tế": { en: "International Journal", ja: "国際学術誌" },
  "Học kỳ 1 / 2025-2026": { en: "Semester 1 / 2025-2026", ja: "2025-2026 第1学期" },
  "Đã cập nhật": { en: "Updated", ja: "更新済み" },
  "Tập 12 / Số 3 / 145-158": { en: "Vol. 12 / Issue 3 / pp. 145-158", ja: "第12巻 / 第3号 / 145-158頁" },
  "Vật liệu & Phát triển bền vững": { en: "Materials & Sustainable Development", ja: "材料・持続可能開発グループ" },
  "Chuyển đổi số trong quản trị đại học": { en: "Digital Transformation in University Governance", ja: "大学ガバナンスにおけるデジタルトランスフォーメーション" },
  "Hội thảo quốc tế": { en: "International Conference", ja: "国際会議" },
  "Nhóm Khoa học dữ liệu": { en: "Data Science Group", ja: "データサイエンスグループ" },

  // Master & Bachelor
  "Đánh giá chất lượng nước tại lưu vực sông Hồng": { en: "Water Quality Assessment in the Red River Basin", ja: "紅河流域における水質評価" },
  "Đang thực hiện": { en: "In Progress", ja: "進行中" },
  "20/12/2025 (dự kiến)": { en: "20/12/2025 (expected)", ja: "2025/12/20 (予定)" },
  "Đang hoàn thiện phân tích mẫu nước và chuẩn bị bản thảo luận văn để gửi giảng viên góp ý.": { en: "Finalizing water sample analysis and preparing thesis draft for advisor feedback.", ja: "水質サンプル分析を完了し、指導教員への提出用草稿を準備中。" },
  "Ứng dụng học máy trong dự báo nhu cầu năng lượng": { en: "Machine Learning for Energy Demand Forecasting", ja: "機械学習を用いたエネルギー需要予測" },
  "Chờ bảo vệ": { en: "Pending Defense", ja: "審査待ち" },
  "Đã hoàn thành bảo vệ cấp cơ sở, đang làm thủ tục phản biện độc lập.": { en: "Passed department defense; undergoing independent peer review.", ja: "学内予備審査に合格し、外部査読手続き中。" },
  "Xây dựng nền tảng học tập tiếng Nhật trực tuyến": { en: "Building an Online Japanese Learning Platform", ja: "オンライン日本語学習プラットフォームの構築" },
  "Đã hoàn thành thiết kế giao diện; đang phát triển nội dung bài học và tính năng luyện tập.": { en: "UI design completed; developing lesson content and practice modules.", ja: "UI設計完了。レッスン内容と練習機能を開発中。" },
  "Văn hóa doanh nghiệp Nhật Bản tại Việt Nam": { en: "Japanese Corporate Culture in Vietnam", ja: "ベトナムにおける日本企業の企業文化" },
  "Đang khảo sát thực địa tại các doanh nghiệp FDI Nhật Bản tại Hà Nội.": { en: "Conducting field surveys at Japanese FDI enterprises in Hanoi.", ja: "ハノイの日系FDI企業にて現地調査を実施中。" },

  // Student Research
  "Hành vi phân loại rác của sinh viên tại Hà Nội": { en: "Waste Sorting Behavior of University Students in Hanoi", ja: "ハノイにおける大学生のごみ分別行動" },
  "Đang thực hiện / Chưa xếp loại": { en: "In Progress / Ungraded", ja: "進行中 / 未評価" },
  "18/12/2025 - dự kiến": { en: "18/12/2025 (expected)", ja: "2025/12/18 (予定)" },
  "Đã hoàn thành khảo sát, đang tổng hợp và phân tích dữ liệu.": { en: "Survey completed; aggregating and analyzing data.", ja: "アンケート調査を完了し、データ集計・分析中。" },
  "Trợ lý học tiếng Nhật ứng dụng Trí tuệ nhân tạo": { en: "AI-Powered Japanese Learning Assistant", ja: "AIを活用した日本語学習アシスタント" },
  "Chờ báo cáo": { en: "Pending Report", ja: "報告待ち" },
  "Đang kiểm thử mô hình NLP trên tập dữ liệu ngữ cảnh VJU.": { en: "Testing NLP model on VJU contextual dataset.", ja: "VJU文脈データセット上でNLPモデルをテスト中。" },

  // Faculty Topics
  "Vật liệu xanh cho đô thị bền vững": { en: "Green Materials for Sustainable Cities", ja: "持続可能な都市のためのグリーン材料" },
  "Nhóm Kỹ thuật môi trường": { en: "Environmental Engineering Group", ja: "環境工学研究グループ" },
  "Chưa xếp loại - Đang thực hiện": { en: "Ungraded - In Progress", ja: "未評価・進行中" },
  "Đề tài nghiên cứu cấp cơ sở": { en: "Institutional Research Project", ja: "学内基礎研究プロジェクト" },
  "15/12/2026 - dự kiến": { en: "15/12/2026 (expected)", ja: "2026/12/15 (予定)" },
  "Nghiên cứu phát triển bền vững 2025-2030": { en: "Sustainable Development Research 2025-2030", ja: "持続可能開発研究プログラム 2025-2030" },
  "Chuyển đổi số trong giáo dục đại học định hướng Nhật Bản": { en: "Digital Transformation in Japan-Oriented Higher Education", ja: "日本型高等教育におけるデジタルトランスフォーメーション" },
  "Chưa xếp loại": { en: "Ungraded", ja: "未評価" },
  "Đề tài hợp tác quốc tế": { en: "International Collaborative Project", ja: "国際共同研究プロジェクト" },
  "Khen thưởng cấp ĐHQGHN": { en: "VNU-level Commendation", ja: "ハノイ国家大学総長表彰" },
  "Chiến lược chuyển đổi số VJU": { en: "VJU Digital Transformation Strategy", ja: "VJU デジタル変革戦略" },

  // PhD
  "Vật liệu hấp phụ cho xử lý nước thải công nghiệp": { en: "Adsorbent Materials for Industrial Wastewater Treatment", ja: "産業廃水処理用吸着材料" },
  "Đang nghiên cứu": { en: "Researching", ja: "研究進行中" },
  "Đã báo cáo chuyên đề 1, dự kiến báo cáo tiến độ vào tháng 12/2025.": { en: "Completed Seminar 1; next progress report scheduled for Dec 2025.", ja: "専門ゼミ1を報告済み、2025年12月に進捗報告予定。" },
  "Mô hình quản trị đổi mới sáng tạo trong đại học": { en: "Innovation Governance Model in Universities", ja: "大学におけるイノベーション・ガバナンスモデル" },
  "Kinh tế và Quản trị": { en: "Economics and Management", ja: "経済・経営部門" },
  "Đã công bố 2 bài báo ISI Q2, đang hoàn thiện hồ sơ bảo vệ cấp cơ sở.": { en: "Published 2 ISI Q2 papers; preparing department defense dossier.", ja: "ISI Q2論文を2本発表済み、予備審査書類を準備中。" },

  // Accounts & Conferences
  "Phòng Khoa học và Đào tạo": { en: "Office of Science & Academic Affairs", ja: "科学・教育管理室" },
  "Nhóm Kinh tế và Quản trị": { en: "Economics & Management Group", ja: "経済・経営研究グループ" },
  "Quản trị viên": { en: "Administrator", ja: "管理者" },
  "Giảng viên": { en: "Lecturer", ja: "教員" },
  "Sinh viên": { en: "Student", ja: "学生" },
  "Hoạt động": { en: "Active", ja: "有効" },
  "Tạm khóa": { en: "Locked", ja: "ロック中" },
  "Diễn đàn quốc tế về phát triển bền vững 2025": { en: "International Forum on Sustainable Development 2025", ja: "持続可能な開発に関する国際フォーラム2025" },
  "Tokyo, Nhật Bản": { en: "Tokyo, Japan", ja: "東京、日本" },
  "Môi trường và Phát triển bền vững": { en: "Environment & Sustainable Development", ja: "環境と持続可能な開発" },
  "Chờ giải quyết": { en: "Pending", ja: "対応待ち" },
  "Hội nghị khoa học Dữ liệu và AI châu Á": { en: "Asia Conference on Data Science and AI", ja: "アジア・データサイエンス＆AI学術会議" },
  "Seoul, Hàn Quốc": { en: "Seoul, South Korea", ja: "ソウル、韓国" },
  "Đang giải quyết": { en: "In Progress", ja: "対応中" },

  // User departments (authService)
  "Ban Giám hiệu - Phòng Quản lý KH&CN": { en: "Board of Rectors - Office of S&T Management", ja: "学長室・科学技術管理室" },
  "Chương trình Kỹ thuật Máy tính - Khóa K68": { en: "Computer Engineering Program - Cohort K68", ja: "計算機工学プログラム - 第68期" },
  "Khoa Công nghệ Thông tin & Truyền thông": { en: "Faculty of Information & Communication Technology", ja: "情報通信技術学部" },

  // Faculty Profiles & Certificates & Proof Files
  "IELTS 7.5 - Cấp ngày 15/04/2025": { en: "IELTS 7.5 - Issued 15/04/2025", ja: "IELTS 7.5 - 2025年4月15日取得" },
  "IELTS 7.0 - Cấp ngày 10/11/2024": { en: "IELTS 7.0 - Issued 10/11/2024", ja: "IELTS 7.0 - 2024年11月10日取得" },
  "Ứng dụng công nghệ thông tin nâng cao - Cấp ngày 20/06/2024": { en: "Advanced IT Application - Issued 20/06/2024", ja: "高度IT応用資格 - 2024年6月20日取得" },
  "Ứng dụng công nghệ thông tin nâng cao - Cấp ngày 15/05/2024": { en: "Advanced IT Application - Issued 15/05/2024", ja: "高度IT応用資格 - 2024年5月15日取得" },
  "Hộ chiếu phổ thông - Phòng Hành chính tổng hợp - Hạn 13/07/2025": { en: "Ordinary Passport - General Admin Office - Exp. 13/07/2025", ja: "一般旅券 - 総務室管理 - 有効期限 2025/07/13" },
  "Hộ chiếu công vụ - Hạn 05/09/2027": { en: "Official Passport - Exp. 05/09/2027", ja: "公用旅券 - 有効期限 2027/09/05" },
  "nghiệp vụ sư phạm; cán bộ quản lý giáo dục; công nghệ thông tin cơ bản/nâng cao": { en: "University Pedagogy; Education Management; Basic/Advanced IT", ja: "大学教授法；教育管理職；基礎・高度IT資格" },
  "nghiệp vụ sư phạm; công nghệ thông tin nâng cao": { en: "University Pedagogy; Advanced IT", ja: "大学教授法；高度IT資格" },
  "Đã có - Cấp ngày 18/08/2007": { en: "Available - Issued 18/08/2007", ja: "取得済み - 2007年8月18日交付" },
  "Đã có - Cấp ngày 12/06/2021": { en: "Available - Issued 12/06/2021", ja: "取得済み - 2021年6月12日交付" },
  "Có bản - Cấp ngày 20/06/2024": { en: "Available - Issued 20/06/2024", ja: "取得済み - 2024年6月20日交付" },
  "Đã có - Cấp ngày 20/06/2024": { en: "Available - Issued 20/06/2024", ja: "取得済み - 2024年6月20日交付" },
  "Đã có - Cấp ngày 10/10/2011": { en: "Available - Issued 10/10/2011", ja: "取得済み - 2011年10月10日交付" },
  "Đã có - Cấp ngày 15/05/2024": { en: "Available - Issued 15/05/2024", ja: "取得済み - 2024年5月15日交付" },
  "* Thuyết minh đề tài.pdf - 1.8 megabyte": { en: "* Project Proposal.pdf - 1.8 MB", ja: "* 研究計画書.pdf - 1.8 MB" },
  "* Đề cương chi tiết.pdf - 2.2 megabyte": { en: "* Detailed Outline.pdf - 2.2 MB", ja: "* 詳細研究要綱.pdf - 2.2 MB" },
  "Đề tài hoàn chỉnh.pdf (2.4 MB)": { en: "Final Manuscript.pdf (2.4 MB)", ja: "完成論文.pdf (2.4 MB)" },
  "Ban-thao-chuyen-doi-so.pdf (1.8 MB)": { en: "Digital-Transformation-Draft.pdf (1.8 MB)", ja: "DX論文草稿.pdf (1.8 MB)" },
  "VJU-NH-2025-01: Vật liệu xanh": { en: "VJU-NH-2025-01: Green Materials", ja: "VJU-NH-2025-01: グリーン材料" },
  "35.000.000 VNĐ": { en: "35,000,000 VND", ja: "35,000,000 VND" },
  "20.000.000 VNĐ": { en: "20,000,000 VND", ja: "20,000,000 VND" },
};

const TITLE_PREFIXES: { vi: string; en: string; ja: string }[] = [
  { vi: "PGS. TS. ", en: "Assoc. Prof. Dr. ", ja: "准教授・博士 " },
  { vi: "GS. TS. ", en: "Prof. Dr. ", ja: "教授・博士 " },
  { vi: "Phó giáo sư ", en: "Assoc. Prof. ", ja: "准教授 " },
  { vi: "Tiến sĩ ", en: "Dr. ", ja: "博士 " },
  { vi: "TS. ", en: "Dr. ", ja: "博士 " },
];

export function trData(value: string | undefined | null, lang: Language): string {
  if (!value) return "";
  if (lang === "vi") return value;
  const entry = SAMPLE_DATA_I18N[value];
  if (entry) return entry[lang];

  // Translate academic title prefixes inside names (including semicolon-separated lists)
  let translated = value;
  let changed = false;
  for (const p of TITLE_PREFIXES) {
    if (translated.includes(p.vi)) {
      translated = translated.split(p.vi).join(p[lang]);
      changed = true;
    }
  }
  return changed ? translated : value;
}
