import type { FighterId, Move } from "./combat";

export type Pose = "idle" | "walk" | "walk2" | "jump" | "punch" | "kick" | "ko";

export function poseForMove(move: Move, fighter?: FighterId): Pose {
  if (move === "punch" || move === "special1" || move === "ultimate") return "punch";
  if (move === "kick" || (move === "special2" && fighter === "raka")) return "kick";
  return "idle";
}

export function poseForMotion(move: Move, y: number, travelDistance: number, fighter?: FighterId): Pose {
  if (move === "ko") return "ko";
  if (move === "punch" || move === "kick" || move === "special1" || move === "special2" || move === "ultimate") return poseForMove(move, fighter);
  if (y > 0) return "jump";
  if (move === "walk") return Math.floor(travelDistance / 35) % 2 ? "walk2" : "walk";
  return "idle";
}
