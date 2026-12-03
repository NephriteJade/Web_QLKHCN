import type { Role } from "@/types";
import { VJU_IMG_ASSETS } from "@/config/navigation";

export type LoginStep = "roles" | Role | "forgot" | "otp" | "reset";

export const LOGIN_SCENE = {
  ground: `${VJU_IMG_ASSETS}/a3e936430f2fda9660e24c569d6728b654836e3c?width=2400`,
  pond: `${VJU_IMG_ASSETS}/7833e0ce8cb72faf826eb58beb19babde88c8f08?width=1200`,
  fish: `${VJU_IMG_ASSETS}/824b4985c2276e7aff6e7a85149112508c900a19?width=400`,
  branch: `${VJU_IMG_ASSETS}/a9e77573916d73001191c1b982b7f2e1a5604296?width=1200`,
  bloom: `${VJU_IMG_ASSETS}/bac7f2c1fdf178f4f71417037d0a200566a1b686?width=400`,
  stem: `${VJU_IMG_ASSETS}/8751bf80f28b2478d925a2629bd4ed18ac0ee4a8?width=240`,
  hillsRoles: `${VJU_IMG_ASSETS}/208cdf7f059d831e198078ddea45cbb7afe45876?width=1800`,
  reeds: `${VJU_IMG_ASSETS}/5477b0284bb0ea2a4972353213844bc56fcba7e9?width=800`,
  reedsTeacher: `${VJU_IMG_ASSETS}/170afb604042cec34ee55a8d2525d5d66f6772ea?width=800`,
  reedsRecovery: `${VJU_IMG_ASSETS}/32194eb32c03383c1e5ea68662491d074cc1e61d?width=800`,
};

export const LOGIN_LOGO = `${VJU_IMG_ASSETS}/c77277e559dc06d5c7bceac4eedfd00fd03dcf64?width=60`;

export const QUICK_FILL_HINTS: Record<Role, { username: string; password: string }> = {
  admin: { username: "admin", password: "password123" },
  student: { username: "student", password: "password123" },
  teacher: { username: "teacher", password: "password123" },
};
