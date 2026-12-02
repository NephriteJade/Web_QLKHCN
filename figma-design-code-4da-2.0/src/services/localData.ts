/**
 * Seed data used while the app runs in demo/offline mode.
 *
 * The UI only imports this module through `@src/services`; it never imports
 * `@src/mocks` directly. When the Backend is available, set
 * `VITE_API_BASE_URL` and the hooks in this folder will replace these seeds
 * with API responses without touching any screen component.
 */
export {
  INITIAL_ACCOUNTS,
  INITIAL_BACHELOR_THESES,
  INITIAL_CERTIFICATES,
  INITIAL_CONFERENCES,
  INITIAL_COURSES,
  INITIAL_FACULTY_PROFILES,
  INITIAL_FACULTY_TOPICS,
  INITIAL_MASTER_THESES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PHD_CANDIDATES,
  INITIAL_PUBLICATIONS,
  INITIAL_STUDENT_RESEARCH,
  OVERVIEW_TASKS,
} from "@src/mocks/dashboardData";
