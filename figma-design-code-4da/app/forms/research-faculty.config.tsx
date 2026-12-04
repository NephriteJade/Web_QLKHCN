import { trData } from "@/i18n/translations";
import type { FacultyTopicRecord, PhdCandidateRecord, StudentResearchRecord } from "@/types";
import type { AcademicModuleDescriptor } from "./module-schema.types";

export const STUDENT_RESEARCH_CONFIG: AcademicModuleDescriptor<StudentResearchRecord> = {
  breadcrumbLabel: ({ t }) => t.nav.studentResearch,
  title: ({ t }) => t.studentResearch.listTitle,
  searchPlaceholder: ({ t }) => t.studentResearch.searchPlaceholder,
  searchPredicate: (r, q, { lang }) =>
    r.topicName.toLowerCase().includes(q) ||
    trData(r.topicName, lang).toLowerCase().includes(q) ||
    r.students.toLowerCase().includes(q) ||
    r.supervisor.toLowerCase().includes(q),
  filterOptions: ({ t }) => [
    { value: "all", label: `${t.studentResearch.colStatus}: ${t.crud.all}` },
    { value: "doing", label: t.statuses.doing_ungraded },
    { value: "pending_report", label: t.statuses.pending_report },
    { value: "done", label: t.statuses.done },
  ],
  filterPredicate: (r, f) => r.status === f,
  showApproval: true,
  canEditRow: (r, user) => {
    if (user.role === "admin") return true;
    if (user.role !== "student") return true;
    const status = r.approvalStatus;
    return !status || status === "pending" || status === "supplement";
  },
  columns: ({ t, lang }) => [
    { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (r) => r.stt },
    {
      key: "topicName",
      header: t.studentResearch.colTopic,
      render: (r, sel) => <strong className={sel ? "vju-text-crimson" : undefined}>{trData(r.topicName, lang)}</strong>,
      csvValue: (r) => trData(r.topicName, lang),
    },
    { key: "level", header: t.studentResearch.colLevel, render: (r) => trData(r.level, lang), csvValue: (r) => trData(r.level, lang) },
    {
      key: "status",
      header: t.studentResearch.colStatus,
      render: (r) => (
        <span className={`badge-tag-status ${r.status === "done" ? "badge-tag-status--success" : r.status === "doing" ? "badge-tag-status--warning" : "badge-tag-status--danger"}`}>
          {r.status === "doing" ? t.statuses.doing_ungraded : r.status === "pending_report" ? t.statuses.pending_report : t.statuses.done}
        </span>
      ),
      csvValue: (r) => (r.status === "doing" ? t.statuses.doing_ungraded : r.status === "pending_report" ? t.statuses.pending_report : t.statuses.done),
    },
    { key: "students", header: t.studentResearch.colStudents, render: (r) => r.students },
    { key: "classCohort", header: t.studentResearch.colCohort, render: (r) => r.classCohort },
    { key: "supervisor", header: t.studentResearch.colSupervisor, render: (r) => trData(r.supervisor, lang), csvValue: (r) => trData(r.supervisor, lang) },
  ],
  detailTitle: (r, { lang }) => trData(r.topicName, lang),
  detailFields: ({ t, lang }) => [
    { label: t.studentResearch.colTopic, value: (r) => trData(r.topicName, lang) },
    { label: t.studentResearch.colStudents, value: (r) => r.students },
    { label: t.studentResearch.colCohort, value: (r) => r.classCohort },
    { label: t.studentResearch.colSupervisor, value: (r) => trData(r.supervisor, lang) },
    { label: t.studentResearch.colDuration, value: (r) => r.startDate },
    { label: t.studentResearch.colNotes, value: (r) => trData(r.notes, lang) },
  ],
  recordLabel: (r) => r.topicName,
  modalTitleAdd: ({ t }) => `${t.crud.addTitlePrefix} ${t.studentResearch.modalTitle}`,
  modalTitleEdit: ({ t }) => `${t.crud.editTitlePrefix} ${t.studentResearch.modalTitle}`,
  modalTabs: ({ t }) => [
    { id: "t1", label: t.modalTabs.studentResearch[0] },
    { id: "t2", label: t.modalTabs.studentResearch[1] },
    { id: "t3", label: t.modalTabs.studentResearch[2] },
  ],
  showUpload: true,
  initialAddValues: { level: "Cấp trường", status: "doing", language: "Tiếng Việt" },
  addFields: ({ t, lang }) => [
    { name: "topicCode", label: t.studentResearch.colTopicCode, tab: "t1", placeholder: "SV-2025-01" },
    { name: "topicName", label: t.studentResearch.colTopic, tab: "t1", required: true },
    { name: "level", label: t.studentResearch.colLevel, tab: "t1" },
    { name: "field", label: t.studentResearch.colField, tab: "t1" },
    { name: "students", label: t.studentResearch.colStudents, tab: "t2", required: true },
    { name: "classCohort", label: t.studentResearch.colCohort, tab: "t2", required: true, placeholder: "BJS-K2022" },
    { name: "supervisor", label: t.studentResearch.colSupervisor, tab: "t2", required: true },
    {
      name: "language",
      label: t.studentResearch.colLanguage,
      tab: "t2",
      type: "select",
      options: [
        { value: "Tiếng Việt", label: trData("Tiếng Việt", lang) },
        { value: "Tiếng Anh", label: trData("Tiếng Anh", lang) },
        { value: "Tiếng Nhật", label: trData("Tiếng Nhật", lang) },
      ],
    },
    { name: "startDate", label: t.studentResearch.colDuration, tab: "t3", placeholder: "01/2025 - 12/2025" },
    { name: "reportDate", label: t.studentResearch.colReportDate, tab: "t3", type: "date", placeholder: "18/12/2025" },
    {
      name: "status",
      label: t.studentResearch.colStatus,
      tab: "t3",
      type: "select",
      options: [
        { value: "doing", label: t.statuses.doing_ungraded },
        { value: "pending_report", label: t.statuses.pending_report },
        { value: "done", label: t.statuses.done },
      ],
    },
    { name: "notes", label: t.studentResearch.colNotes, tab: "t3", type: "textarea" },
  ],
  editFields: (ctx) => STUDENT_RESEARCH_CONFIG.addFields(ctx),
  normalizePayload: (vals, { t }) => {
    const status = (vals.status as StudentResearchRecord["status"]) || "doing";
    return {
      ...vals,
      projectType: "student_research",
      topicCode: String(vals.topicCode ?? "").trim().toUpperCase(),
      topicName: String(vals.topicName ?? "").trim(),
      students: String(vals.students ?? "").trim(),
      classCohort: String(vals.classCohort ?? "").trim(),
      supervisor: String(vals.supervisor ?? "").trim(),
      language: vals.language || "Tiếng Việt",
      status,
      statusText: status === "doing" ? t.statuses.doing_ungraded : status === "pending_report" ? t.statuses.pending_report : t.statuses.done,
    };
  },
};

