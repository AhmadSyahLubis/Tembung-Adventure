import type { FighterId } from "./combat";
import type { Pose } from "./spritePose";
import type { WeaponKind } from "./brawl";

export function armedPoseAsset(id: FighterId, weapon: WeaponKind, move: "punch" | "kick" = "punch"): string {
  return `/game/fighters/poses/${id === "sari" ? "yoga" : id}-${weapon}-${move}.png`;
}

export function poseAsset(id: FighterId, pose: Pose): string {
  if (id === "sari") return `/game/fighters/poses/yoga-${pose}.png`;
  return pose === "kick" && id === "nala"
    ? "/game/fighters/poses/nala-kick-clean.png"
    : `/game/fighters/poses/${id}-${pose}.png`;
}
