import { trData } from "@/i18n/translations";
import type { CertificateRecord, ConferenceRecord, FacultyProfileRecord } from "@/types";
import type { AcademicModuleDescriptor } from "./module-schema.types";

export const LECTURER_INFO_CONFIG: AcademicModuleDescriptor<FacultyProfileRecord> = {
  breadcrumbLabel: ({ t }) => t.nav.lecturerInfo,
  title: ({ t }) => t.lecturerInfo.listTitle,
  searchPlaceholder: ({ t }) => t.lecturerInfo.searchPlaceholder,
  searchPredicate: (f, q) =>
    f.fullName.toLowerCase().includes(q) ||
    f.title.toLowerCase().includes(q) ||
    f.englishCert.toLowerCase().includes(q),
  filterOptions: ({ t, lang }) => [
    { value: "all", label: `${t.lecturerInfo.colTitle}: ${t.crud.all}` },
    { value: "Phó giáo sư", label: trData("Phó giáo sư", lang) },
    { value: "Tiến sĩ", label: trData("Tiến sĩ", lang) },
  ],
  filterPredicate: (f, val) => f.title === val,
  columns: ({ t, lang }) => [
    { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (f) => f.stt },
    { key: "fullName", header: t.lecturerInfo.colName, render: (f, sel) => <strong className={sel ? "vju-text-crimson" : undefined}>{trData(f.fullName, lang)}</strong> },
    { key: "englishCert", header: t.lecturerInfo.colEnglishCert, render: (f) => trData(f.englishCert, lang) },
    { key: "itCert", header: t.lecturerInfo.colItCert, render: (f) => trData(f.itCert, lang) },
    { key: "leadBooks", header: t.lecturerInfo.colLeadBooks, render: (f) => f.leadBooks },
    { key: "coBooks", header: t.lecturerInfo.colCoBooks, render: (f) => f.coBooks },
  ],
  detailTitle: (f, { t, lang }) => `${trData(f.fullName, lang)} - ${t.lecturerInfo.detailSuffix}`,
  detailFields: ({ t, lang }) => [
    { label: t.lecturerInfo.colName, value: (f) => trData(f.fullName, lang) },
    { label: t.lecturerInfo.colTitle, value: (f) => trData(f.title, lang) },
    { label: t.lecturerInfo.colPhdAdvisees, value: (f) => f.phdAdvisees },
    { label: t.lecturerInfo.colBachelorAdvisees, value: (f) => f.bachelorAdvisees },
    { label: t.lecturerInfo.colProjectsLed, value: (f) => f.projectsLed },
    { label: t.lecturerInfo.colPassport, value: (f) => trData(f.passport, lang) },
  ],
  recordLabel: (f) => f.fullName,
  modalTitleAdd: ({ t }) => `${t.crud.addTitlePrefix} ${t.lecturerInfo.modalTitle}`,
  modalTitleEdit: ({ t }) => `${t.crud.editTitlePrefix} ${t.lecturerInfo.modalTitle}`,
  modalTabs: ({ t }) => [
    { id: "t1", label: t.modalTabs.lecturerInfo[0] },
    { id: "t2", label: t.modalTabs.lecturerInfo[1] },
    { id: "t3", label: t.modalTabs.lecturerInfo[2] },
  ],
  initialAddValues: { title: "Tiến sĩ", leadBooks: 0, coBooks: 0, phdAdvisees: 0, bachelorAdvisees: 0, projectsLed: 0 },
  addFields: ({ t }) => [
    { name: "fullName", label: t.lecturerInfo.colName, tab: "t1", required: true },
    { name: "title", label: t.lecturerInfo.colTitle, tab: "t1", required: true },
    { name: "englishCert", label: t.lecturerInfo.colEnglishCert, tab: "t2" },
    { name: "itCert", label: t.lecturerInfo.colItCert, tab: "t2" },
    { name: "leadBooks", label: t.lecturerInfo.colLeadBooks, tab: "t2", type: "number" },
    { name: "coBooks", label: t.lecturerInfo.colCoBooks, tab: "t2", type: "number" },
    { name: "phdAdvisees", label: t.lecturerInfo.colPhdAdvisees, tab: "t3", type: "number" },
    { name: "bachelorAdvisees", label: t.lecturerInfo.colBachelorAdvisees, tab: "t3", type: "number" },
    { name: "projectsLed", label: t.lecturerInfo.colProjectsLed, tab: "t3", type: "number" },
    { name: "passport", label: t.lecturerInfo.colPassport, tab: "t3" },
  ],
  editFields: (ctx) => LECTURER_INFO_CONFIG.addFields(ctx),
  normalizePayload: (vals) => vals,
};

