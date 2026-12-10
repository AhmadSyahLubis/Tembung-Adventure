import type { BrawlEnemy } from "./brawl";

export function enemyPose(enemy: BrawlEnemy): { atlas: boolean; frame: number } {
  if (enemy.kind === "bocil" && enemy.fleeing) return { atlas: true, frame: 3 };
  if (enemy.action === "walk") return { atlas: true, frame: Math.floor(enemy.walkDistance / 26) % 2 };
  if (enemy.action === "attack") {
    if (enemy.kind === "bocil") return { atlas: true, frame: 2 };
    if (enemy.attackKind === "punch") return { atlas: true, frame: 2 };
    if (enemy.attackKind === "kick") return { atlas: true, frame: 3 };
    if (enemy.kind === "preman") return { atlas: true, frame: 2 };
  }
  return { atlas: false, frame: 0 };
}
