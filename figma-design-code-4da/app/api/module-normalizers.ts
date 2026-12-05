import type { AcademicModuleKey } from "./modules.api";
import {
  asRecord,
  conferenceStatus,
  displayDate,
  guidanceStatus,
  num,
  overviewStatus,
  projectStatus,
  registrationStatus,
  text,
  withStt,
  type JsonRecord,
} from "./module-adapter-utils";

/**
 * Chuẩn hoá record từ Backend Spring (`courseCode`, `projectTitle`, ...)
 * về model hiển thị của Frontend. Record đã đúng chuẩn FE vẫn được giữ nguyên.
 */
export function normalizeModuleRecord(
  moduleKey: AcademicModuleKey,
  rawValue: unknown,
  index = 0,
): JsonRecord {
  const raw = asRecord(rawValue) ?? {};
  const base: JsonRecord = { ...raw, stt: withStt(raw, index) };

  if (moduleKey === "overview") {
    return {
      ...base,
      id: text(raw.id, raw.taskId),
      title: text(raw.title, raw.taskName, raw.name),
      department: text(raw.department, raw.module, raw.unit),
      assignee: text(raw.assignee, raw.assigneeName),
      deadline: displayDate(raw.deadline),
      status: overviewStatus(raw.status ?? raw.taskStatus),
      statusText: text(raw.statusText),
    };
  }

  if (moduleKey === "courses") {
    const code = text(raw.code, raw.courseCode);
    return {
      ...base,
      id: text(raw.id, raw.courseId, code),
      code,
      courseCode: code,
      name: text(raw.name, raw.courseName),
      courseName: text(raw.courseName, raw.name),
      level: text(raw.level, raw.educationLevel) || "Thạc sĩ",
      educationLevel: text(raw.educationLevel, raw.level),
      program: text(raw.program, raw.major),
      credits: num(raw.credits, raw.credit) ?? 3,
      academicYear: text(raw.academicYear),
      lecturer: text(raw.lecturer, raw.lecturerName),
      coLecturer: text(raw.coLecturer),
      language: text(raw.language) || "Tiếng Anh",
      startDate: displayDate(raw.startDate),
      endDate: displayDate(raw.endDate),
      status: text(raw.status) || "Đang diễn ra",
      notes: text(raw.notes, raw.evaluationNotes),
      evaluationNotes: text(raw.evaluationNotes, raw.notes),
    };
  }

  if (moduleKey === "publications") {
    const authorsCount = num(raw.authorsCount, raw.authorCount) ?? 0;
    const issn = text(raw.issn, raw.internationalStandardCode);
    const link = text(raw.link, raw.linkDoi);
    return {
      ...base,
      id: text(raw.id, raw.publicationId),
      title: text(raw.title),
      authorsCount,
      authorCount: authorsCount,
      authors: text(raw.authors, raw.authorNames),
      journalType: text(raw.journalType, raw.journalConferenceType) || "Tạp chí quốc tế",
      journalConferenceType: text(raw.journalConferenceType, raw.journalType),
      journalName: text(raw.journalName, raw.journalConferenceName) || text(raw.journalType),
      publishDate: displayDate(raw.publishDate),
      semesterYear: text(raw.semesterYear),
      evidenceCode: text(raw.evidenceCode) === "need_supplement" ? "need_supplement" : "updated",
      evidenceCodeText: text(raw.evidenceCodeText),
      issn,
      internationalStandardCode: issn,
      volumeIssuePage: text(raw.volumeIssuePage),
      pages: text(raw.pages),
      budget: text(raw.budget, raw.fundingSupport),
      maxScore: num(raw.maxScore),
      fundingSupport: text(raw.fundingSupport),
      relatedProject: text(raw.relatedProject, raw.projectTitle, raw.projectId),
      projectId: raw.projectId,
      category: text(raw.category) || "KHCN",
      link,
      linkDoi: link,
      language: text(raw.language) || "Tiếng Anh",
      topic: text(raw.topic),
      researchGroup: text(raw.researchGroup),
      proofFile: text(raw.proofFile),
      notes: text(raw.notes),
    };
  }

  if (moduleKey === "student-research" || moduleKey === "lecturer-topics") {
    const code = text(raw.code, raw.projectCode);
    const title = text(raw.title, raw.projectTitle, raw.topicName);
    const leader = text(raw.leader, raw.leadResearcherName, raw.supervisor, raw.leadResearcher);
    const startDate = displayDate(raw.startDate);
    const endDate = displayDate(raw.endDate);
    const status = projectStatus(raw.status ?? raw.projectStatus);
    const common: JsonRecord = {
      ...base,
      id: text(raw.id, raw.projectId),
      code,
      projectCode: code,
      title,
      projectTitle: title,
      leader,
      leadResearcherName: leader,
      unit: text(raw.unit, raw.hostingUnit, raw.department),
      hostingUnit: text(raw.hostingUnit, raw.unit),
      startDate,
      endDate,
      duration: text(raw.duration) || [startDate, endDate].filter(Boolean).join(" - "),
      status,
      statusText: text(raw.statusText),
      projectType: text(raw.projectType),
      membersCount: num(raw.membersCount, raw.memberCount) ?? 0,
      members: text(raw.members),
      proofFile: text(raw.proofFile),
      evaluation: text(raw.evaluation, raw.ranking, raw.statusText),
      ranking: text(raw.ranking, raw.evaluation),
    };

    if (moduleKey === "student-research") {
      return {
        ...common,
        topicCode: code,
        topicName: title,
        field: text(raw.field, raw.researchField),
        students: text(raw.students, raw.studentNames, raw.studentCode),
        classCohort: text(raw.classCohort, raw.className, raw.cohort),
        supervisor: leader,
        reportDate: displayDate(raw.reportDate),
        language: text(raw.language) || "Tiếng Việt",
        notes: text(raw.notes),
      };
    }

    return {
      ...common,
      topicType: text(raw.topicType, raw.projectType),
      reward: text(raw.reward),
      acceptanceDate: displayDate(raw.acceptanceDate),
      projectProgram: text(raw.projectProgram),
    };
  }

  if (moduleKey === "master-guide" || moduleKey === "bachelor-guide") {
    const topic = text(raw.topicTitle, raw.thesisName, raw.capstoneName, raw.title);
    const studentName = text(raw.studentName, raw.student, raw.studentCode);
    const supervisor = text(raw.supervisor, raw.advisorName, raw.advisor, raw.advisorId);
    const progress = num(raw.progress, raw.progressPercent) ?? 0;
    const status = guidanceStatus(raw.status ?? raw.researchStatus);
    const common: JsonRecord = {
      ...base,
      id: text(raw.id, raw.assignmentId),
      studentCode: text(raw.studentCode),
      studentName,
      supervisor,
      advisorName: supervisor,
      classCohort: text(raw.classCohort, raw.className, raw.cohort),
      status,
      statusText: text(raw.statusText),
      progress,
      progressPercent: progress,
      score: num(raw.score),
      evaluationNotes: text(raw.evaluationNotes),
      defenseDate: displayDate(raw.defenseDate),
      deadline: displayDate(raw.deadline),
      startDate: displayDate(raw.startDate),
      language: text(raw.language) || "Tiếng Anh",
      notes: text(raw.notes),
      guidanceType: text(raw.guidanceType),
    };

    if (moduleKey === "master-guide") {
      return {
        ...common,
        thesisName: topic,
        topicTitle: topic,
        degree: text(raw.degree) || "Thạc sĩ",
        program: text(raw.program) || "Khoa học máy tính",
        coSupervisor: text(raw.coSupervisor),
      };
    }

    return {
      ...common,
      capstoneName: topic,
      topicTitle: topic,
      program: text(raw.program) || "Khoa học máy tính",
      className: text(raw.className),
      cohort: text(raw.cohort),
      assignDate: displayDate(raw.assignDate ?? raw.startDate),
      supervisorDate: displayDate(raw.supervisorDate),
      expectedEndDate: displayDate(raw.expectedEndDate ?? raw.deadline),
    };
  }

  if (moduleKey === "phd") {
    const status = guidanceStatus(raw.status ?? raw.researchStatus);
    return {
      ...base,
      id: text(raw.id, raw.candidateId),
      candidateCode: text(raw.candidateCode),
      candidateName: text(raw.candidateName, raw.fullName),
      thesis: text(raw.thesis, raw.dissertationTitle),
      dissertationTitle: text(raw.dissertationTitle, raw.thesis),
      cohort: text(raw.cohort, raw.academicYearCohort),
      academicYearCohort: text(raw.academicYearCohort, raw.cohort),
      status,
      statusText: text(raw.statusText),
      unit: text(raw.unit, raw.department),
      department: text(raw.department, raw.unit),
      institution: text(raw.institution, raw.trainingInstitution),
      trainingInstitution: text(raw.trainingInstitution, raw.institution),
      degree: text(raw.degree) || "Tiến sĩ",
      supervisor: text(raw.supervisor, raw.primaryAdvisorName, raw.primaryAdvisor),
      primaryAdvisor: text(raw.primaryAdvisor, raw.primaryAdvisorName),
      notes: text(raw.notes),
    };
  }

  if (moduleKey === "conference") {
    const status = conferenceStatus(raw.status ?? raw.conferenceStatus);
    return {
      ...base,
      id: text(raw.id, raw.conferenceId),
      conference: text(raw.conference, raw.conferenceName),
      conferenceName: text(raw.conferenceName, raw.conference),
      organizer: text(raw.organizer),
      deadline: displayDate(raw.deadline ?? raw.submissionDeadline),
      submissionDeadline: displayDate(raw.submissionDeadline ?? raw.deadline),
      eventDates:
        text(raw.eventDates) ||
        [displayDate(raw.startDate), displayDate(raw.endDate)].filter(Boolean).join(" - "),
      startDate: displayDate(raw.startDate),
      endDate: displayDate(raw.endDate),
      location: text(raw.location),
      field: text(raw.field, raw.researchField),
      status,
      statusText: text(raw.statusText),
      notes: text(raw.notes),
      registrationStatus: registrationStatus(
        raw.registrationStatus ?? raw.participationStatus,
      ),
    };
  }

  if (moduleKey === "lecturer-info") {
    return {
      ...base,
      id: text(raw.id, raw.userId),
      userId: text(raw.userId, raw.id),
      lecturerCode: text(raw.lecturerCode, raw.code, raw.identifierCode),
      fullName: text(raw.fullName, raw.name),
      title: text(raw.title, raw.academicTitle, raw.academicDegree) || "Tiến sĩ",
      unit: text(raw.unit, raw.department, raw.faculty),
      department: text(raw.department, raw.unit),
      email: text(raw.email),
      position: text(raw.position, raw.lecturerRank, raw.jobTitle),
      expertise: text(raw.expertise, raw.researchField, raw.specialization),
      englishCert: text(raw.englishCert, raw.englishCertificate),
      itCert: text(raw.itCert, raw.itCertificate),
      leadBooks: num(raw.leadBooks, raw.leadBookCount) ?? 0,
      coBooks: num(raw.coBooks, raw.coBookCount) ?? 0,
      phdAdvisees: num(raw.phdAdvisees, raw.phdAdviseeCount) ?? 0,
      bachelorAdvisees: num(raw.bachelorAdvisees, raw.bachelorAdviseeCount) ?? 0,
      projectsLed: num(raw.projectsLed, raw.leadProjectCount) ?? 0,
      passport: text(raw.passport),
    };
  }

  return base;
}