export const CERTIFICATE_CONFIG: AcademicModuleDescriptor<CertificateRecord> = {
  breadcrumbLabel: ({ t }) => t.nav.certificate,
  title: ({ t }) => t.certificate.listTitle,
  searchPlaceholder: ({ t }) => t.certificate.searchPlaceholder,
  searchPredicate: (c, q, { lang }) =>
    c.fullName.toLowerCase().includes(q) ||
    c.major.toLowerCase().includes(q) ||
    trData(c.major, lang).toLowerCase().includes(q),
  filterOptions: ({ t, lang }) => [
    { value: "all", label: `${t.certificate.colGender}: ${t.crud.all}` },
    { value: "Nam", label: trData("Nam", lang) },
    { value: "Nữ", label: trData("Nữ", lang) },
  ],
  filterPredicate: (c, f) => c.gender === f,
  columns: ({ t, lang }) => [
    { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (c) => c.stt },
    { key: "fullName", header: t.certificate.colName, render: (c, sel) => <strong className={sel ? "vju-text-crimson" : undefined}>{c.fullName}</strong> },
    { key: "dob", header: t.certificate.colDob, render: (c) => c.dob },
    { key: "birthPlace", header: t.certificate.colBirthPlace, render: (c) => trData(c.birthPlace, lang) },
    { key: "gender", header: t.certificate.colGender, render: (c) => trData(c.gender, lang) },
    { key: "academicDegree", header: t.certificate.colDegree, render: (c) => trData(c.academicDegree, lang) },
    { key: "major", header: t.certificate.colMajor, render: (c) => trData(c.major, lang) },
    { key: "certTypes", header: t.certificate.colCertTypes, render: (c) => trData(c.certTypes, lang) },
  ],
  detailTitle: (c, { t }) => `${c.fullName} - ${t.certificate.detailSuffix}`,
  detailFields: ({ t, lang }) => [
    { label: t.certificate.colName, value: (c) => c.fullName },
    { label: t.certificate.colPedagogy, value: (c) => trData(c.pedagogyCert, lang) },
    { label: t.certificate.colManager, value: (c) => trData(c.managerCert, lang) },
    { label: t.certificate.colItAdvanced, value: (c) => trData(c.itAdvancedCert, lang) },
    { label: t.certificate.colEntryYear, value: (c) => c.entryYear },
  ],
  recordLabel: (c) => c.fullName,
  modalTitleAdd: ({ t }) => `${t.crud.addTitlePrefix} ${t.certificate.modalTitle}`,
  modalTitleEdit: ({ t }) => `${t.crud.editTitlePrefix} ${t.certificate.modalTitle}`,
  modalTabs: ({ t }) => [
    { id: "t1", label: t.modalTabs.certificate[0] },
    { id: "t2", label: t.modalTabs.certificate[1] },
    { id: "t3", label: t.modalTabs.certificate[2] },
  ],
  initialAddValues: { gender: "Nam", academicDegree: "Tiến sĩ", entryYear: 2020 },
  addFields: ({ t, lang }) => [
    { name: "fullName", label: t.certificate.colName, tab: "t1", required: true },
    { name: "lecturerCode", label: t.certificate.colLecturerCode, tab: "t1", placeholder: "GV-001" },
    { name: "dob", label: t.certificate.colDob, tab: "t1", type: "date", placeholder: "12/05/1985" },
    {
      name: "gender",
      label: t.certificate.colGender,
      tab: "t1",
      type: "select",
      options: [
        { value: "Nam", label: trData("Nam", lang) },
        { value: "Nữ", label: trData("Nữ", lang) },
      ],
    },
    { name: "birthPlace", label: t.certificate.colBirthPlace, tab: "t1" },
    { name: "unit", label: t.certificate.colUnit, tab: "t2" },
    { name: "major", label: t.certificate.colMajor, tab: "t2", required: true },
    { name: "academicDegree", label: t.certificate.colDegree, tab: "t2" },
    { name: "entryYear", label: t.certificate.colEntryYear, tab: "t2", type: "number" },
    { name: "certNumber", label: t.certificate.colCertNumber, tab: "t3", placeholder: "CCSP-2024-01" },
    { name: "certTypes", label: t.certificate.colCertTypes, tab: "t3" },
    { name: "pedagogyCert", label: t.certificate.colPedagogy, tab: "t3" },
    { name: "managerCert", label: t.certificate.colManager, tab: "t3" },
    { name: "itBasicCert", label: t.certificate.colItBasic, tab: "t3" },
    { name: "itAdvancedCert", label: t.certificate.colItAdvanced, tab: "t3" },
    { name: "notes", label: t.crud.notes, tab: "t3", type: "textarea" },
  ],
  editFields: (ctx) => CERTIFICATE_CONFIG.addFields(ctx),
  normalizePayload: (vals) => vals,
};

