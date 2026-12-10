import type { BrawlEnemy } from "./brawl";

export function enemyPose(enemy: BrawlEnemy): { atlas: boolean; frame: number } {
  const stride = Math.floor(enemy.walkDistance / 26) % 2;
  if (enemy.kind !== "boss") {
    if (enemy.kind === "bocil" && enemy.fleeing) return { atlas: true, frame: 4 };
    if (enemy.action === "walk") return { atlas: true, frame: 1 + stride };
    if (enemy.action === "attack") {
      if (enemy.kind === "bocil" || enemy.attackKind === "punch") return { atlas: true, frame: 3 };
      return { atlas: true, frame: enemy.attackKind === "kick" ? 4 : 5 };
    }
    return { atlas: true, frame: 0 };
  }
  if (enemy.action === "walk") return { atlas: true, frame: stride };
  if (enemy.action === "attack") {
    if (enemy.attackKind === "punch") return { atlas: true, frame: 2 };
    if (enemy.attackKind === "kick") return { atlas: true, frame: 3 };
  }
  return { atlas: false, frame: 0 };
}
