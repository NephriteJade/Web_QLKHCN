export const SEED_OVERVIEW_TASKS = [
  {
    id: "ov-01",
    stt: "01",
    title: "Hoàn thiện minh chứng công bố quốc tế",
    department: "Công bố khoa học",
    assignee: "Nguyễn Minh Anh",
    deadline: "12/10/2025",
    status: "need_supplement",
    statusText: "Cần bổ sung",
  },
  {
    id: "ov-02",
    stt: "02",
    title: "Nộp báo cáo chuyên đề nghiên cứu sinh đợt 2",
    department: "Nghiên cứu sinh",
    assignee: "PGS. TS. Lê Thu Hà",
    deadline: "20/10/2025",
    status: "processing",
    statusText: "Đang xử lý",
  },
  {
    id: "ov-03",
    stt: "03",
    title: "Rà soát hồ sơ chứng chỉ giảng viên cơ hữu",
    department: "Chứng chỉ sư phạm",
    assignee: "Trần Quốc Huy",
    deadline: "25/10/2025",
    status: "on_time",
    statusText: "Đúng hạn",
  },
  {
    id: "ov-04",
    stt: "04",
    title: "Gửi bài tham luận Diễn đàn quốc tế Tokyo",
    department: "Hội thảo khoa học",
    assignee: "GS. TS. Vũ Đình Lãm",
    deadline: "30/10/2025",
    status: "done",
    statusText: "Đã hoàn thành",
  },
];

export const SEED_COURSES = [
  { id: "crs-01", stt: "01", name: "Phương pháp luận nghiên cứu khoa học", code: "RES1001", level: "Thạc sĩ", program: "Khoa học máy tính", credits: 3, academicYear: "2025-2026", lecturer: "Phó giáo sư Lê Thu Hà", coLecturer: "Chưa có đồng hướng dẫn", language: "Tiếng Anh", startDate: "01/09/2025", endDate: "20/12/2025", status: "Đang diễn ra" },
  { id: "crs-02", stt: "02", name: "Khoa học dữ liệu và trí tuệ nhân tạo", code: "DSA2002", level: "Thạc sĩ", program: "Khoa học máy tính", credits: 3, academicYear: "2025-2026", lecturer: "TS. Nguyễn Hoàng Nam", coLecturer: "Chưa có đồng hướng dẫn", language: "Tiếng Anh", startDate: "01/09/2025", endDate: "20/12/2025", status: "Đang diễn ra" },
  { id: "crs-03", stt: "03", name: "Công nghệ môi trường bền vững", code: "ENV3003", level: "Thạc sĩ", program: "Kỹ thuật môi trường", credits: 3, academicYear: "2025-2026", lecturer: "PGS. TS. Trần Thu Hương", coLecturer: "Chưa có đồng hướng dẫn", language: "Tiếng Anh", startDate: "05/09/2025", endDate: "22/12/2025", status: "Đang diễn ra" },
  { id: "crs-04", stt: "04", name: "Quản trị kinh doanh quốc tế", code: "IBA4004", level: "Thạc sĩ", program: "Quản trị kinh doanh", credits: 3, academicYear: "2025-2026", lecturer: "GS. TS. Vũ Đình Lãm", coLecturer: "Chưa có đồng hướng dẫn", language: "Tiếng Anh", startDate: "08/09/2025", endDate: "24/12/2025", status: "Đang diễn ra" },
  { id: "crs-05", stt: "05", name: "Công nghệ nano và vật liệu tiên tiến", code: "NAN5005", level: "Cử nhân", program: "Công nghệ nano", credits: 2, academicYear: "2025-2026", lecturer: "TS. Đỗ Xuân Bách", coLecturer: "Chưa có đồng hướng dẫn", language: "Tiếng Việt", startDate: "10/09/2025", endDate: "28/12/2025", status: "Đang diễn ra" },
  { id: "crs-06", stt: "06", name: "Kỹ thuật xây dựng công trình ngầm", code: "CIV6006", level: "Cử nhân", program: "Kỹ thuật xây dựng", credits: 3, academicYear: "2025-2026", lecturer: "TS. Phạm Đức Anh", coLecturer: "Chưa có đồng hướng dẫn", language: "Tiếng Việt", startDate: "10/09/2025", endDate: "28/12/2025", status: "Đang diễn ra" },
];

