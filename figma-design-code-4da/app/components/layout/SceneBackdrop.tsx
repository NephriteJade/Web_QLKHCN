import { PORTAL_SCENE_ASSETS } from "@/config/navigation";

export function SceneBackdrop() {
  return (
    <div className="home-scene-backdrop" aria-hidden="true">
      <div className="home-scene-canvas">
        <div className="home-scene-inner">
          <img className="scene-img scene-ground" src={PORTAL_SCENE_ASSETS.ground} alt="" />
          <img className="scene-img scene-pond" src={PORTAL_SCENE_ASSETS.pond} alt="" />
          <img className="scene-img scene-fish" src={PORTAL_SCENE_ASSETS.fish} alt="" />
          <img className="scene-img scene-reeds" src={PORTAL_SCENE_ASSETS.reeds} alt="" />
          <img className="scene-img scene-branch" src={PORTAL_SCENE_ASSETS.branch} alt="" />
          <img className="scene-img scene-hills" src={PORTAL_SCENE_ASSETS.hills} alt="" />
          <img className="scene-img scene-bloom" src={PORTAL_SCENE_ASSETS.bloom} alt="" />
          <img className="scene-img scene-stem" src={PORTAL_SCENE_ASSETS.stem} alt="" />
        </div>
      </div>
    </div>
  );
}
