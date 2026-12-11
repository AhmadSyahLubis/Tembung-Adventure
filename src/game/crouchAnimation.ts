export const CROUCH_CELL_SIZE = 384;
export const CROUCH_BASELINE = 366;
export const CROUCH_ART_HEIGHT = 326;
export const CROUCH_TRANSITION = 0.2;

export function crouchFrame(progress: number) {
  return Math.min(5, Math.floor(progress * 6));
}
