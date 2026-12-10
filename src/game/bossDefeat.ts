export const BOSS_FALL_CELL_SIZE = 576;
export const BOSS_FALL_BASELINE = 552;
export const BOSS_FALL_ART_HEIGHT = 460;
export const BOSS_LAND_TIME = 0.42;

export function bossDefeatArt(crew: string) {
  const folder = `/game/enemies/defeat/${crew}`;
  return { atlas: `${folder}/fall.png`, portrait: `${folder}/grounded.png` };
}

export function bossFallPose(time: number, x: number, facing: 1 | -1) {
  const frame = time < 0.11 ? 0 : time < 0.24 ? 1 : time < BOSS_LAND_TIME ? 2 : 3;
  const progress = Math.min(1, time / BOSS_LAND_TIME);
  // Leave enough room for the horizontal final pose even after a KO at the edge.
  const restingX = Math.max(114, Math.min(960 - 114, x - facing * 32));
  return { frame, x: x + (restingX - x) * progress, shadowWidth: 1 + progress * 0.6 };
}
