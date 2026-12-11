export const HERO_FALL_CELL_WIDTH = 448;
export const HERO_FALL_CELL_HEIGHT = 336;
export const HERO_FALL_BASELINE = 320;
export const HERO_FALL_ART_HEIGHT = 288;
export const HERO_DEFEAT_TIME = 0.9;

const frameStarts = [0, 0.06, 0.12, 0.185, 0.25, 0.325, 0.403, 0.5];

export function heroFallPose(time: number, x: number, facing: 1 | -1) {
  const frame = frameStarts.findLastIndex((start) => time >= start);
  const progress = Math.max(0, Math.min(1, time / frameStarts[6]));
  const restX = Math.max(118, Math.min(842, x - facing * 28));
  const slide = progress * (2 - progress);
  return { frame: Math.max(0, frame), x: x + (restX - x) * slide, shadowWidth: 1 + 0.48 * slide };
}
