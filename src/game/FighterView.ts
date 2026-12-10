import type { FighterId } from "./combat";
import type { Pose } from "./spritePose";
export const fighterAssetId = (id: FighterId) => id === "sari" ? "yoga" : id;

export function poseAsset(id: FighterId, pose: Pose): string {
  return pose === "kick" && id === "nala"
    ? "/game/fighters/poses/nala-kick-clean.png"
    : `/game/fighters/poses/${fighterAssetId(id)}-${pose}.png`;
}