export const SEED_PUBLICATIONS = [
  { id: "pub-01", stt: "01", title: "Vật liệu xanh cho phát triển đô thị bền vững", authorsCount: 2, authors: "Trần Quốc Huy, Lê Thu Hà", journalType: "Tạp chí quốc tế", journalName: "Journal of Sustainable Materials", publishDate: "15/09/2025", semesterYear: "Học kỳ 1 / 2025-2026", evidenceCode: "updated", evidenceCodeText: "Đã cập nhật", issn: "0000-0000", volumeIssuePage: "Tập 12 / Số 3 / 145-158", budget: "35.000.000 VNĐ", category: "Kỹ thuật môi trường", link: "https://example.org/xep-tai-lieu-xanh", language: "Tiếng Anh", topic: "VJU-NH-2025-01: Vật liệu xanh", researchGroup: "Vật liệu & Phát triển bền vững", proofFile: "Đề tài hoàn chỉnh.pdf (2.4 MB)", approvalStatus: "approved" },
  { id: "pub-02", stt: "02", title: "Chuyển đổi số trong quản trị đại học", authorsCount: 1, authors: "Nguyễn Minh Anh", journalType: "Hội thảo quốc tế", journalName: "IEEE Conference on Digital University", publishDate: "08/2025", semesterYear: "Học kỳ 1 / 2025-2026", evidenceCode: "need_supplement", evidenceCodeText: "Cần bổ sung", issn: "2145-8902", volumeIssuePage: "Tập 4 / pp. 88-96", budget: "20.000.000 VNĐ", category: "Khoa học dữ liệu", link: "https://example.org/digital-vju", language: "Tiếng Anh", topic: "VJU-IT-2025-02", researchGroup: "Nhóm Khoa học dữ liệu", proofFile: "Ban-thao-chuyen-doi-so.pdf (1.8 MB)", approvalStatus: "pending", submittedBy: "PGS. TS. Trần Thu Hương", ownerUserId: "usr_teacher_01" },
];

export const SEED_MASTER_THESES = [
  { id: "mst-01", stt: "01", studentName: "Nguyễn Hà My", thesisName: "Đánh giá chất lượng nước tại lưu vực sông Hồng", classCohort: "MEE / K2023", degree: "Thạc sĩ", program: "Kỹ thuật môi trường", status: "doing", statusText: "Đang thực hiện", defenseDate: "20/12/2025 (dự kiến)", supervisor: "Phó giáo sư Lê Thu Hà", coSupervisor: "Chưa có đồng hướng dẫn", language: "Tiếng Anh", startDate: "10/02/2025", notes: "Đang hoàn thiện phân tích mẫu nước và chuẩn bị bản thảo luận văn để gửi giảng viên góp ý.", approvalStatus: "approved" },
  { id: "mst-02", stt: "02", studentName: "Trần Minh Đức", thesisName: "Ứng dụng học máy trong dự báo nhu cầu năng lượng", classCohort: "MSE / K2023", degree: "Thạc sĩ", program: "Khoa học máy tính", status: "pending_defense", statusText: "Chờ bảo vệ", defenseDate: "15/11/2025", supervisor: "Tiến sĩ Trần Quốc Huy", coSupervisor: "GS. TS. Vũ Đình Lãm", language: "Tiếng Anh", startDate: "01/09/2024", notes: "Đã hoàn thành bảo vệ cấp cơ sở, đang làm thủ tục phản biện độc lập.", approvalStatus: "pending", submittedBy: "TS. Nguyễn Hoàng Nam" },
];

export const SEED_BACHELOR_THESES = [
  { id: "bch-01", stt: "01", studentName: "Lê Minh Khang", capstoneName: "Xây dựng nền tảng học tập tiếng Nhật trực tuyến", status: "doing", statusText: "Đang thực hiện", classCohort: "BJS / K2022", program: "Nhật Bản học", assignDate: "05/09/2025", supervisorDate: "08/09/2025", expectedEndDate: "18/01/2026", progressPercent: 60, supervisor: "Phó giáo sư Lê Thu Hà", language: "Tiếng Việt", notes: "Đã hoàn thành thiết kế giao diện; đang phát triển nội dung bài học và tính năng luyện tập.", approvalStatus: "approved" },
  { id: "bch-02", stt: "02", studentName: "Nguyễn Bảo Ngọc", capstoneName: "Văn hóa doanh nghiệp Nhật Bản tại Việt Nam", status: "doing", statusText: "Đang thực hiện", classCohort: "BJS / K2022", program: "Nhật Bản học", assignDate: "05/09/2025", supervisorDate: "08/09/2025", expectedEndDate: "20/01/2026", progressPercent: 50, supervisor: "TS. Nguyễn Hoàng Nam", language: "Tiếng Nhật", notes: "Đang khảo sát thực địa tại các doanh nghiệp FDI Nhật Bản tại Hà Nội.", approvalStatus: "supplement", approvalNote: "Bổ sung bảng khảo sát đã ký xác nhận của doanh nghiệp.", submittedBy: "Lê Văn Nam", ownerUserId: "usr_student_01" },
];

