import { describe, expect, it } from "vitest";
import { createFight, stepFight, type Controls } from "./combat";

const idle: Controls = { move: 0 };

describe("combat", () => {
  it("applies punch damage once when fighters are close", () => {
    const fight = createFight("raka", "nala", 0);
    fight.fighters[0].x = 450;
    fight.fighters[1].x = 510;
    stepFight(fight, 1 / 60, [{ ...idle, punch: true }, idle]);
    expect(fight.fighters[1].hp).toBe(89);
    stepFight(fight, 1 / 60, [idle, idle]);
    expect(fight.fighters[1].hp).toBe(89);
  });

  it("guard reduces damage and prevents chip KO", () => {
    const fight = createFight("raka", "nala", 0);
    fight.fighters[0].x = 450;
    fight.fighters[1].x = 510;
    fight.fighters[1].hp = 2;
    stepFight(fight, 1 / 60, [{ ...idle, kick: true }, { ...idle, guard: true }]);
    expect(fight.fighters[1].hp).toBe(1);
  });

  it("blocks a special during cooldown and spends meter on ultimate", () => {
    const fight = createFight("sari", "bima", 0);
    fight.fighters[0].x = 450;
    fight.fighters[1].x = 520;
    stepFight(fight, 1 / 60, [{ ...idle, special1: true }, idle]);
    const hpAfter = fight.fighters[1].hp;
    stepFight(fight, 1, [{ ...idle, special1: true }, idle]);
    expect(fight.fighters[1].hp).toBe(hpAfter);
    fight.fighters[0].meter = 100;
    stepFight(fight, 1, [{ ...idle, ultimate: true }, idle]);
    expect(fight.fighters[0].meter).toBe(0);
    expect(fight.fighters[1].hp).toBeLessThan(hpAfter);
  });

  it("awards a round and finishes a best-of-three match", () => {
    const fight = createFight("bima", "raka", 0);
    fight.fighters[0].x = 450;
    fight.fighters[1].x = 510;
    fight.fighters[1].hp = 1;
    stepFight(fight, 1 / 60, [{ ...idle, punch: true }, idle]);
    expect(fight.score[0]).toBe(1);
    expect(fight.round).toBe(2);
    fight.fighters[0].x = 450;
    fight.fighters[1].x = 510;
    fight.fighters[1].hp = 1;
    stepFight(fight, 1 / 60, [{ ...idle, punch: true }, idle]);
    expect(fight.winner).toBe(0);
  });

  it("resolves timeout by remaining HP", () => {
    const fight = createFight("nala", "sari", 0);
    fight.fighters[1].hp = 20;
    stepFight(fight, 91, [idle, idle]);
    expect(fight.score[0]).toBe(1);
  });

  it("ends sudden death on the first unguarded hit", () => {
    const fight = createFight("raka", "nala", 0);
    fight.fighters[0].hp = 80;
    fight.fighters[1].hp = 80;
    fight.timer = 0.01;
    stepFight(fight, 0.02, [idle, idle]);
    expect(fight.suddenDeath).toBe(true);
    fight.fighters[0].x = 450;
    fight.fighters[1].x = 510;
    stepFight(fight, 1 / 60, [{ ...idle, punch: true }, idle]);
    expect(fight.score[0]).toBe(1);
    expect(fight.round).toBe(2);
  });
});