export const LECTURER_TOPICS_CONFIG: AcademicModuleDescriptor<FacultyTopicRecord> = {
  breadcrumbLabel: ({ t }) => t.nav.lecturerTopics,
  title: ({ t }) => t.lecturerTopics.listTitle,
  searchPlaceholder: ({ t }) => t.lecturerTopics.searchPlaceholder,
  searchPredicate: (top, q, { lang }) =>
    top.code.toLowerCase().includes(q) ||
    top.title.toLowerCase().includes(q) ||
    trData(top.title, lang).toLowerCase().includes(q) ||
    top.leader.toLowerCase().includes(q),
  filterOptions: ({ t, lang }) => [
    { value: "all", label: `${t.lecturerTopics.colTopicType}: ${t.crud.all}` },
    { value: "Đề tài nghiên cứu cấp cơ sở", label: trData("Đề tài nghiên cứu cấp cơ sở", lang) },
    { value: "Đề tài hợp tác quốc tế", label: trData("Đề tài hợp tác quốc tế", lang) },
  ],
  filterPredicate: (top, f) => top.topicType === f,
  showApproval: true,
  canEditRow: (top, user) => {
    if (user.role === "admin") return true;
    if (user.role !== "teacher") return false;
    return top.approvalStatus !== "approved";
  },
  columns: ({ t, lang }) => [
    { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (top) => top.stt },
    {
      key: "codeTitle",
      header: t.lecturerTopics.colCodeTitle,
      render: (top) => (
        <>
          <span className="table-code-label">{top.code}</span>
          <strong>{trData(top.title, lang)}</strong>
        </>
      ),
      csvValue: (top) => `${top.code} - ${trData(top.title, lang)}`,
    },
    { key: "leader", header: t.lecturerTopics.colLeader, render: (top) => trData(top.leader, lang), csvValue: (top) => trData(top.leader, lang) },
    { key: "unit", header: t.lecturerTopics.colUnit, render: (top) => trData(top.unit, lang), csvValue: (top) => trData(top.unit, lang) },
    { key: "duration", header: t.lecturerTopics.colDuration, render: (top) => top.duration },
    { key: "evaluation", header: t.lecturerTopics.colEvaluation, render: (top) => trData(top.evaluation, lang), csvValue: (top) => trData(top.evaluation, lang) },
  ],
  detailTitle: (top, { lang }) => `${top.code} - ${trData(top.title, lang)}`,
  detailFields: ({ t, lang }) => [
    { label: t.lecturerTopics.colCode, value: (top) => top.code },
    { label: t.lecturerTopics.colLeader, value: (top) => trData(top.leader, lang) },
    { label: t.lecturerTopics.colUnit, value: (top) => trData(top.unit, lang) },
    { label: t.lecturerTopics.colDuration, value: (top) => top.duration },
    { label: t.lecturerTopics.colMembersCount, value: (top) => top.membersCount },
    { label: t.lecturerTopics.colMembers, value: (top) => top.members },
    { label: t.lecturerTopics.colTopicType, value: (top) => trData(top.topicType, lang) },
    { label: t.lecturerTopics.colProofFile, value: (top) => trData(top.proofFile, lang), highlight: true },
  ],
  recordLabel: (top) => top.title,
  modalTitleAdd: ({ t }) => `${t.crud.addTitlePrefix} ${t.lecturerTopics.modalTitle}`,
  modalTitleEdit: ({ t }) => `${t.crud.editTitlePrefix} ${t.lecturerTopics.modalTitle}`,
  modalTabs: ({ t }) => [
    { id: "t1", label: t.modalTabs.lecturerTopics[0] },
    { id: "t2", label: t.modalTabs.lecturerTopics[1] },
    { id: "t3", label: t.modalTabs.lecturerTopics[2] },
  ],
  showUpload: true,
  initialAddValues: { membersCount: 3, evaluation: "Chưa xếp loại - Đang thực hiện", topicType: "Đề tài nghiên cứu cấp cơ sở" },
  addFields: ({ t }) => [
    { name: "code", label: t.lecturerTopics.colCode, tab: "t1", required: true, placeholder: "VJU-NH-2025-03" },
    { name: "title", label: t.lecturerTopics.colTitle, tab: "t1", required: true },
    { name: "topicType", label: t.lecturerTopics.colTopicType, tab: "t1" },
    { name: "leader", label: t.lecturerTopics.colLeader, tab: "t2", required: true },
    { name: "unit", label: t.lecturerTopics.colUnit, tab: "t2", required: true },
    { name: "membersCount", label: t.lecturerTopics.colMembersCount, tab: "t2", type: "number" },
    { name: "members", label: t.lecturerTopics.colMembers, tab: "t2" },
    { name: "duration", label: t.lecturerTopics.colDuration, tab: "t3", placeholder: "01/01/2025 - 31/12/2026" },
    { name: "evaluation", label: t.lecturerTopics.colEvaluation, tab: "t3" },
    { name: "proofFile", label: t.lecturerTopics.colProofFile, tab: "t3" },
  ],
  editFields: (ctx) => LECTURER_TOPICS_CONFIG.addFields(ctx),
  normalizePayload: (vals) => ({
    ...vals,
    projectType: "lecturer_topic",
    code: String(vals.code ?? "").trim().toUpperCase(),
    title: String(vals.title ?? "").trim(),
    leader: String(vals.leader ?? "").trim(),
    unit: String(vals.unit ?? "").trim(),
    reward: vals.reward || "Chưa có",
    acceptanceDate: vals.acceptanceDate || "15/12/2026 - dự kiến",
    projectProgram: vals.projectProgram || "Chiến lược KHCN VJU",
  }),
};