export const SEED_STUDENT_RESEARCH = [
  { id: "sr-01", stt: "01", topicName: "Hành vi phân loại rác của sinh viên tại Hà Nội", level: "Cấp trường", status: "doing", statusText: "Đang thực hiện / Chưa xếp loại", students: "Nguyễn Bảo Ngọc, Lê Minh Khang", classCohort: "BJS-K2022", supervisor: "Phó giáo sư Lê Thu Hà", reportDate: "18/12/2025 - dự kiến", startDate: "01/2025 - 12/2025", language: "Tiếng Việt", notes: "Đã hoàn thành khảo sát, đang tổng hợp và phân tích dữ liệu.", approvalStatus: "approved" },
  { id: "sr-02", stt: "02", topicName: "Trợ lý học tiếng Nhật ứng dụng Trí tuệ nhân tạo", level: "Cấp trường", status: "pending_report", statusText: "Chờ báo cáo", students: "Lê Văn Nam, Trần Gia Hân", classCohort: "BCS-K2022", supervisor: "Tiến sĩ Trần Quốc Huy", reportDate: "05/11/2025", startDate: "03/2025 - 11/2025", language: "Tiếng Việt", notes: "Đang kiểm thử mô hình NLP trên tập dữ liệu ngữ cảnh VJU.", approvalStatus: "pending", submittedBy: "Lê Văn Nam", ownerUserId: "usr_student_01" },
];

export const SEED_FACULTY_TOPICS = [
  { id: "ft-01", stt: "01", code: "VJU-NH-2025-01", title: "Vật liệu xanh cho đô thị bền vững", leader: "Tiến sĩ Trần Quốc Huy", unit: "Nhóm Kỹ thuật môi trường", duration: "01/01/2025 - 31/12/2026", evaluation: "Chưa xếp loại - Đang thực hiện", membersCount: 3, members: "Lê Thu Hà, Vũ Đức Long, Nguyễn Hà My", topicType: "Đề tài nghiên cứu cấp cơ sở", reward: "Chưa có", acceptanceDate: "15/12/2026 - dự kiến", projectProgram: "Nghiên cứu phát triển bền vững 2025-2030", proofFile: "* Thuyết minh đề tài.pdf - 1.8 megabyte", approvalStatus: "approved", ownerUserId: "usr_teacher_03" },
  { id: "ft-02", stt: "02", code: "VJU-NN-2025-02", title: "Chuyển đổi số trong giáo dục đại học định hướng Nhật Bản", leader: "Nguyễn Minh Anh", unit: "Nhóm Khoa học dữ liệu", duration: "03/01/2025 - 28/12/2027", evaluation: "Chưa xếp loại", membersCount: 4, members: "Trần Thu Hương, Đỗ Xuân Bách, Mori Takahashi", topicType: "Đề tài hợp tác quốc tế", reward: "Khen thưởng cấp ĐHQGHN", acceptanceDate: "20/12/2027", projectProgram: "Chiến lược chuyển đổi số VJU", proofFile: "* Đề cương chi tiết.pdf - 2.2 megabyte", approvalStatus: "pending", submittedBy: "TS. Nguyễn Hoàng Nam", ownerUserId: "usr_teacher_01" },
];

export const SEED_PHD_CANDIDATES = [
  { id: "phd-01", stt: "01", candidateName: "Nguyễn Thành Trung", thesis: "Vật liệu hấp phụ cho xử lý nước thải công nghiệp", cohort: "2023 - 2026", status: "doing", statusText: "Đang nghiên cứu", unit: "Nhóm Kỹ thuật môi trường", institution: "Trường Đại học Việt Nhật", degree: "Tiến sĩ", supervisor: "Phó giáo sư Lê Thu Hà; Tiến sĩ Trần Quốc Huy", notes: "Đã báo cáo chuyên đề 1, dự kiến báo cáo tiến độ vào tháng 12/2025.", approvalStatus: "approved" },
  { id: "phd-02", stt: "02", candidateName: "Lê Hoài Phương", thesis: "Mô hình quản trị đổi mới sáng tạo trong đại học", cohort: "2022 - 2025", status: "pending_defense", statusText: "Chờ bảo vệ", unit: "Kinh tế và Quản trị", institution: "Trường Đại học Việt Nhật", degree: "Tiến sĩ", supervisor: "Tiến sĩ Nguyễn Minh Anh", notes: "Đã công bố 2 bài báo ISI Q2, đang hoàn thiện hồ sơ bảo vệ cấp cơ sở.", approvalStatus: "pending", submittedBy: "PGS. TS. Lê Thu Hà" },
];

