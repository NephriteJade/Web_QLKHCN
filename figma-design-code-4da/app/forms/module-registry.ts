import type { AcademicModuleKey } from "@/api/modules.api";
import type { AcademicModuleDescriptor } from "./module-schema.types";
import { COURSES_CONFIG, OVERVIEW_CONFIG } from "./overview-courses.config";
import {
  BACHELOR_GUIDE_CONFIG,
  MASTER_GUIDE_CONFIG,
  PUBLICATIONS_CONFIG,
} from "./publications-theses.config";
import {
  LECTURER_TOPICS_CONFIG,
  PHD_CONFIG,
  STUDENT_RESEARCH_CONFIG,
} from "./research-faculty.config";
import {
  CERTIFICATE_CONFIG,
  CONFERENCE_CONFIG,
  LECTURER_INFO_CONFIG,
} from "./faculty-cert-conf.config";

export const ACADEMIC_MODULE_REGISTRY: Record<
  AcademicModuleKey,
  AcademicModuleDescriptor<any>
> = {
  overview: OVERVIEW_CONFIG,
  courses: COURSES_CONFIG,
  publications: PUBLICATIONS_CONFIG,
  "master-guide": MASTER_GUIDE_CONFIG,
  "bachelor-guide": BACHELOR_GUIDE_CONFIG,
  "student-research": STUDENT_RESEARCH_CONFIG,
  "lecturer-topics": LECTURER_TOPICS_CONFIG,
  phd: PHD_CONFIG,
  "lecturer-info": LECTURER_INFO_CONFIG,
  certificate: CERTIFICATE_CONFIG,
  conference: CONFERENCE_CONFIG,
};