export const PHD_CONFIG: AcademicModuleDescriptor<PhdCandidateRecord> = {
  breadcrumbLabel: ({ t }) => t.nav.phd,
  title: ({ t }) => t.phd.listTitle,
  searchPlaceholder: ({ t }) => t.phd.searchPlaceholder,
  searchPredicate: (p, q, { lang }) =>
    p.candidateName.toLowerCase().includes(q) ||
    p.thesis.toLowerCase().includes(q) ||
    trData(p.thesis, lang).toLowerCase().includes(q) ||
    p.supervisor.toLowerCase().includes(q),
  filterOptions: ({ t }) => [
    { value: "all", label: `${t.phd.colStatus}: ${t.crud.all}` },
    { value: "doing", label: t.statuses.researching },
    { value: "pending_defense", label: t.statuses.pending_defense },
  ],
  filterPredicate: (p, f) => p.status === f,
  showApproval: true,
  columns: ({ t, lang }) => [
    { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (p) => p.stt },
    { key: "candidateName", header: t.phd.colCandidate, render: (p, sel) => <strong className={sel ? "vju-text-crimson" : undefined}>{p.candidateName}</strong> },
    { key: "thesis", header: t.phd.colThesis, render: (p) => trData(p.thesis, lang), csvValue: (p) => trData(p.thesis, lang) },
    { key: "cohort", header: t.phd.colCohort, render: (p) => p.cohort },
    {
      key: "status",
      header: t.phd.colStatus,
      render: (p) => (
        <span className={`badge-tag-status ${p.status === "doing" ? "badge-tag-status--warning" : "badge-tag-status--danger"}`}>
          {p.status === "doing" ? t.statuses.researching : t.statuses.pending_defense}
        </span>
      ),
      csvValue: (p) => (p.status === "doing" ? t.statuses.researching : t.statuses.pending_defense),
    },
    { key: "unit", header: t.phd.colUnit, render: (p) => trData(p.unit, lang), csvValue: (p) => trData(p.unit, lang) },
    { key: "supervisor", header: t.phd.colSupervisor, render: (p) => trData(p.supervisor, lang), csvValue: (p) => trData(p.supervisor, lang) },
  ],
  detailTitle: (p, { t }) => `${p.candidateName} - ${t.phd.detailSuffix}`,
  detailFields: ({ t, lang }) => [
    { label: t.phd.colCandidate, value: (p) => p.candidateName },
    { label: t.phd.colThesis, value: (p) => trData(p.thesis, lang) },
    { label: t.phd.colCohort, value: (p) => p.cohort },
    { label: t.phd.colInstitution, value: (p) => trData(p.institution, lang) },
    { label: t.phd.colSupervisor, value: (p) => trData(p.supervisor, lang) },
    { label: t.phd.colNotes, value: (p) => trData(p.notes, lang) },
  ],
  recordLabel: (p) => p.thesis,
  modalTitleAdd: ({ t }) => `${t.crud.addTitlePrefix} ${t.phd.modalTitle}`,
  modalTitleEdit: ({ t }) => `${t.crud.editTitlePrefix} ${t.phd.modalTitle}`,
  modalTabs: ({ t }) => [
    { id: "t1", label: t.modalTabs.phd[0] },
    { id: "t2", label: t.modalTabs.phd[1] },
    { id: "t3", label: t.modalTabs.phd[2] },
  ],
  showUpload: true,
  initialAddValues: { status: "doing", degree: "Tiến sĩ", institution: "Trường Đại học Việt Nhật" },
  addFields: ({ t }) => [
    { name: "candidateName", label: t.phd.colCandidate, tab: "t1", required: true },
    { name: "cohort", label: t.phd.colCohort, tab: "t1", required: true, placeholder: "2024 - 2027" },
    { name: "unit", label: t.phd.colUnit, tab: "t1", required: true },
    { name: "thesis", label: t.phd.colThesis, tab: "t2", required: true },
    { name: "institution", label: t.phd.colInstitution, tab: "t2" },
    { name: "supervisor", label: t.phd.colSupervisor, tab: "t2", required: true },
    {
      name: "status",
      label: t.phd.colStatus,
      tab: "t3",
      type: "select",
      options: [
        { value: "doing", label: t.statuses.researching },
        { value: "pending_defense", label: t.statuses.pending_defense },
      ],
    },
    { name: "notes", label: t.phd.colNotes, tab: "t3", type: "textarea" },
  ],
  editFields: (ctx) => PHD_CONFIG.addFields(ctx),
  normalizePayload: (vals, { t }) => {
    const status = (vals.status as PhdCandidateRecord["status"]) || "doing";
    return {
      ...vals,
      degree: "Tiến sĩ",
      status,
      statusText: status === "doing" ? t.statuses.researching : t.statuses.pending_defense,
    };
  },
};