export const SEED_FACULTY_PROFILES = [
  { id: "fp-01", stt: "01", fullName: "Phó giáo sư Lê Thu Hà", title: "Phó giáo sư", englishCert: "IELTS 7.5 - Cấp ngày 15/04/2025", itCert: "Ứng dụng công nghệ thông tin nâng cao - Cấp ngày 20/06/2024", leadBooks: 2, coBooks: 3, phdAdvisees: 2, bachelorAdvisees: 4, projectsLed: 3, passport: "Hộ chiếu phổ thông - Phòng Hành chính tổng hợp - Hạn 13/07/2025" },
  { id: "fp-02", stt: "02", fullName: "Tiến sĩ Trần Quốc Huy", title: "Tiến sĩ", englishCert: "IELTS 7.0 - Cấp ngày 10/11/2024", itCert: "Ứng dụng công nghệ thông tin nâng cao - Cấp ngày 15/05/2024", leadBooks: 1, coBooks: 4, phdAdvisees: 1, bachelorAdvisees: 5, projectsLed: 2, passport: "Hộ chiếu công vụ - Hạn 05/09/2027" },
];

export const SEED_CERTIFICATES = [
  { id: "cert-01", stt: "01", fullName: "Lê Thu Hà", dob: "12/05/1980", birthPlace: "Hà Nội", gender: "Nữ", academicDegree: "Tiến sĩ", major: "Kỹ thuật môi trường", entryYear: 2006, certTypes: "nghiệp vụ sư phạm; cán bộ quản lý giáo dục; công nghệ thông tin cơ bản/nâng cao", pedagogyCert: "Đã có - Cấp ngày 18/08/2007", managerCert: "Đã có - Cấp ngày 12/06/2021", itBasicCert: "Có bản - Cấp ngày 20/06/2024", itAdvancedCert: "Đã có - Cấp ngày 20/06/2024" },
  { id: "cert-02", stt: "02", fullName: "Trần Quốc Huy", dob: "18/09/1983", birthPlace: "Hải Phòng", gender: "Nam", academicDegree: "Tiến sĩ", major: "Khoa học vật liệu", entryYear: 2010, certTypes: "nghiệp vụ sư phạm; công nghệ thông tin nâng cao", pedagogyCert: "Đã có - Cấp ngày 10/10/2011", managerCert: "Chưa có", itBasicCert: "Đã có", itAdvancedCert: "Đã có - Cấp ngày 15/05/2024" },
];

export const SEED_CONFERENCES = [
  { id: "cnf-01", stt: "01", conference: "Diễn đàn quốc tế về phát triển bền vững 2025", organizer: "Ban Khoa học Công nghệ", deadline: "20/10/2025", eventDates: "15-17/12/2025", location: "Tokyo, Nhật Bản", field: "Môi trường và Phát triển bền vững", status: "ended", statusText: "Đã kết thúc" },
  { id: "cnf-02", stt: "02", conference: "Hội nghị khoa học Dữ liệu và AI châu Á", organizer: "Viện Nghiên cứu Khoa học Dữ liệu", deadline: "25/10/2025", eventDates: "10-12/03/2026", location: "Seoul, Hàn Quốc", field: "Khoa học dữ liệu", status: "upcoming", statusText: "Sắp diễn ra" },
];

export const SEED_NOTIFICATIONS = [
  {
    id: "notif-1",
    title: "Phê duyệt đề tài NCKH sinh viên VJU-2025",
    content: "Đề tài 'Hành vi phân loại rác của sinh viên tại Hà Nội' đã được Hội đồng Khoa học thông qua với điểm số 92/100.",
    category: "NCKH",
    targetView: "student-research",
    isRead: false,
  },
  {
    id: "notif-2",
    title: "Hạn nộp báo cáo tiến độ học kỳ 1 (2025-2026)",
    content: "Đề nghị các nhóm nghiên cứu hoàn thành biểu mẫu minh chứng xuất bản trước ngày 15/10/2025.",
    category: "Báo cáo",
    targetView: "publications",
    isRead: false,
  },
  {
    id: "notif-3",
    title: "Lịch Diễn đàn quốc tế về Phát triển bền vững 2025",
    content: "Diễn đàn hợp tác khoa học Việt - Nhật sẽ diễn ra từ ngày 15-17/12/2025 tại Tokyo và Hà Nội.",
    category: "Hội thảo",
    targetView: "conference",
    isRead: false,
  },
  {
    id: "notif-4",
    title: "Cập nhật danh sách học phần giảng dạy K68",
    content: "Phòng Đào tạo đã đồng bộ 42 học phần mới cho năm học 2026-2027 vào hệ thống.",
    category: "Đào tạo",
    targetView: "courses",
    isRead: true,
  },
];
