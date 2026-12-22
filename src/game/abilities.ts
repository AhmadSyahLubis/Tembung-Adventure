import { seasonOneStageCount } from "./data";
import { miniBosses, seasonTwoBossSkills } from "./encounters";

export const abilityIds = ["special1", "special2", "special3", "ultimate"] as const;
export const ABILITY_ART_HEIGHT = 362;
export type AbilityId = (typeof abilityIds)[number];
export type AbilityCast = { move: AbilityId; duration: number; windup: number; released: boolean };

export function isAbility(move: string | undefined): move is AbilityId {
  return move === "special1" || move === "special2" || move === "special3" || move === "ultimate";
}

export function abilityFrame(cast: AbilityCast, remaining: number) {
  const elapsed = cast.duration - remaining;
  const row = !cast.released ? 0 : elapsed < cast.windup + (cast.duration - cast.windup) * 0.53 ? 1 : 2;
  return row * 4 + abilityIds.indexOf(cast.move);
}

type BossEffect = "push" | "pull" | "slow" | "drain" | "chip" | "echo" | "stagger";
type Shape = "line" | "burst" | "target" | "ring" | "pair" | "ground";

export type BossSkill = {
  name: string;
  shape: Shape;
  /** Forward distance for a line or ground attack, outer radius otherwise. */
  reach: number;
  damage: number;
  effect: BossEffect;
  power: number;
  windup: number;
};

export type BossSkillSet = Record<AbilityId, BossSkill>;

export const bossSkills: readonly BossSkillSet[] = [
  {
    special1: { name: "Tiupan Peluit", shape: "line", reach: 172, damage: 7, effect: "push", power: 52, windup: 0.34 },
    special2: { name: "Sabet Angin", shape: "burst", reach: 115, damage: 9, effect: "stagger", power: 0.32, windup: 0.28 },
    special3: { name: "Hembus Simpang", shape: "line", reach: 262, damage: 8, effect: "push", power: 90, windup: 0.45 },
    ultimate: { name: "Badai Tugu", shape: "burst", reach: 156, damage: 19, effect: "push", power: 116, windup: 0.82 },
  },
  {
    special1: { name: "Pusaran Kanal", shape: "burst", reach: 145, damage: 8, effect: "slow", power: 1.7, windup: 0.38 },
    special2: { name: "Ombak Jembatan", shape: "line", reach: 233, damage: 10, effect: "push", power: 55, windup: 0.35 },
    special3: { name: "Tarikan Arus", shape: "target", reach: 68, damage: 8, effect: "pull", power: 84, windup: 0.49 },
    ultimate: { name: "Banjir Lau Dendang", shape: "line", reach: 274, damage: 20, effect: "slow", power: 2.7, windup: 0.85 },
  },
  {
    special1: { name: "Sengat Kabel", shape: "line", reach: 181, damage: 9, effect: "drain", power: 22, windup: 0.29 },
    special2: { name: "Korslet", shape: "burst", reach: 112, damage: 11, effect: "stagger", power: 0.42, windup: 0.35 },
    special3: { name: "Petir Tiang", shape: "target", reach: 54, damage: 15, effect: "drain", power: 11, windup: 0.5 },
    ultimate: { name: "Padam Total", shape: "target", reach: 99, damage: 24, effect: "drain", power: 42, windup: 0.78 },
  },
  {
    special1: { name: "Hantam Peti", shape: "line", reach: 145, damage: 10, effect: "chip", power: 3, windup: 0.36 },
    special2: { name: "Sikut Lapak", shape: "line", reach: 200, damage: 12, effect: "push", power: 62, windup: 0.41 },
    special3: { name: "Injak Papan", shape: "burst", reach: 135, damage: 12, effect: "slow", power: 1.25, windup: 0.48 },
    ultimate: { name: "Runtuh Pajak", shape: "burst", reach: 177, damage: 25, effect: "chip", power: 7, windup: 0.88 },
  },
  {
    special1: { name: "Gelombang Gema", shape: "line", reach: 185, damage: 10, effect: "echo", power: 1.05, windup: 0.32 },
    special2: { name: "Dentum Dekat", shape: "burst", reach: 119, damage: 13, effect: "stagger", power: 0.48, windup: 0.28 },
    special3: { name: "Umpan Balik", shape: "target", reach: 67, damage: 12, effect: "pull", power: 92, windup: 0.46 },
    ultimate: { name: "Gema Pecah", shape: "target", reach: 118, damage: 25, effect: "echo", power: 1.45, windup: 0.9 },
  },
  ...seasonTwoBossSkills,
];


export function encounterSkill(stage: number, kind: "boss" | "miniboss", move: AbilityId): BossSkill {
  return kind === "miniboss" ? miniBosses[stage].skill : bossSkills[stage][move];
}

export function usesEncounterHazards(stage: number, kind: "boss" | "miniboss") {
  return kind === "miniboss" || stage >= seasonOneStageCount;
}

export type HazardZone = Readonly<{ left: number; right: number }>;

export type BossHazard = Readonly<{
  shape: Shape;
  center: number;
  radius: number;
  zones: readonly HazardZone[];
}>;

export function bossHazard(skill: BossSkill, bossX: number, heroX: number, facing: 1 | -1): BossHazard {
  const { shape, reach } = skill;
  const forward = shape === "line" || shape === "ground";
  const radius = forward ? reach / 2 : reach;
  const center = shape === "target" || shape === "pair" ? heroX : bossX + (forward ? facing * radius : 0);
  const zone = (x: number): HazardZone => ({ left: x - radius, right: x + radius });
  if (shape === "ring") {
    const inner = reach * 0.48;
    return { shape, center, radius, zones: [
      { left: center - reach, right: center - inner },
      { left: center + inner, right: center + reach },
    ] };
  }
  if (shape === "pair") {
    const offset = reach * 1.65;
    return { shape, center, radius, zones: [zone(center - offset), zone(center + offset)] };
  }
  return { shape, center, radius, zones: [zone(center)] };
}

export function bossHazardHits(hazard: BossHazard, x: number, y: number) {
  return y < (hazard.shape === "ground" ? 24 : 52) && hazard.zones.some((zone) => x >= zone.left && x <= zone.right);
}
