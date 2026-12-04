import { OverviewStatsPanel } from "@/components/dashboard/OverviewStatsPanel";
import { trData } from "@/i18n/translations";
import type { CourseRow, OverviewTask } from "@/types";
import type { AcademicModuleDescriptor } from "./module-schema.types";

export const OVERVIEW_CONFIG: AcademicModuleDescriptor<OverviewTask> = {
  breadcrumbLabel: ({ t }) => t.nav.overview,
  title: ({ t }) => t.overview.upcomingTasks,
  searchPlaceholder: ({ t }) => t.overview.searchTasks,
  searchPredicate: (task, q, { lang }) =>
    task.title.toLowerCase().includes(q) ||
    trData(task.title, lang).toLowerCase().includes(q) ||
    task.department.toLowerCase().includes(q) ||
    task.assignee.toLowerCase().includes(q),
  filterOptions: ({ t }) => [
    { value: "all", label: `${t.overview.colStatus}: ${t.crud.all}` },
    { value: "need_supplement", label: t.statuses.need_supplement },
    { value: "processing", label: t.statuses.processing },
    { value: "on_time", label: t.statuses.on_time },
    { value: "done", label: t.statuses.done },
  ],
  filterPredicate: (task, f) => task.status === f,
  topSlot: ({ stats, tasks, t }) => <OverviewStatsPanel stats={stats} tasks={tasks ?? []} t={t} />,
  columns: ({ t, lang }) => [
    { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (row) => row.stt },
    {
      key: "title",
      header: t.overview.colTaskName,
      render: (row, sel) => (
        <strong className={sel ? "vju-text-crimson" : undefined}>{trData(row.title, lang)}</strong>
      ),
      csvValue: (row) => trData(row.title, lang),
    },
    { key: "department", header: t.overview.colModule, render: (row) => trData(row.department, lang) },
    { key: "assignee", header: t.overview.colAssignee, render: (row) => trData(row.assignee, lang) },
    { key: "deadline", header: t.overview.colDeadline, render: (row) => row.deadline },
    {
      key: "status",
      header: t.overview.colStatus,
      render: (row) => (
        <span
          className={`badge-tag-status ${
            row.status === "need_supplement"
              ? "badge-tag-status--danger"
              : row.status === "done"
                ? "badge-tag-status--success"
                : "badge-tag-status--warning"
          }`}
        >
          {t.statuses[row.status]}
        </span>
      ),
      csvValue: (row) => t.statuses[row.status],
    },
  ],
  detailTitle: (row, { lang }) => trData(row.title, lang),
  detailFields: ({ t, lang }) => [
    { label: t.overview.colTaskName, value: (row) => trData(row.title, lang) },
    { label: t.overview.colModule, value: (row) => trData(row.department, lang) },
    { label: t.overview.colAssignee, value: (row) => trData(row.assignee, lang) },
    { label: t.overview.colDeadline, value: (row) => row.deadline },
    { label: t.overview.colStatus, value: (row) => t.statuses[row.status], highlight: true },
  ],
  recordLabel: (row) => row.title,
  modalTitleAdd: ({ t }) => `${t.crud.addTitlePrefix} ${t.overview.modalTitle}`,
  modalTitleEdit: ({ t }) => `${t.crud.editTitlePrefix} ${t.overview.modalTitle}`,
  modalTabs: ({ t }) => [
    { id: "t1", label: t.modalTabs.overview[0] },
    { id: "t2", label: t.modalTabs.overview[1] },
    { id: "t3", label: t.modalTabs.overview[2] },
  ],
  initialAddValues: { status: "processing" },
  addFields: ({ t }) => [
    { name: "title", label: t.overview.colTaskName, tab: "t1", required: true },
    { name: "department", label: t.overview.colModule, tab: "t2", required: true },
    { name: "assignee", label: t.overview.colAssignee, tab: "t2", required: true },
    { name: "deadline", label: t.overview.colDeadline, tab: "t3", type: "date", required: true, placeholder: "30/12/2025" },
    {
      name: "status",
      label: t.overview.colStatus,
      tab: "t3",
      type: "select",
      options: [
        { value: "need_supplement", label: t.statuses.need_supplement },
        { value: "processing", label: t.statuses.processing },
        { value: "on_time", label: t.statuses.on_time },
        { value: "done", label: t.statuses.done },
      ],
    },
  ],
  editFields: (ctx) => OVERVIEW_CONFIG.addFields(ctx),
  normalizePayload: (vals, { t }) => {
    const status = (vals.status as OverviewTask["status"]) || "processing";
    return {
      ...vals,
      title: String(vals.title ?? "").trim(),
      department: String(vals.department ?? "").trim(),
      assignee: String(vals.assignee ?? "").trim(),
      status,
      statusText: t.statuses[status],
    };
  },
};

