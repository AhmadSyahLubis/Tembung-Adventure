import type { MeleeMove } from "./meleeMotion";

type Sequence = readonly [MeleeMove, MeleeMove, MeleeMove];
type ComboDefinition = { name: string; keys: string; moves: Sequence; damage: number; reach: number; stagger: number; push: number; sweep: boolean };

export const meleeCombos = {
  push: { name: "Tendang Dorong", keys: "J J K", moves: ["punch", "punch", "kick"], damage: 5, reach: 12, stagger: 0.32, push: 38, sweep: false },
  stagger: { name: "Tinju Susulan", keys: "J K J", moves: ["punch", "kick", "punch"], damage: 6, reach: 13, stagger: 0.42, push: 0, sweep: false },
  sweep: { name: "Sapu Balik", keys: "K J K", moves: ["kick", "punch", "kick"], damage: 3, reach: 10, stagger: 0.28, push: 14, sweep: true },
} as const satisfies Record<string, ComboDefinition>;

export type MeleeCombo = keyof typeof meleeCombos;
export const comboOrder = ["push", "stagger", "sweep"] as const;

export function matchFinisher(previous: readonly MeleeMove[], move: MeleeMove) {
  return comboOrder.find((id) => {
    const [first, second, last] = meleeCombos[id].moves;
    return previous[0] === first && previous[1] === second && move === last;
  });
}

export function comboPrefixLength(recent: readonly MeleeMove[], pattern: Sequence) {
  for (let count = Math.min(recent.length, pattern.length); count > 0; count--) {
    if (recent.slice(-count).every((move, index) => move === pattern[index])) return count;
  }
  return 0;
}
