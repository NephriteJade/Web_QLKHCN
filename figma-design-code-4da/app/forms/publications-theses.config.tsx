import { trData } from "@/i18n/translations";
import type { BachelorThesisRecord, MasterThesisRecord, PublicationRecord } from "@/types";
import type { AcademicModuleDescriptor } from "./module-schema.types";

export const PUBLICATIONS_CONFIG: AcademicModuleDescriptor<PublicationRecord> = {
  breadcrumbLabel: ({ t }) => t.nav.publications,
  title: ({ t }) => t.publications.listTitle,
  searchPlaceholder: ({ t }) => t.publications.searchPlaceholder,
  searchPredicate: (p, q, { lang }) =>
    p.title.toLowerCase().includes(q) ||
    trData(p.title, lang).toLowerCase().includes(q) ||
    p.authors.toLowerCase().includes(q) ||
    p.issn.toLowerCase().includes(q),
  filterOptions: ({ t, lang }) => [
    { value: "all", label: t.publications.allJournalTypes },
    { value: "Tạp chí quốc tế", label: trData("Tạp chí quốc tế", lang) },
    { value: "Hội thảo quốc tế", label: trData("Hội thảo quốc tế", lang) },
  ],
  filterPredicate: (p, f) => p.journalType === f,
  showApproval: true,
  columns: ({ t, lang }) => [
    { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (p) => p.stt },
    {
      key: "title",
      header: t.publications.colTitle,
      render: (p, sel) => <strong className={sel ? "vju-text-crimson" : undefined}>{trData(p.title, lang)}</strong>,
      csvValue: (p) => trData(p.title, lang),
    },
    { key: "authorsCount", header: t.publications.colAuthorsCount, render: (p) => String(p.authorsCount).padStart(2, "0") },
    { key: "journalType", header: t.publications.colJournalType, render: (p) => trData(p.journalType, lang), csvValue: (p) => trData(p.journalType, lang) },
    { key: "publishDate", header: t.publications.colPublishDate, render: (p) => p.publishDate },
    { key: "semesterYear", header: t.publications.colSemester, render: (p) => trData(p.semesterYear, lang), csvValue: (p) => trData(p.semesterYear, lang) },
    {
      key: "evidenceCode",
      header: t.publications.colEvidence,
      render: (p) => (
        <span className={`badge-tag-status ${p.evidenceCode === "updated" ? "badge-tag-status--success" : "badge-tag-status--danger"}`}>
          {p.evidenceCode === "updated" ? t.statuses.updated : t.statuses.need_supplement}
        </span>
      ),
      csvValue: (p) => (p.evidenceCode === "updated" ? t.statuses.updated : t.statuses.need_supplement),
    },
  ],
  detailTitle: (p, { lang }) => trData(p.title, lang),
  detailFields: ({ t, lang }) => [
    { label: t.crud.stt, value: (p) => p.stt },
    { label: t.publications.colAuthorsCount, value: (p) => p.authorsCount },
    { label: t.publications.colJournalType, value: (p) => trData(p.journalType, lang) },
    { label: t.publications.colJournalName, value: (p) => p.journalName },
    { label: t.publications.colPublishDate, value: (p) => p.publishDate },
    { label: t.publications.colSemester, value: (p) => trData(p.semesterYear, lang) },
    { label: t.publications.colProofFile, value: (p) => trData(p.proofFile, lang), highlight: true },
    { label: t.publications.colIssn, value: (p) => p.issn },
    { label: t.publications.colVolPage, value: (p) => trData(p.volumeIssuePage, lang) },
    { label: t.publications.colBudget, value: (p) => trData(p.budget, lang) },
    { label: t.publications.colLanguage, value: (p) => trData(p.language, lang) },
    { label: t.publications.colTopic, value: (p) => trData(p.topic, lang) },
    { label: t.publications.colGroup, value: (p) => trData(p.researchGroup, lang) },
    { label: t.publications.colAuthors, value: (p) => p.authors },
  ],
  recordLabel: (p) => p.title,
  modalTitleAdd: ({ t }) => `${t.crud.addTitlePrefix} ${t.publications.modalTitle}`,
  modalTitleEdit: ({ t }) => `${t.crud.editTitlePrefix} ${t.publications.modalTitle}`,
  modalTabs: ({ t }) => [
    { id: "t1", label: t.modalTabs.publications[0] },
    { id: "t2", label: t.modalTabs.publications[1] },
    { id: "t3", label: t.modalTabs.publications[2] },
  ],
  showUpload: true,
  initialAddValues: {
    journalType: "Tạp chí quốc tế",
    evidenceCode: "updated",
    authorsCount: 1,
    language: "Tiếng Anh",
    semesterYear: "Học kỳ 1 / 2025-2026",
  },
  addFields: ({ t, lang }) => [
    { name: "title", label: t.publications.colTitle, tab: "t1", required: true },
    { name: "authors", label: t.publications.colAuthors, tab: "t1", required: true },
    { name: "authorsCount", label: t.publications.colAuthorsCount, tab: "t1", type: "number", required: true },
    { name: "topic", label: t.publications.colTopic, tab: "t1" },
    {
      name: "journalType",
      label: t.publications.colJournalType,
      tab: "t1",
      type: "select",
      options: [
        { value: "Tạp chí quốc tế", label: trData("Tạp chí quốc tế", lang) },
        { value: "Hội thảo quốc tế", label: trData("Hội thảo quốc tế", lang) },
      ],
    },
    { name: "journalName", label: t.publications.colJournalName, tab: "t2", required: true },
    { name: "issn", label: t.publications.colIssn, tab: "t2", placeholder: "1234-5678" },
    { name: "volumeIssuePage", label: t.publications.colVolPage, tab: "t2" },
    { name: "pages", label: t.publications.colPages, tab: "t2", placeholder: "145-158" },
    { name: "link", label: t.publications.colLink, tab: "t2", placeholder: "https://doi.org/..." },
    { name: "publishDate", label: t.publications.colPublishDate, tab: "t3", type: "date", required: true, placeholder: "15/09/2025" },
    { name: "semesterYear", label: t.publications.colSemester, tab: "t3" },
    { name: "budget", label: t.publications.colBudget, tab: "t3", placeholder: "25.000.000 VNĐ" },
    {
      name: "evidenceCode",
      label: t.publications.colEvidence,
      tab: "t3",
      type: "select",
      options: [
        { value: "updated", label: t.statuses.updated },
        { value: "need_supplement", label: t.statuses.need_supplement },
      ],
    },
    { name: "notes", label: t.crud.notes, tab: "t3", type: "textarea" },
  ],
  editFields: (ctx) => PUBLICATIONS_CONFIG.addFields(ctx),
  normalizePayload: (vals, { t }) => {
    const code = (vals.evidenceCode as PublicationRecord["evidenceCode"]) || "updated";
    return {
      ...vals,
      category: vals.category || "KHCN",
      link: vals.link || "https://vju.ac.vn",
      language: vals.language || "Tiếng Anh",
      evidenceCode: code,
      evidenceCodeText: code === "updated" ? t.statuses.updated : t.statuses.need_supplement,
    };
  },
};