export const CONFERENCE_CONFIG: AcademicModuleDescriptor<ConferenceRecord> = {
  breadcrumbLabel: ({ t }) => t.nav.conference,
  title: ({ t }) => t.conference.listTitle,
  searchPlaceholder: ({ t }) => t.conference.searchPlaceholder,
  searchPredicate: (conf, q, { lang }) =>
    conf.conference.toLowerCase().includes(q) ||
    trData(conf.conference, lang).toLowerCase().includes(q) ||
    conf.location.toLowerCase().includes(q) ||
    conf.field.toLowerCase().includes(q),
  filterOptions: ({ t }) => [
    { value: "all", label: `${t.conference.colStatus}: ${t.crud.all}` },
    { value: "open", label: t.statuses.open },
    { value: "upcoming", label: t.statuses.upcoming },
    { value: "ended", label: t.statuses.ended },
  ],
  filterPredicate: (conf, f) => conf.status === f,
  columns: ({ t, lang }) => [
    { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (conf) => conf.stt },
    {
      key: "conference",
      header: t.conference.colConference,
      render: (conf, sel) => <strong className={sel ? "vju-text-crimson" : undefined}>{trData(conf.conference, lang)}</strong>,
      csvValue: (conf) => trData(conf.conference, lang),
    },
    { key: "deadline", header: t.conference.colDeadline, render: (conf) => conf.deadline },
    { key: "eventDates", header: t.conference.colEventDates, render: (conf) => conf.eventDates },
    { key: "location", header: t.conference.colLocation, render: (conf) => trData(conf.location, lang), csvValue: (conf) => trData(conf.location, lang) },
    { key: "field", header: t.conference.colField, render: (conf) => trData(conf.field, lang), csvValue: (conf) => trData(conf.field, lang) },
    {
      key: "status",
      header: t.conference.colStatus,
      render: (conf) => (
        <span className={`badge-tag-status ${conf.status === "ended" ? "badge-tag-status--success" : conf.status === "upcoming" ? "badge-tag-status--info" : "badge-tag-status--warning"}`}>
          {t.statuses[conf.status]}
        </span>
      ),
      csvValue: (conf) => t.statuses[conf.status],
    },
  ],
  detailTitle: (conf, { lang }) => trData(conf.conference, lang),
  detailFields: ({ t, lang }) => [
    { label: t.conference.colConference, value: (conf) => trData(conf.conference, lang) },
    { label: t.conference.colOrganizer, value: (conf) => conf.organizer || "—" },
    { label: t.conference.colDeadline, value: (conf) => conf.deadline },
    { label: t.conference.colEventDates, value: (conf) => conf.eventDates },
    { label: t.conference.colLocation, value: (conf) => trData(conf.location, lang) },
    { label: t.conference.colField, value: (conf) => trData(conf.field, lang) },
    { label: t.conference.colStatus, value: (conf) => t.statuses[conf.status], highlight: true },
  ],
  recordLabel: (conf) => conf.conference,
  modalTitleAdd: ({ t }) => `${t.crud.addTitlePrefix} ${t.conference.modalTitle}`,
  modalTitleEdit: ({ t }) => `${t.crud.editTitlePrefix} ${t.conference.modalTitle}`,
  modalTabs: ({ t }) => [
    { id: "t1", label: t.modalTabs.conference[0] },
    { id: "t2", label: t.modalTabs.conference[1] },
    { id: "t3", label: t.modalTabs.conference[2] },
  ],
  initialAddValues: { status: "open" },
  addFields: ({ t }) => [
    { name: "conference", label: t.conference.colConference, tab: "t1", required: true },
    { name: "organizer", label: t.conference.colOrganizer, tab: "t1" },
    { name: "field", label: t.conference.colField, tab: "t1", required: true },
    { name: "deadline", label: t.conference.colDeadline, tab: "t2", type: "date", required: true, placeholder: "20/11/2025" },
    { name: "eventDates", label: t.conference.colEventDates, tab: "t2", type: "date", required: true, placeholder: "15-17/12/2025" },
    { name: "location", label: t.conference.colLocation, tab: "t2", required: true, placeholder: "Tokyo, Nhật Bản" },
    {
      name: "status",
      label: t.conference.colStatus,
      tab: "t3",
      type: "select",
      options: [
        { value: "open", label: t.statuses.open },
        { value: "upcoming", label: t.statuses.upcoming },
        { value: "ended", label: t.statuses.ended },
      ],
    },
  ],
  editFields: (ctx) => CONFERENCE_CONFIG.addFields(ctx),
  normalizePayload: (vals, { t }) => {
    const status = (vals.status as ConferenceRecord["status"]) || "open";
    return { ...vals, status, statusText: t.statuses[status] };
  },
};
