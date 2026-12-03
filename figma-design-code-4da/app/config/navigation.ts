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

export const VJU_IMG_ASSETS = "https://api.builder.io/api/v1/image/assets/TEMP";

export const PORTAL_SCENE_ASSETS = {
  ground: `${VJU_IMG_ASSETS}/a3e936430f2fda9660e24c569d6728b654836e3c?width=2400`,
  pond: `${VJU_IMG_ASSETS}/7833e0ce8cb72faf826eb58beb19babde88c8f08?width=1200`,
  fish: `${VJU_IMG_ASSETS}/824b4985c2276e7aff6e7a85149112508c900a19?width=400`,
  branch: `${VJU_IMG_ASSETS}/a9e77573916d73001191c1b982b7f2e1a5604296?width=1200`,
  bloom: `${VJU_IMG_ASSETS}/bac7f2c1fdf178f4f71417037d0a200566a1b686?width=400`,
  stem: `${VJU_IMG_ASSETS}/8751bf80f28b2478d925a2629bd4ed18ac0ee4a8?width=240`,
  hills: `${VJU_IMG_ASSETS}/208cdf7f059d831e198078ddea45cbb7afe45876?width=1800`,
  reeds: `${VJU_IMG_ASSETS}/5477b0284bb0ea2a4972353213844bc56fcba7e9?width=800`,
  logo: `${VJU_IMG_ASSETS}/c77277e559dc06d5c7bceac4eedfd00fd03dcf64?width=120`,
};
