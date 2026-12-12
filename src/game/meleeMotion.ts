import type { FighterId } from "./combat";
import { bosses, type BossElement } from "./data";

export type MeleeMove = "punch" | "kick";
export type KickStyle = "front" | "high" | "spin";
export type MeleeSide = "lead" | "rear";
export type MeleeSides = Readonly<Record<MeleeMove, MeleeSide>>;

export const MELEE_CELL_SIZE = 384;
export const MELEE_REAR_CELL_WIDTH = 448;
export const MELEE_BASELINE = 370;
export const MELEE_ART_HEIGHT = 320;

const TICKS_PER_SECOND = 60;
const TICK_TOLERANCE = 0.000001;

function timeline(totalTicks: number, frameTicks: readonly number[], impactFrame = 6) {
  return {
    frameTicks,
    impactFrame,
    duration: totalTicks / TICKS_PER_SECOND,
    impactRemaining: (totalTicks - frameTicks[impactFrame]) / TICKS_PER_SECOND,
  };
}

type Timeline = ReturnType<typeof timeline>;

const heroPunch = timeline(18, [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16]);
const bossPunch = timeline(25, [0, 1, 3, 4, 6, 7, 9, 11, 14, 17, 20, 23]);
const heroRear: Record<MeleeMove, Timeline> = {
  punch: timeline(19, [0, 1, 3, 5, 7, 10, 13, 16], 4),
  kick: timeline(25, [0, 2, 4, 6, 9, 12, 16, 21], 4),
};
const bossRear: Record<MeleeMove, Timeline> = {
  punch: timeline(25, [0, 2, 4, 7, 10, 13, 17, 21], 4),
  kick: timeline(29, [0, 2, 5, 8, 12, 15, 20, 25], 4),
};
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
const bossStyles: Record<BossElement, KickStyle> = { wind: "spin", water: "front", lightning: "high", earth: "front", echo: "front" };

export const initialMeleeSides: MeleeSides = { punch: "rear", kick: "rear" };

export function alternateMeleeSide(sides: MeleeSides, move: MeleeMove): MeleeSides {
  return { ...sides, [move]: sides[move] === "lead" ? "rear" : "lead" };
}

export const heroKickStyle = (id: FighterId, side: MeleeSide = "lead") => side === "rear" ? "front" : heroStyles[id];
export const bossKickStyle = (stage: number, side: MeleeSide = "lead") => side === "rear" ? "front" : bossStyles[bosses[stage].elementType];

export function heroMelee(id: FighterId, move: MeleeMove, side: MeleeSide = "lead") {
  if (side === "rear") return heroRear[move];
  return move === "punch" ? heroPunch : heroKicks[heroKickStyle(id)];
}

export function bossMelee(stage: number, move: MeleeMove, side: MeleeSide = "lead") {
  if (side === "rear") return bossRear[move];
  return move === "punch" ? bossPunch : bossKicks[bossKickStyle(stage)];
}

export function isMeleeMove(move: string): move is MeleeMove {
  return move === "punch" || move === "kick";
}

export function meleeFrame(motion: Timeline, remaining: number) {
  const elapsedTicks = (motion.duration - remaining) * TICKS_PER_SECOND + TICK_TOLERANCE;
  const next = motion.frameTicks.findIndex((tick) => tick > elapsedTicks);
  return next === -1 ? motion.frameTicks.length - 1 : Math.max(0, next - 1);
}

export function meleeAtlasFrame(move: MeleeMove, side: MeleeSide, motion: Timeline, remaining: number) {
  const offset = side === "rear" && move === "kick" ? heroRear.punch.frameTicks.length : 0;
  return offset + meleeFrame(motion, remaining);
}

export function isMeleeWindup(motion: Timeline, remaining: number) {
  return remaining > motion.impactRemaining + TICK_TOLERANCE / TICKS_PER_SECOND;
}

export function crossedImpact(motion: Timeline, before: number, after: number) {
  return isMeleeWindup(motion, before) && !isMeleeWindup(motion, after);
}

export function canLinkMelee(motion: Timeline, remaining: number) {
  return remaining <= Math.min(0.12, motion.impactRemaining * 0.55);
}
