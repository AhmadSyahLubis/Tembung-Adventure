import framing from "../../public/game/fighters/framing.json";
import type { FighterId } from "./combat";
import { CROUCH_BASELINE, crouchFrame } from "./crouchAnimation";
import { fighterAssetId } from "./FighterView";
import { GUARD_BASELINE } from "./guardAnimation";
import { MELEE_BASELINE } from "./meleeMotion";
import { WALK_BASELINE } from "./walkCycle";

const sheetBaselines = {
  walk: WALK_BASELINE,
  skill: WALK_BASELINE,
  guard: GUARD_BASELINE,
  melee: MELEE_BASELINE,
  crouch: CROUCH_BASELINE,
};

type HeroAnimation = keyof typeof sheetBaselines | "idle" | "jump";

export function heroSpriteGeometry(id: FighterId, animation: HeroAnimation, textureHeight: number) {
  const sizes = framing.fighters[fighterAssetId(id)];
  // Scale against the standing anatomy even when a pose bends the knees.
  const referenceHeight = animation === "idle" ? textureHeight : sizes[animation];
  const footY = animation === "idle" ? sizes.idleBaseline
    : animation === "jump" ? sizes.jumpBaseline
    : sheetBaselines[animation];
  return { referenceHeight, originY: footY / textureHeight };
}

export function jumpTransitionFrame(height: number) {
  if (height <= 0 || height >= framing.jumpTransitionHeight) return undefined;
  return crouchFrame(height / framing.jumpTransitionHeight);
}