export const COURSES_CONFIG: AcademicModuleDescriptor<CourseRow> = {
  breadcrumbLabel: ({ t }) => t.nav.courses,
  title: ({ t }) => t.nav.courses,
  searchPlaceholder: ({ t }) => t.courses.searchPlaceholder,
  searchPredicate: (c, q, { lang }) =>
    c.name.toLowerCase().includes(q) ||
    trData(c.name, lang).toLowerCase().includes(q) ||
    (c.code || "").toLowerCase().includes(q) ||
    (c.lecturer || "").toLowerCase().includes(q),
  filterOptions: ({ t }) => [
    { value: "all", label: t.courses.allLevels },
    { value: "Cử nhân", label: t.courses.levelBachelor },
    { value: "Thạc sĩ", label: t.courses.levelMaster },
    { value: "Tiến sĩ", label: t.courses.levelPhd },
  ],
  filterPredicate: (c, f) => c.level === f,
  columns: ({ t, lang }) => [
    { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (c) => c.stt },
    {
      key: "name",
      header: t.courses.fieldName,
      render: (c, sel) => (
        <strong className={sel ? "vju-text-crimson" : undefined}>{trData(c.name, lang)}</strong>
      ),
    },
    { key: "code", header: t.courses.colCode, render: (c) => c.code || "—" },
    { key: "level", header: t.courses.colLevel, render: (c) => trData(c.level || "Thạc sĩ", lang) },
    { key: "program", header: t.courses.colProgram, render: (c) => trData(c.program || "Khoa học máy tính", lang) },
    { key: "lecturer", header: t.courses.colLecturer, render: (c) => trData(c.lecturer, lang) || "—" },
  ],
  detailTitle: (c, { lang }) => `${c.code || c.stt} - ${trData(c.name, lang)}`,
  detailFields: ({ t, lang }) => [
    { label: t.courses.fieldCode, value: (c) => c.code || "—" },
    { label: t.courses.fieldName, value: (c) => trData(c.name, lang) },
    { label: t.courses.fieldLevel, value: (c) => trData(c.level || "Thạc sĩ", lang) },
    { label: t.courses.fieldProgram, value: (c) => trData(c.program || "—", lang) },
    { label: t.courses.fieldCredits, value: (c) => c.credits ?? 3 },
    { label: t.courses.fieldAcademicYear, value: (c) => c.academicYear || "2025-2026" },
    { label: t.courses.fieldLecturer, value: (c) => trData(c.lecturer, lang) || "—" },
    { label: t.courses.fieldLanguage, value: (c) => trData(c.language || "Tiếng Anh", lang) },
  ],
  recordLabel: (c) => c.name,
  modalTitleAdd: ({ t }) => t.courses.modalTitleAdd,
  modalTitleEdit: ({ t }) => t.courses.modalTitleEdit,
  modalTabs: ({ t }) => [
    { id: "t1", label: t.courses.tabInfo },
    { id: "t2", label: t.courses.tabLecturer },
    { id: "t3", label: t.courses.tabSchedule },
  ],
  showUpload: true,
  initialAddValues: {
    code: "MEE23012",
    level: "Thạc sĩ",
    program: "Khoa học máy tính",
    credits: 3,
    academicYear: "2025-2026",
    coLecturer: "Chưa có đồng hướng dẫn",
    language: "Tiếng Anh",
    startDate: "10/09/2026",
    endDate: "20/12/2027",
    status: "Đang diễn ra",
  },
  addFields: ({ t, lang }) => [
    { name: "code", label: t.courses.fieldCode, tab: "t1", required: true },
    { name: "name", label: t.courses.fieldName, tab: "t1", required: true },
    {
      name: "level",
      label: t.courses.fieldLevel,
      tab: "t1",
      type: "select",
      options: [
        { value: "Cử nhân", label: t.courses.levelBachelor },
        { value: "Thạc sĩ", label: t.courses.levelMaster },
        { value: "Tiến sĩ", label: t.courses.levelPhd },
      ],
    },
    { name: "program", label: t.courses.fieldProgram, tab: "t1", required: true },
    { name: "credits", label: t.courses.fieldCredits, tab: "t1", type: "number" },
    { name: "academicYear", label: t.courses.fieldAcademicYear, tab: "t1", placeholder: "2025-2026" },
    { name: "lecturer", label: t.courses.fieldLecturer, tab: "t2", required: true },
    { name: "coLecturer", label: t.courses.fieldCoLecturer, tab: "t2" },
    {
      name: "language",
      label: t.courses.fieldLanguage,
      tab: "t2",
      type: "select",
      options: [
        { value: "Tiếng Anh", label: trData("Tiếng Anh", lang) },
        { value: "Tiếng Nhật", label: trData("Tiếng Nhật", lang) },
        { value: "Tiếng Việt", label: trData("Tiếng Việt", lang) },
      ],
    },
    { name: "startDate", label: t.courses.fieldStartDate, tab: "t3", type: "date", required: true },
    { name: "endDate", label: t.courses.fieldEndDate, tab: "t3", type: "date", required: true },
    {
      name: "status",
      label: t.courses.fieldStatus,
      tab: "t3",
      type: "select",
      options: [
        { value: "Đang diễn ra", label: t.statuses.ongoing },
        { value: "Đã hoàn thành", label: t.statuses.done },
      ],
    },
    { name: "notes", label: t.crud.notes, tab: "t3", type: "textarea" },
  ],
  editFields: (ctx) => COURSES_CONFIG.addFields(ctx),
  normalizePayload: (vals) => {
    const rawCredits = Number(vals.credits);
    const credits = Number.isFinite(rawCredits) && rawCredits >= 0 ? rawCredits : 3;
    return {
      ...vals,
      code: String(vals.code ?? "").trim().toUpperCase(),
      name: String(vals.name ?? "").trim(),
      program: String(vals.program ?? "").trim(),
      academicYear: String(vals.academicYear ?? "2025-2026").trim(),
      lecturer: String(vals.lecturer ?? "").trim(),
      credits,
    };
  },
};
