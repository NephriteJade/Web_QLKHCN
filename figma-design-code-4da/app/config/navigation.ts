import type { PermissionModuleKey, Role } from "@/types";

export type NavItemKey = "home" | PermissionModuleKey | "change-password";

export interface SidebarNavDefinition {
  id: NavItemKey;
  roles: Role[];
}

export const SIDEBAR_NAV_DEFINITIONS: SidebarNavDefinition[] = [
  { id: "home", roles: ["admin", "student", "teacher"] },
  { id: "overview", roles: ["admin", "student", "teacher"] },
  { id: "courses", roles: ["admin", "student", "teacher"] },
  { id: "publications", roles: ["admin"] },
  { id: "master-guide", roles: ["admin", "teacher"] },
  { id: "bachelor-guide", roles: ["admin", "student", "teacher"] },
  { id: "student-research", roles: ["admin", "student", "teacher"] },
  { id: "lecturer-topics", roles: ["admin", "teacher"] },
  { id: "phd", roles: ["admin", "teacher"] },
  { id: "lecturer-info", roles: ["admin", "teacher"] },
  { id: "certificate", roles: ["admin", "teacher"] },
  { id: "accounts", roles: ["admin", "student", "teacher"] },
  { id: "conference", roles: ["admin", "student", "teacher"] },
];

const PORTAL_ASSET_BASE = "/images/portal";

export const PORTAL_SCENE_ASSETS = {
  ground: `${PORTAL_ASSET_BASE}/ground.svg`,
  pond: `${PORTAL_ASSET_BASE}/pond.svg`,
  fish: `${PORTAL_ASSET_BASE}/fish.svg`,
  branch: `${PORTAL_ASSET_BASE}/branch.svg`,
  bloom: `${PORTAL_ASSET_BASE}/bloom.svg`,
  stem: `${PORTAL_ASSET_BASE}/stem.svg`,
  hills: `${PORTAL_ASSET_BASE}/hills.svg`,
  reeds: `${PORTAL_ASSET_BASE}/reeds.svg`,
  logo: `${PORTAL_ASSET_BASE}/logo.svg`,
};
