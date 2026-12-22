import type { BossSkill, BossSkillSet } from "./abilities";

export const MINI_BOSS_WAVE = 4;
export const MAIN_BOSS_WAVE = 5;

type MiniBoss = {
  name: string;
  element: string;
  hp: number;
  speed: number;
  height: number;
  skill: BossSkill;
};

export const miniBosses: readonly MiniBoss[] = [
  { name: "Jali Palang", element: "Angin", hp: 76, speed: 123, height: 163, skill: { name: "Sapu Palang", shape: "ground", reach: 204, damage: 7, effect: "push", power: 64, windup: 0.48 } },
  { name: "Murni Katup", element: "Air", hp: 81, speed: 103, height: 168, skill: { name: "Sembur Katup", shape: "pair", reach: 44, damage: 8, effect: "slow", power: 1.35, windup: 0.64 } },
  { name: "Rizal Sekring", element: "Petir", hp: 77, speed: 134, height: 165, skill: { name: "Jepit Sekring", shape: "pair", reach: 48, damage: 10, effect: "drain", power: 21, windup: 0.57 } },
  { name: "Udin Timbang", element: "Tanah", hp: 98, speed: 82, height: 172, skill: { name: "Banting Bandul", shape: "ring", reach: 131, damage: 10, effect: "chip", power: 3, windup: 0.63 } },
  { name: "Bram Frekuensi", element: "Gema", hp: 85, speed: 105, height: 174, skill: { name: "Sela Frekuensi", shape: "ground", reach: 258, damage: 8, effect: "echo", power: 1.1, windup: 0.4 } },
  { name: "Siska Meterai", element: "Tanah", hp: 92, speed: 111, height: 162, skill: { name: "Stempel Silang", shape: "burst", reach: 111, damage: 11, effect: "chip", power: 4, windup: 0.58 } },
  { name: "Rojali Ayak", element: "Angin", hp: 84, speed: 143, height: 166, skill: { name: "Ayak Balik", shape: "burst", reach: 132, damage: 9, effect: "slow", power: 1.5, windup: 0.51 } },
  { name: "Maya Kompresor", element: "Petir", hp: 105, speed: 89, height: 174, skill: { name: "Tekan Piston", shape: "target", reach: 64, damage: 13, effect: "stagger", power: 0.4, windup: 0.66 } },
  { name: "Sabar Tali", element: "Air", hp: 99, speed: 102, height: 169, skill: { name: "Simpul Balik", shape: "target", reach: 74, damage: 10, effect: "pull", power: 109, windup: 0.54 } },
  { name: "Vera Palet", element: "Gema", hp: 95, speed: 126, height: 171, skill: { name: "Pantul Rak", shape: "burst", reach: 102, damage: 12, effect: "echo", power: 1.3, windup: 0.35 } },
];

export const seasonTwoBossSkills: readonly BossSkillSet[] = [
  {
    special1: { name: "Cap Kembar", shape: "pair", reach: 53, damage: 12, effect: "chip", power: 4, windup: 0.58 },
    special2: { name: "Garis Meterai", shape: "ground", reach: 227, damage: 13, effect: "slow", power: 1.6, windup: 0.47 },
    special3: { name: "Palang Beton", shape: "target", reach: 57, damage: 13, effect: "stagger", power: 0.48, windup: 0.65 },
    ultimate: { name: "Kunci Halaman", shape: "pair", reach: 76, damage: 26, effect: "chip", power: 8, windup: 0.88 },
  },
  {
    special1: { name: "Sabuk Sekam", shape: "ground", reach: 260, damage: 12, effect: "push", power: 69, windup: 0.43 },
    special2: { name: "Hisap Cerobong", shape: "target", reach: 74, damage: 11, effect: "pull", power: 100, windup: 0.56 },
    special3: { name: "Kipas Balik", shape: "ring", reach: 138, damage: 12, effect: "push", power: 90, windup: 0.53 },
    ultimate: { name: "Pusaran Gilingan", shape: "ring", reach: 225, damage: 24, effect: "pull", power: 140, windup: 0.84 },
  },
  {
    special1: { name: "Kutub Ganda", shape: "pair", reach: 44, damage: 13, effect: "drain", power: 24, windup: 0.48 },
    special2: { name: "Percik Kolong", shape: "ground", reach: 220, damage: 14, effect: "stagger", power: 0.49, windup: 0.54 },
    special3: { name: "Loncatan Dinamo", shape: "ring", reach: 156, damage: 16, effect: "drain", power: 32, windup: 0.62 },
    ultimate: { name: "Balik Polaritas", shape: "pair", reach: 81, damage: 28, effect: "drain", power: 48, windup: 0.83 },
  },
  {
    special1: { name: "Arus Surut", shape: "ring", reach: 150, damage: 13, effect: "pull", power: 89, windup: 0.52 },
    special2: { name: "Luncur Lambung", shape: "ground", reach: 288, damage: 14, effect: "push", power: 98, windup: 0.47 },
    special3: { name: "Pecah Tambatan", shape: "pair", reach: 62, damage: 15, effect: "slow", power: 2.2, windup: 0.62 },
    ultimate: { name: "Pasang Sungai", shape: "ring", reach: 211, damage: 27, effect: "slow", power: 2.8, windup: 0.9 },
  },
  {
    special1: { name: "Gema Antarrak", shape: "pair", reach: 60, damage: 14, effect: "echo", power: 1.5, windup: 0.46 },
    special2: { name: "Derap Lantai", shape: "ground", reach: 260, damage: 14, effect: "stagger", power: 0.53, windup: 0.4 },
    special3: { name: "Pantul Lorong", shape: "ring", reach: 173, damage: 14, effect: "pull", power: 113, windup: 0.61 },
    ultimate: { name: "Gudang Berdentum", shape: "pair", reach: 86, damage: 29, effect: "echo", power: 1.8, windup: 0.84 },
  },
];
