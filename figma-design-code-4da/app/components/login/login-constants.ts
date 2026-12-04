import type { Role } from "@/types";

export type LoginStep = "roles" | Role | "forgot" | "otp" | "reset";

const PORTAL_ASSET_BASE = "/images/portal";

export const LOGIN_SCENE = {
  ground: `${PORTAL_ASSET_BASE}/ground.svg`,
  pond: `${PORTAL_ASSET_BASE}/pond.svg`,
  fish: `${PORTAL_ASSET_BASE}/fish.svg`,
  branch: `${PORTAL_ASSET_BASE}/branch.svg`,
  bloom: `${PORTAL_ASSET_BASE}/bloom.svg`,
  stem: `${PORTAL_ASSET_BASE}/stem.svg`,
  hillsRoles: `${PORTAL_ASSET_BASE}/hills.svg`,
  reeds: `${PORTAL_ASSET_BASE}/reeds.svg`,
  reedsTeacher: `${PORTAL_ASSET_BASE}/reeds-teacher.svg`,
  reedsRecovery: `${PORTAL_ASSET_BASE}/reeds-recovery.svg`,
};

export const LOGIN_LOGO = `${PORTAL_ASSET_BASE}/logo.svg`;

export const QUICK_FILL_HINTS: Record<Role, { username: string; password: string }> = {
  admin: { username: "admin", password: "password123" },
  student: { username: "student", password: "password123" },
  teacher: { username: "teacher", password: "password123" },
};
