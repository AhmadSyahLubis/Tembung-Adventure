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
type Shape = "line" | "burst" | "target";

export type BossSkill = {
  name: string;
  shape: Shape;
  /** Distance in front for a line, radius for a burst or marked target. */
  reach: number;
  damage: number;
  effect: BossEffect;
  power: number;
  windup: number;
};

type BossSkillSet = Record<AbilityId, BossSkill>;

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
  {
    special1: { name: "Cap Batu", shape: "line", reach: 155, damage: 11, effect: "chip", power: 3, windup: 0.36 },
    special2: { name: "Dorong Palet", shape: "line", reach: 206, damage: 13, effect: "push", power: 68, windup: 0.41 },
    special3: { name: "Injak Lantai", shape: "burst", reach: 145, damage: 13, effect: "slow", power: 1.35, windup: 0.48 },
    ultimate: { name: "Segel Tanah", shape: "burst", reach: 185, damage: 26, effect: "chip", power: 8, windup: 0.88 },
  },
  {
    special1: { name: "Hembus Sekam", shape: "line", reach: 190, damage: 10, effect: "push", power: 60, windup: 0.34 },
    special2: { name: "Sabet Cerobong", shape: "burst", reach: 125, damage: 11, effect: "stagger", power: 0.35, windup: 0.28 },
    special3: { name: "Badai Gilingan", shape: "line", reach: 272, damage: 11, effect: "push", power: 98, windup: 0.45 },
    ultimate: { name: "Puting Sekam", shape: "burst", reach: 165, damage: 24, effect: "push", power: 124, windup: 0.82 },
  },
  {
    special1: { name: "Sengat Dinamo", shape: "line", reach: 195, damage: 12, effect: "drain", power: 24, windup: 0.29 },
    special2: { name: "Percik Aki", shape: "burst", reach: 122, damage: 13, effect: "stagger", power: 0.44, windup: 0.35 },
    special3: { name: "Sambar Garasi", shape: "target", reach: 62, damage: 16, effect: "drain", power: 13, windup: 0.5 },
    ultimate: { name: "Lonjakan Arus", shape: "target", reach: 108, damage: 26, effect: "drain", power: 44, windup: 0.78 },
  },
  {
    special1: { name: "Pusaran Tambat", shape: "burst", reach: 156, damage: 12, effect: "slow", power: 1.85, windup: 0.38 },
    special2: { name: "Ombak Tongkang", shape: "line", reach: 247, damage: 13, effect: "push", power: 62, windup: 0.35 },
    special3: { name: "Tarik Tambatan", shape: "target", reach: 76, damage: 12, effect: "pull", power: 92, windup: 0.49 },
    ultimate: { name: "Gelombang Deli", shape: "line", reach: 286, damage: 26, effect: "slow", power: 2.85, windup: 0.85 },
  },
  {
    special1: { name: "Dentum Rantai", shape: "line", reach: 198, damage: 13, effect: "echo", power: 1.15, windup: 0.32 },
    special2: { name: "Guncang Gudang", shape: "burst", reach: 128, damage: 15, effect: "stagger", power: 0.52, windup: 0.28 },
    special3: { name: "Sentak Rantai", shape: "target", reach: 74, damage: 14, effect: "pull", power: 100, windup: 0.46 },
    ultimate: { name: "Gema Rantai", shape: "target", reach: 128, damage: 28, effect: "echo", power: 1.55, windup: 0.9 },
  },
];
