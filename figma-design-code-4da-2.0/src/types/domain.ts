import type { Language } from "@src/i18n/translations";

export type NavItemKey =
  | "home"
  | "overview"
  | "courses"
  | "publications"
  | "master-guide"
  | "bachelor-guide"
  | "student-research"
  | "lecturer-topics"
  | "phd"
  | "lecturer-info"
  | "certificate"
  | "accounts"
  | "conference"
  | "change-password";

/** Attachment metadata saved alongside each record. */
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

export type NotificationCategory =
  | "NCKH"
  | "Báo cáo"
  | "Hội thảo"
  | "Đào tạo"
  | "Hệ thống";

export interface NotificationItem {
  id: string;
  title: string;
  content: string;
  time: string;
  category: NotificationCategory;
  read: boolean;
  /** Navigation target when the notification is clicked. */
  targetView?: string;
  /** Pre-translated payload so generated notifications follow VI / EN / JA. */
  i18n?: Partial<Record<Language, { title: string; content: string }>>;
}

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

/** Danh mục hội thảo/sự kiện quốc tế (không phải hồ sơ phê duyệt). */
export interface ConferenceRecord {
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

/** Alias matching common Backend terminology (Workshop = Conference). */
export type Workshop = ConferenceRecord;
export type ResearchProject = FacultyTopicRecord | StudentResearchRecord;
export type Publication = PublicationRecord;
export type Notification = NotificationItem;

export interface DashboardStats {
  totalTopics: number;
  totalPublications: number;
  internationalPublications: number;
  totalAdvising: number;
  totalConferences: number;
  internationalConferences: number;
}
