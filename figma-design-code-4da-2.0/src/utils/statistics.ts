import type {
  BachelorThesisRecord,
  ConferenceRecord,
  DashboardStats,
  FacultyTopicRecord,
  MasterThesisRecord,
  PhdCandidateRecord,
  PublicationRecord,
} from "@src/types";

export function computeDashboardStats(params: {
  facultyTopics: FacultyTopicRecord[];
  publications: PublicationRecord[];
  masterTheses: MasterThesisRecord[];
  bachelorTheses: BachelorThesisRecord[];
  phdCandidates: PhdCandidateRecord[];
  conferences: ConferenceRecord[];
}): DashboardStats {
  return {
    totalTopics: 44 + params.facultyTopics.length,
    totalPublications: 126 + params.publications.length,
    internationalPublications: 86,
    totalAdvising:
      88 +
      params.masterTheses.length +
      params.bachelorTheses.length +
      params.phdCandidates.length,
    totalConferences: 10 + params.conferences.length,
    internationalConferences: 4,
  };
}
