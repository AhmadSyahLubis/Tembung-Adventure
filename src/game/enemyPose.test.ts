import { describe, expect, it } from "vitest";
import { createBrawl } from "./brawl";
import { enemyPose } from "./enemyPose";
import { enemyFallPose, ENEMY_LAND_TIME } from "./enemyDefeat";

describe("enemy animation pose", () => {
  it("uses opposite walking frames as travel distance passes each step", () => {
    const enemy = createBrawl("raka", 0).enemies.find((item) => item.kind === "preman")!;
    enemy.action = "walk";
    enemy.walkDistance = 0;
    expect(enemyPose(enemy)).toEqual({ atlas: true, frame: 1 });
    enemy.walkDistance = 27;
    expect(enemyPose(enemy)).toEqual({ atlas: true, frame: 2 });
  });

  it("keeps the themed outfit through idle, attacks and a child's escape", () => {
    const { enemies } = createBrawl("raka", 0);
    const preman = enemies.find((enemy) => enemy.kind === "preman")!;
    const bocil = enemies.find((enemy) => enemy.kind === "bocil")!;
    expect(enemyPose(preman)).toEqual({ atlas: true, frame: 0 });
    preman.action = "attack";
    preman.attackKind = "special";
    expect(enemyPose(preman)).toEqual({ atlas: true, frame: 5 });
    bocil.fleeing = true;
    expect(enemyPose(bocil)).toEqual({ atlas: true, frame: 5 });
    bocil.actionTime = 0.25;
    expect([0, 27, 54, 81].map((distance) => {
      bocil.walkDistance = distance;
      return enemyPose(bocil).frame;
    })).toEqual([1, 4, 2, 4]);
  });

  it("shows distinct punch, kick and special poses for bosses", () => {
    const boss = createBrawl("raka", 0).enemies[0];
    boss.kind = "boss";
    boss.action = "attack";
    boss.attackKind = "punch";
    expect(enemyPose(boss)).toEqual({ atlas: true, frame: 2 });
    boss.attackKind = "kick";
    expect(enemyPose(boss)).toEqual({ atlas: true, frame: 3 });
    boss.attackKind = "special";
    expect(enemyPose(boss)).toEqual({ atlas: false, frame: 0 });
  });

  it("plays four drawn defeat frames, then holds the grounded pose", () => {
    for (const kind of ["boss", "preman"] as const) {
      const samples = [0, 0.34, 0.72, 1, 3];
      expect(samples.map((time) => enemyFallPose(kind, time * ENEMY_LAND_TIME[kind], 460, -1).frame)).toEqual([0, 1, 2, 3, 3]);
    }
  });

  it("moves the fallen boss clear of the arena edge without moving the first frame", () => {
    expect(enemyFallPose("boss", 0, 920, -1).x).toBe(920);
    expect(enemyFallPose("boss", 0.55, 920, -1).x).toBeLessThan(870);
    expect(enemyFallPose("boss", 0.55, 40, 1).x).toBeGreaterThan(90);
  });
});
