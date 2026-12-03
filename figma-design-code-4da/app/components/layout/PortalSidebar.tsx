import type { ReactNode } from "react";
import {
  AccountNavIcon,
  BachelorGuideNavIcon,
  CertificateNavIcon,
  ConferenceNavIcon,
  CoursesNavIcon,
  HomeNavIcon,
  LecturerInfoNavIcon,
  LecturerTopicNavIcon,
  MasterGuideNavIcon,
  OverviewNavIcon,
  PhdCandidateNavIcon,
  PublicationsNavIcon,
  StudentResearchNavIcon,
} from "@/components/dashboard/dashboard-icons";
import { SIDEBAR_NAV_DEFINITIONS, type NavItemKey } from "@/config/navigation";
import type { TranslationDictionary } from "@/i18n/translations";
import type { Role } from "@/types";

export function getSidebarItems(role: Role, t: TranslationDictionary) {
  const metaMap: Record<string, { label: string; icon: ReactNode }> = {
    home: { label: t.nav.home, icon: <HomeNavIcon /> },
    overview: { label: t.nav.overview, icon: <OverviewNavIcon /> },
    courses: { label: t.nav.courses, icon: <CoursesNavIcon /> },
    publications: { label: t.nav.publications, icon: <PublicationsNavIcon /> },
    "master-guide": { label: t.nav.masterGuide, icon: <MasterGuideNavIcon /> },
    "bachelor-guide": { label: t.nav.bachelorGuide, icon: <BachelorGuideNavIcon /> },
    "student-research": { label: t.nav.studentResearch, icon: <StudentResearchNavIcon /> },
    "lecturer-topics": { label: t.nav.lecturerTopics, icon: <LecturerTopicNavIcon /> },
    phd: { label: t.nav.phd, icon: <PhdCandidateNavIcon /> },
    "lecturer-info": { label: t.nav.lecturerInfo, icon: <LecturerInfoNavIcon /> },
    certificate: { label: t.nav.certificate, icon: <CertificateNavIcon /> },
    accounts: { label: t.nav.accounts, icon: <AccountNavIcon /> },
    conference: { label: t.nav.conference, icon: <ConferenceNavIcon /> },
  };

  return SIDEBAR_NAV_DEFINITIONS.filter((item) => item.roles.includes(role)).map((item) => ({
    ...item,
    ...metaMap[item.id],
  }));
}

interface PortalSidebarProps {
  role: Role;
  currentView: NavItemKey;
  isCollapsed: boolean;
  t: TranslationDictionary;
  onSelectView: (view: NavItemKey) => void;
}

export function PortalSidebar({
  role,
  currentView,
  isCollapsed,
  t,
  onSelectView,
}: PortalSidebarProps) {
  const items = getSidebarItems(role, t);

  return (
    <aside
      className={`figma-sidebar ${
        isCollapsed ? "figma-sidebar--collapsed" : "figma-sidebar--expanded"
      }`}
      aria-label={t.sidebarAriaLabel}
    >
      <ul className="sidebar-nav-list">
        {items.map((item) => {
          const isActive = currentView === item.id;
          return (
            <li key={item.id} className="sidebar-nav-item">
              <button
                type="button"
                className={`sidebar-nav-btn ${isActive ? "sidebar-nav-btn--active" : ""}`}
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="sidebar-nav-icon">{item.icon}</span>
                <span className="sidebar-nav-text">{item.label}</span>
              </button>
              {isCollapsed && <span className="sidebar-tooltip">{item.label}</span>}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
