import type { PermissionModuleKey, Role } from "@/types";

export type NavItemKey = PermissionModuleKey | "change-password";

export interface SidebarNavDefinition {
  id: NavItemKey;
  roles: Role[];
}

export const SIDEBAR_NAV_DEFINITIONS: SidebarNavDefinition[] = [
  { id: "overview", roles: ["admin", "student", "teacher"] },
  { id: "courses", roles: ["admin", "student", "teacher"] },
  { id: "publications", roles: ["admin", "teacher", "student"] },
  { id: "master-guide", roles: ["admin", "student", "teacher"] },
  { id: "bachelor-guide", roles: ["admin", "student", "teacher"] },
  { id: "student-research", roles: ["admin", "student", "teacher"] },
  { id: "lecturer-topics", roles: ["admin", "student", "teacher"] },
  { id: "phd", roles: ["admin", "teacher"] },
  { id: "lecturer-info", roles: ["admin", "teacher"] },
  { id: "accounts", roles: ["admin"] },
  { id: "conference", roles: ["admin", "student", "teacher"] },
];

export const VJU_IMG_ASSETS = "/images";

export const PORTAL_SCENE_ASSETS = {
  ground: `${VJU_IMG_ASSETS}/scene-ground.png`,
  pond: `${VJU_IMG_ASSETS}/scene-pond.png`,
  fish: `${VJU_IMG_ASSETS}/scene-fish.png`,
  branch: `${VJU_IMG_ASSETS}/scene-branch.png`,
  bloom: `${VJU_IMG_ASSETS}/scene-bloom.png`,
  stem: `${VJU_IMG_ASSETS}/scene-stem.png`,
  hills: `${VJU_IMG_ASSETS}/scene-hills.png`,
  reeds: `${VJU_IMG_ASSETS}/scene-reeds.png`,
  logo: `${VJU_IMG_ASSETS}/vju-logo.png`,
};
