import type { FighterId, Move } from "./combat";

export type Pose = "idle" | "walk" | "jump" | "punch" | "kick" | "ko";

export function poseForMove(move: Move, fighter?: FighterId): Pose {
  if (move === "punch" || move === "special1" || move === "special3" || move === "ultimate") return "punch";
  if (move === "kick" || (move === "special2" && fighter === "raka")) return "kick";
  return "idle";
}

export function poseForMotion(move: Move, y: number, fighter?: FighterId): Pose {
  if (move === "ko") return "ko";
  if (move === "punch" || move === "kick" || move === "special1" || move === "special2" || move === "special3" || move === "ultimate") return poseForMove(move, fighter);
  if (y > 0) return "jump";
  if (move === "walk") return "walk";
  return "idle";
}
