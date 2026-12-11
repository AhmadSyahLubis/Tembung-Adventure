import type { FighterId } from "./combat";

export type MeleeMove = "punch" | "kick";
export type KickStyle = "front" | "high" | "spin";

export const MELEE_CELL_SIZE = 384;
export const MELEE_BASELINE = 370;
export const MELEE_ART_HEIGHT = 320;

const IMPACT_FRAME = 6;
const TICKS_PER_SECOND = 60;
const TICK_TOLERANCE = 0.000001;

function timeline(totalTicks: number, frameTicks: readonly number[]) {
  return {
    frameTicks,
    duration: totalTicks / TICKS_PER_SECOND,
    impactRemaining: (totalTicks - frameTicks[IMPACT_FRAME]) / TICKS_PER_SECOND,
  };
}

type Timeline = ReturnType<typeof timeline>;

const heroPunch = timeline(18, [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16]);
const bossPunch = timeline(25, [0, 1, 3, 4, 6, 7, 9, 11, 14, 17, 20, 23]);
const heroKicks: Record<KickStyle, Timeline> = {
  front: timeline(24, [0, 1, 2, 3, 5, 6, 8, 10, 12, 15, 18, 21]),
  high: timeline(25, [0, 1, 2, 4, 6, 8, 9, 11, 13, 16, 19, 22]),
  spin: timeline(27, [0, 2, 4, 6, 7, 9, 11, 13, 15, 18, 21, 24]),
};
const bossKicks: Record<KickStyle, Timeline> = {
  front: timeline(27, [0, 2, 4, 6, 7, 9, 11, 13, 16, 19, 22, 25]),
  high: timeline(29, [0, 2, 4, 6, 8, 10, 12, 14, 17, 20, 23, 26]),
  spin: timeline(31, [0, 2, 4, 7, 9, 11, 13, 15, 18, 21, 24, 28]),
};

const heroStyles: Record<FighterId, KickStyle> = { raka: "high", nala: "front", bima: "front", sari: "front", fatih: "spin" };
const bossStyles: readonly KickStyle[] = ["spin", "front", "high", "front", "front"];

export const heroKickStyle = (id: FighterId) => heroStyles[id];
export const bossKickStyle = (stage: number) => bossStyles[stage];
export const heroMelee = (id: FighterId, move: MeleeMove) => move === "punch" ? heroPunch : heroKicks[heroKickStyle(id)];
export const bossMelee = (stage: number, move: MeleeMove) => move === "punch" ? bossPunch : bossKicks[bossKickStyle(stage)];

export function isMeleeMove(move: string): move is MeleeMove {
  return move === "punch" || move === "kick";
}

export function meleeFrame(motion: Timeline, remaining: number) {
  const elapsedTicks = (motion.duration - remaining) * TICKS_PER_SECOND + TICK_TOLERANCE;
  const next = motion.frameTicks.findIndex((tick) => tick > elapsedTicks);
  return next === -1 ? motion.frameTicks.length - 1 : Math.max(0, next - 1);
}

export function crossedImpact(motion: Timeline, before: number, after: number) {
  const impact = motion.impactRemaining + TICK_TOLERANCE / TICKS_PER_SECOND;
  return before > impact && after <= impact;
}
