import { describe, expect, it } from "vitest";
import { createBrawl } from "./brawl";
import { enemyPose } from "./enemyPose";
import { enemyFallPose, ENEMY_LAND_TIME } from "./enemyDefeat";
import { getStoryScene } from "./story";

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

  it("alternates the boss walking frames as the boss moves", () => {
    const boss = createBrawl("raka", 0).enemies[0];
    boss.kind = "boss";
    boss.action = "walk";
    expect(enemyPose(boss)).toEqual({ atlas: true, frame: 0 });
    boss.walkDistance = 27;
    expect(enemyPose(boss)).toEqual({ atlas: true, frame: 1 });
    boss.action = "idle";
    expect(enemyPose(boss)).toEqual({ atlas: false, frame: 0 });
  });

  it("uses the adult courier's stride and dialogue identity in every Musim 2 stage", () => {
    const names = ["Kurir Segel", "Pelari Gilingan", "Kurir Dinamo", "Pengintai Tambat", "Kurir Gudang"];
    for (const [offset, name] of names.entries()) {
      const stage = offset + 5;
      const { enemies } = createBrawl("raka", stage);
      const runner = enemies.find((enemy) => enemy.kind === "bocil")!;
      const guard = enemies.find((enemy) => enemy.kind === "preman")!;
      guard.action = "hurt";
      expect(enemyPose(guard, true).frame).toBe(6);
      expect(runner.name).toBe(name);
      expect(getStoryScene(stage, "raka", "after-wave-2").lines[0].speaker).toBe(name);
      runner.fleeing = true;
      expect(enemyPose(runner, true).frame).toBe(5);
      runner.actionTime = 0.25;
      expect([0, 27, 54, 81].map((distance) => {
        runner.walkDistance = distance;
        return enemyPose(runner, true).frame;
      })).toEqual([4, 7, 6, 7]);
    }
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
