import { seasonOneStageCount } from "./data";

const difficultyOrder = ["easy", "normal", "hard", "veryHard"] as const;

export type Difficulty = (typeof difficultyOrder)[number];

export const difficulties = {
  easy: {
    name: "Pecundang", label: "Mudah", enemyHp: 0.72, enemyDamage: 0.7, healBetweenWaves: 24,
    bossDelay: 1.25, bossMoves: ["special1", "kick", "punch", "kick", "special2", "punch", "kick", "special3", "punch", "ultimate"],
  },
  normal: {
    name: "Jagoan", label: "Normal", enemyHp: 1, enemyDamage: 1, healBetweenWaves: 18,
    bossDelay: 1, bossMoves: ["punch", "kick", "special1", "punch", "special2", "kick", "special3", "ultimate"],
  },
  hard: {
    name: "Pentolan", label: "Sulit", enemyHp: 1.5, enemyDamage: 1.25, healBetweenWaves: 12,
    bossDelay: 0.79, bossMoves: ["punch", "ultimate", "special1", "kick", "special2", "special3"],
  },
  veryHard: {
    name: "Abang Abangan Koncet", label: "Sangat sulit", enemyHp: 1.85, enemyDamage: 1.5, healBetweenWaves: 8,
    bossDelay: 0.62, bossMoves: ["special3", "ultimate", "special1", "kick", "special2", "punch"],
  },
} as const;

export function availableDifficulties(clearedStages: number): readonly Difficulty[] {
  return clearedStages >= seasonOneStageCount ? difficultyOrder : difficultyOrder.slice(0, 3);
}
