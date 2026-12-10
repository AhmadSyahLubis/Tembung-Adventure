import { describe, expect, it } from "vitest";
import { createBrawl } from "./brawl";
import { enemyPose } from "./enemyPose";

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
    expect(enemyPose(bocil)).toEqual({ atlas: true, frame: 4 });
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
});