export const MASTER_GUIDE_CONFIG: AcademicModuleDescriptor<MasterThesisRecord> = {
  breadcrumbLabel: ({ t }) => t.nav.masterGuide,
  title: ({ t }) => t.masterGuide.listTitle,
  searchPlaceholder: ({ t }) => t.masterGuide.searchPlaceholder,
  searchPredicate: (m, q, { lang }) =>
    m.studentName.toLowerCase().includes(q) ||
    m.thesisName.toLowerCase().includes(q) ||
    trData(m.thesisName, lang).toLowerCase().includes(q) ||
    m.supervisor.toLowerCase().includes(q),
  filterOptions: ({ t }) => [
    { value: "all", label: `${t.masterGuide.colStatus}: ${t.crud.all}` },
    { value: "doing", label: t.statuses.doing },
    { value: "pending_defense", label: t.statuses.pending_defense },
    { value: "defended", label: t.statuses.defended },
  ],
  filterPredicate: (m, f) => m.status === f,
  showApproval: true,
  columns: ({ t, lang }) => [
    { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (m) => m.stt },
    { key: "studentName", header: t.masterGuide.colStudent, render: (m, sel) => <strong className={sel ? "vju-text-crimson" : undefined}>{m.studentName}</strong> },
    { key: "thesisName", header: t.masterGuide.colThesis, render: (m) => trData(m.thesisName, lang), csvValue: (m) => trData(m.thesisName, lang) },
    { key: "classCohort", header: t.masterGuide.colCohort, render: (m) => m.classCohort },
    {
      key: "status",
      header: t.masterGuide.colStatus,
      render: (m) => (
        <span className={`badge-tag-status ${m.status === "defended" ? "badge-tag-status--success" : m.status === "doing" ? "badge-tag-status--warning" : "badge-tag-status--danger"}`}>
          {t.statuses[m.status]}
        </span>
      ),
      csvValue: (m) => t.statuses[m.status],
    },
    { key: "defenseDate", header: t.masterGuide.colDefenseDate, render: (m) => trData(m.defenseDate, lang), csvValue: (m) => trData(m.defenseDate, lang) },
    { key: "supervisor", header: t.masterGuide.colSupervisor, render: (m) => trData(m.supervisor, lang), csvValue: (m) => trData(m.supervisor, lang) },
  ],
  detailTitle: (m, { t }) => `${m.studentName} - ${t.masterGuide.detailSuffix}`,
  detailFields: ({ t, lang }) => [
    { label: t.masterGuide.colStudent, value: (m) => m.studentName },
    { label: t.masterGuide.colThesis, value: (m) => trData(m.thesisName, lang) },
    { label: t.masterGuide.colCohort, value: (m) => m.classCohort },
    { label: t.masterGuide.colDegreeProgram, value: (m) => `${trData(m.degree, lang)} - ${trData(m.program, lang)}` },
    { label: t.masterGuide.colStatus, value: (m) => t.statuses[m.status], highlight: true },
    { label: t.masterGuide.colDefenseDate, value: (m) => trData(m.defenseDate, lang) },
    { label: t.masterGuide.colSupervisor, value: (m) => trData(m.supervisor, lang) },
    { label: t.masterGuide.colNotes, value: (m) => trData(m.notes, lang) },
  ],
  recordLabel: (m) => m.thesisName,
  modalTitleAdd: ({ t }) => `${t.crud.addTitlePrefix} ${t.masterGuide.modalTitle}`,
  modalTitleEdit: ({ t }) => `${t.crud.editTitlePrefix} ${t.masterGuide.modalTitle}`,
  modalTabs: ({ t }) => [
    { id: "t1", label: t.modalTabs.masterGuide[0] },
    { id: "t2", label: t.modalTabs.masterGuide[1] },
    { id: "t3", label: t.modalTabs.masterGuide[2] },
  ],
  showUpload: true,
  initialAddValues: { degree: "Thạc sĩ", status: "doing", language: "Tiếng Anh" },
  addFields: ({ t, lang }) => [
    { name: "studentCode", label: t.masterGuide.colStudentCode, tab: "t1", placeholder: "HV23001" },
    { name: "studentName", label: t.masterGuide.colStudent, tab: "t1", required: true },
    { name: "degree", label: t.masterGuide.colDegree, tab: "t1" },
    { name: "program", label: t.masterGuide.colProgram, tab: "t1", required: true },
    { name: "classCohort", label: t.masterGuide.colCohort, tab: "t1", required: true, placeholder: "MEE / K2024" },
    { name: "thesisName", label: t.masterGuide.colThesis, tab: "t2", required: true },
    { name: "supervisor", label: t.masterGuide.colSupervisor, tab: "t2", required: true },
    { name: "coSupervisor", label: t.masterGuide.colCoSupervisor, tab: "t2" },
    {
      name: "language",
      label: t.masterGuide.colLanguage,
      tab: "t2",
      type: "select",
      options: [
        { value: "Tiếng Anh", label: trData("Tiếng Anh", lang) },
        { value: "Tiếng Nhật", label: trData("Tiếng Nhật", lang) },
        { value: "Tiếng Việt", label: trData("Tiếng Việt", lang) },
      ],
    },
    { name: "startDate", label: t.masterGuide.colStartDate, tab: "t3", type: "date", placeholder: "10/02/2025" },
    { name: "defenseDate", label: t.masterGuide.colDefenseDate, tab: "t3", type: "date", placeholder: "20/12/2025" },
    {
      name: "status",
      label: t.masterGuide.colStatus,
      tab: "t3",
      type: "select",
      options: [
        { value: "doing", label: t.statuses.doing },
        { value: "pending_defense", label: t.statuses.pending_defense },
        { value: "defended", label: t.statuses.defended },
      ],
    },
    { name: "notes", label: t.masterGuide.colNotes, tab: "t3", type: "textarea" },
  ],
  editFields: (ctx) => MASTER_GUIDE_CONFIG.addFields(ctx),
  normalizePayload: (vals, { t }) => {
    const status = (vals.status as MasterThesisRecord["status"]) || "doing";
    return {
      ...vals,
      degree: vals.degree || "Thạc sĩ",
      language: vals.language || "Tiếng Anh",
      startDate: vals.startDate || "01/09/2025",
      coSupervisor: vals.coSupervisor || "Chưa có đồng hướng dẫn",
      status,
      statusText: t.statuses[status],
    };
  },
};

