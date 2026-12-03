import type { Role } from "./auth.types";
import type { WorkflowFields } from "./common.types";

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
  phone?: string;
  role: string;
  roleKey?: Role;
  status: "active" | "locked" | "inactive";
  statusText: string;
  notes?: string;
}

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

export interface OverviewStatistics {
  topicsTotal: number;
  publicationsTotal: number;
  advisingTotal: number;
  conferencesTotal: number;
  fieldDistribution: { label: string; count: number; percent: number }[];
  publicationSeries: { label: string; international: number; domestic: number }[];
}
