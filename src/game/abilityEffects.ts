import type { FighterId } from "./combat";
import { abilityIds, type AbilityId } from "./abilities";
import { bosses, type BossElement } from "./data";

export const EFFECT_CELL_SIZE = 384;
export const EFFECT_BASELINE = 344;

type Cue = {
  source: "hero" | "enemy";
  move: AbilityId;
  x: number;
  radius?: number;
  facing?: 1 | -1;
};

type Placement = { height: number; grounded?: boolean; forward?: boolean; minWidth?: number };

const heroPlacement: Record<FighterId, Record<AbilityId, Placement>> = {
  raka: {
    special1: { height: 118, forward: true, minWidth: 118 },
    special2: { height: 106, forward: true, grounded: true, minWidth: 164 },
    special3: { height: 200, grounded: true, minWidth: 172 },
    ultimate: { height: 205, grounded: true },
  },
  sari: {
    special1: { height: 104, forward: true },
    special2: { height: 138, forward: true, minWidth: 175 },
    special3: { height: 253, grounded: true, minWidth: 104 },
    ultimate: { height: 211, grounded: true },
  },
  bima: {
    special1: { height: 120, forward: true, grounded: true },
    special2: { height: 183, minWidth: 156 },
    special3: { height: 134, forward: true, grounded: true, minWidth: 166 },
    ultimate: { height: 235, grounded: true },
  },
  nala: {
    special1: { height: 165, forward: true, grounded: true },
    special2: { height: 190, minWidth: 150 },
    special3: { height: 143, grounded: true },
    ultimate: { height: 214, grounded: true },
  },
  fatih: {
    special1: { height: 114, forward: true },
    special2: { height: 145, grounded: true, minWidth: 225 },
    special3: { height: 177, grounded: true, minWidth: 285 },
    ultimate: { height: 266, grounded: true },
  },
};

const bossPlacement: Record<BossElement, readonly Placement[]> = {
  wind: [{ height: 128 }, { height: 151 }, { height: 105 }, { height: 245, grounded: true }],
  water: [{ height: 150, grounded: true }, { height: 190, grounded: true }, { height: 143, grounded: true }, { height: 240, grounded: true }],
  lightning: [{ height: 99 }, { height: 180 }, { height: 253, grounded: true }, { height: 270, grounded: true }],
  earth: [{ height: 152, grounded: true }, { height: 133, grounded: true }, { height: 155, grounded: true }, { height: 233, grounded: true }],
  echo: [{ height: 140 }, { height: 146 }, { height: 170 }, { height: 240, grounded: true }],
};

export function abilityEffect(fighter: FighterId, stage: number, cue: Cue) {
  const boss = cue.source === "enemy";
  const column = abilityIds.indexOf(cue.move);
  const placement = boss ? bossPlacement[bosses[stage].elementType][column] : heroPlacement[fighter][cue.move];
  const range = cue.radius ?? 90;
  const diameter = (boss || cue.move === "ultimate") ? range * 2 : range;
  const width = Math.min(460, Math.max(placement.minWidth ?? 96, diameter));
  const facing = cue.facing ?? 1;
  return {
    x: cue.x + (placement.forward ? width / 2 * facing : 0),
    y: placement.grounded ? 458 : placement.forward ? 398 : 445,
    width,
    height: placement.height,
    flipX: facing === -1,
    releaseFrame: column,
    fadeFrame: column + abilityIds.length,
    duration: cue.move === "ultimate" ? 640 : 360,
  };
}