export const BACHELOR_GUIDE_CONFIG: AcademicModuleDescriptor<BachelorThesisRecord> = {
  breadcrumbLabel: ({ t }) => t.nav.bachelorGuide,
  title: ({ t }) => t.bachelorGuide.listTitle,
  searchPlaceholder: ({ t }) => t.bachelorGuide.searchPlaceholder,
  searchPredicate: (b, q, { lang }) =>
    b.studentName.toLowerCase().includes(q) ||
    b.capstoneName.toLowerCase().includes(q) ||
    trData(b.capstoneName, lang).toLowerCase().includes(q) ||
    b.supervisor.toLowerCase().includes(q),
  filterOptions: ({ t }) => [
    { value: "all", label: `${t.bachelorGuide.colStatus}: ${t.crud.all}` },
    { value: "doing", label: t.statuses.doing },
    { value: "defended", label: t.statuses.defended },
  ],
  filterPredicate: (b, f) => b.status === f,
  showApproval: true,
  columns: ({ t, lang }) => [
    { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (b) => b.stt },
    { key: "studentName", header: t.bachelorGuide.colStudent, render: (b, sel) => <strong className={sel ? "vju-text-crimson" : undefined}>{b.studentName}</strong> },
    { key: "capstoneName", header: t.bachelorGuide.colCapstone, render: (b) => trData(b.capstoneName, lang), csvValue: (b) => trData(b.capstoneName, lang) },
    {
      key: "status",
      header: t.bachelorGuide.colStatus,
      render: (b) => (
        <span className={`badge-tag-status ${b.status === "defended" ? "badge-tag-status--success" : "badge-tag-status--warning"}`}>
          {b.status === "doing" ? t.statuses.doing : t.statuses.defended}
        </span>
      ),
      csvValue: (b) => (b.status === "doing" ? t.statuses.doing : t.statuses.defended),
    },
    { key: "classCohort", header: t.bachelorGuide.colCohort, render: (b) => b.classCohort },
    { key: "assignDate", header: t.bachelorGuide.colAssignDate, render: (b) => b.assignDate },
    { key: "supervisor", header: t.bachelorGuide.colSupervisor, render: (b) => trData(b.supervisor, lang), csvValue: (b) => trData(b.supervisor, lang) },
  ],
  detailTitle: (b, { t }) => `${b.studentName} - ${t.bachelorGuide.detailSuffix}`,
  detailFields: ({ t, lang }) => [
    { label: t.bachelorGuide.colStudent, value: (b) => b.studentName },
    { label: t.bachelorGuide.colCapstone, value: (b) => trData(b.capstoneName, lang) },
    { label: t.bachelorGuide.colProgress, value: (b) => `${b.progressPercent}%`, highlight: true },
    { label: t.bachelorGuide.colAssignDate, value: (b) => b.assignDate },
    { label: t.bachelorGuide.colExpectedEnd, value: (b) => b.expectedEndDate },
    { label: t.bachelorGuide.colSupervisor, value: (b) => trData(b.supervisor, lang) },
    { label: t.bachelorGuide.colNotes, value: (b) => trData(b.notes, lang) },
  ],
  recordLabel: (b) => b.capstoneName,
  modalTitleAdd: ({ t }) => `${t.crud.addTitlePrefix} ${t.bachelorGuide.modalTitle}`,
  modalTitleEdit: ({ t }) => `${t.crud.editTitlePrefix} ${t.bachelorGuide.modalTitle}`,
  modalTabs: ({ t }) => [
    { id: "t1", label: t.modalTabs.bachelorGuide[0] },
    { id: "t2", label: t.modalTabs.bachelorGuide[1] },
    { id: "t3", label: t.modalTabs.bachelorGuide[2] },
  ],
  showUpload: true,
  initialAddValues: { status: "doing", progressPercent: 25, language: "Tiếng Việt" },
  addFields: ({ t }) => [
    { name: "studentCode", label: t.bachelorGuide.colStudentCode, tab: "t1", placeholder: "21020001" },
    { name: "studentName", label: t.bachelorGuide.colStudent, tab: "t1", required: true },
    { name: "program", label: t.bachelorGuide.colProgram, tab: "t1", required: true },
    { name: "className", label: t.bachelorGuide.colClassName, tab: "t1", placeholder: "BJS" },
    { name: "classCohort", label: t.bachelorGuide.colCohortOnly, tab: "t1", required: true, placeholder: "BJS / K2022" },
    { name: "capstoneName", label: t.bachelorGuide.colCapstone, tab: "t2", required: true },
    { name: "supervisor", label: t.bachelorGuide.colSupervisor, tab: "t2", required: true },
    { name: "progressPercent", label: t.bachelorGuide.colProgress, tab: "t2", type: "number" },
    {
      name: "status",
      label: t.bachelorGuide.colStatus,
      tab: "t2",
      type: "select",
      options: [
        { value: "doing", label: t.statuses.doing },
        { value: "defended", label: t.statuses.defended },
      ],
    },
    { name: "assignDate", label: t.bachelorGuide.colAssignDate, tab: "t3", type: "date", placeholder: "05/09/2025" },
    { name: "expectedEndDate", label: t.bachelorGuide.colExpectedEnd, tab: "t3", type: "date", placeholder: "20/01/2026" },
    { name: "notes", label: t.bachelorGuide.colNotes, tab: "t3", type: "textarea" },
  ],
  editFields: (ctx) => BACHELOR_GUIDE_CONFIG.addFields(ctx),
  normalizePayload: (vals, { t }) => {
    const status = (vals.status as BachelorThesisRecord["status"]) || "doing";
    return {
      ...vals,
      supervisorDate: vals.assignDate || "05/09/2025",
      language: vals.language || "Tiếng Việt",
      status,
      statusText: status === "doing" ? t.statuses.doing : t.statuses.defended,
    };
  },
};
