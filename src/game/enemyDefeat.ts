export const ENEMY_FALL_CELL_SIZE = 576;
export const ENEMY_FALL_BASELINE = 552;
export const ENEMY_FALL_ART_HEIGHT = 460;
export const ENEMY_LAND_TIME = { boss: 0.42, miniboss: 0.4, preman: 0.36 } as const;
type FallingEnemy = keyof typeof ENEMY_LAND_TIME;

export function bossDefeatArt(crew: string) {
  const folder = `/game/enemies/defeat/${crew}`;
  return { atlas: `${folder}/fall.png`, portrait: `${folder}/grounded.png` };
}

export function enemyFallPose(kind: FallingEnemy, time: number, x: number, facing: 1 | -1) {
  const duration = ENEMY_LAND_TIME[kind];
  const progress = Math.min(1, time / duration);
  const frame = progress < 0.26 ? 0 : progress < 0.57 ? 1 : progress < 1 ? 2 : 3;
  const margin = kind === "boss" ? 114 : kind === "miniboss" ? 104 : 96;
  const slide = kind === "boss" ? 32 : kind === "miniboss" ? 28 : 24;
  // Leave enough room for the horizontal final pose even after a KO at the edge.
  const restingX = Math.max(margin, Math.min(960 - margin, x - facing * slide));
  return { frame, x: x + (restingX - x) * progress, shadowWidth: 1 + progress * 0.6 };
}
