export const GUARD_CELL_SIZE = 448;
export const GUARD_BASELINE = 433;
export const GUARD_ART_HEIGHT = 357;
export const GUARD_TRANSITION = 0.15;
export const BOSS_GUARD_DURATION = 0.58;

export function guardFrame(progress: number) {
  return Math.max(0, Math.min(3, Math.floor(progress * 4)));
}

export function bossGuardFrame(remaining: number) {
  return guardFrame(Math.min(remaining, BOSS_GUARD_DURATION - remaining) / GUARD_TRANSITION);
}
