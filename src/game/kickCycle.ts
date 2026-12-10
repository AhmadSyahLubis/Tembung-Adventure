export const KICK_DURATION = 0.4;
export const KICK_IMPACT_REMAINING = KICK_DURATION - 0.115;
export const KICK_FRAME_SIZE = 448;
export const KICK_BASELINE = 433;
export const KICK_ART_HEIGHT = 357;

const remainingByPose = [
  KICK_DURATION - 0.024,
  KICK_DURATION - 0.05,
  KICK_DURATION - 0.08,
  KICK_IMPACT_REMAINING,
  KICK_DURATION - 0.18,
  KICK_DURATION - 0.231,
  KICK_DURATION - 0.298,
];

export function kickFrame(remaining: number) {
  const pose = remainingByPose.findIndex((threshold) => remaining > threshold);
  return pose === -1 ? remainingByPose.length : pose;
}
