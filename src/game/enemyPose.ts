import type { BrawlEnemy } from "./brawl";

export const BOCIL_STARTLE_TIME = 0.11;
const fleeFrames = [1, 4, 2, 4];
const adultFleeFrames = [4, 7, 6, 7];

export function enemyPose(enemy: BrawlEnemy, secondSeasonCrew = false): { atlas: boolean; frame: number } {
  const step = Math.floor(enemy.walkDistance / 26);
  const stride = step % 2;
  if (enemy.kind !== "boss" && enemy.kind !== "miniboss") {
    if (enemy.kind === "bocil" && enemy.fleeing) {
      const run = secondSeasonCrew ? adultFleeFrames : fleeFrames;
      return { atlas: true, frame: enemy.actionTime < BOCIL_STARTLE_TIME ? 5 : run[step % run.length] };
    }
    if (secondSeasonCrew && enemy.action === "hurt") return { atlas: true, frame: enemy.kind === "preman" ? 6 : 5 };
    if (enemy.action === "walk") return { atlas: true, frame: 1 + stride };
    if (enemy.action === "attack") {
      if (enemy.kind === "bocil" || enemy.attackKind === "punch") return { atlas: true, frame: 3 };
      return { atlas: true, frame: enemy.attackKind === "kick" ? 4 : 5 };
    }
    return { atlas: true, frame: 0 };
  }
  if (enemy.action === "walk") return { atlas: true, frame: stride };
  return { atlas: false, frame: 0 };
}
