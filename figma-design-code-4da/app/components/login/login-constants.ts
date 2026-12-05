import { PORTAL_SCENE_ASSETS, VJU_IMG_ASSETS } from "@/config/navigation";
import type { Role } from "@/types";

export type LoginStep = "roles" | Role | "forgot" | "otp" | "reset";

export const LOGIN_SCENE = {
  ground: PORTAL_SCENE_ASSETS.ground,
  pond: PORTAL_SCENE_ASSETS.pond,
  fish: PORTAL_SCENE_ASSETS.fish,
  branch: PORTAL_SCENE_ASSETS.branch,
  bloom: PORTAL_SCENE_ASSETS.bloom,
  stem: PORTAL_SCENE_ASSETS.stem,
  hillsRoles: PORTAL_SCENE_ASSETS.hills,
  reeds: PORTAL_SCENE_ASSETS.reeds,
  reedsTeacher: `${VJU_IMG_ASSETS}/scene-reeds-teacher.png`,
  reedsRecovery: `${VJU_IMG_ASSETS}/scene-reeds-recovery.png`,
};

export const LOGIN_LOGO = PORTAL_SCENE_ASSETS.logo;
