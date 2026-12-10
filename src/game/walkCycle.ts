export const WALK_STEP_DISTANCE = 82;
export const WALK_FRAME_SIZE = 448;
export const WALK_BASELINE = 433;

export function walkFrame(distance: number) {
  return Math.floor(distance / (WALK_STEP_DISTANCE / 4)) % 8;
}
