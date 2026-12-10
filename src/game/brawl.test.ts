import { describe, expect, it } from "vitest";
import { advanceBrawl, createBrawl, stepBrawl } from "./brawl";

describe("story brawl", () => {
  it("starts with a mixed wave and introduces the stage boss after three waves", () => {
    const state = createBrawl("raka", 0);
    expect(state.wave).toBe(1);
    expect(state.enemies.map((enemy) => enemy.kind)).toContain("bocil");
    for (let wave = 1; wave <= 3; wave++) {
      state.enemies.forEach((enemy) => { enemy.hp = 0; enemy.downTime = 0; });
      stepBrawl(state, 1.1, { move: 0 });
      expect(state.phase).toBe("dialogue");
      expect(state.wave).toBe(wave);
      advanceBrawl(state);
      expect(state.wave).toBe(wave + 1);
    }
    expect(state.wave).toBe(4);
    expect(state.enemies).toHaveLength(1);
    expect(state.enemies[0].kind).toBe("boss");
    expect(state.enemies[0].name).toBe("Bang Peluit");
  });

  it("freezes combat during a cleared-wave conversation until the player continues", () => {
    const state = createBrawl("raka", 0);
    state.enemies.forEach((enemy) => { enemy.hp = 0; enemy.downTime = 1; });
    stepBrawl(state, 1 / 60, { move: 0 });
    const position = state.hero.x;
    const elapsed = state.elapsed;
    stepBrawl(state, 5, { move: 1, punch: true });
    expect(state.phase).toBe("dialogue");
    expect(state.hero.x).toBe(position);
    expect(state.elapsed).toBe(elapsed);
    advanceBrawl(state);
    expect(state.phase).toBe("playing");
    expect(state.wave).toBe(2);
    expect(state.hero.hp).toBe(state.hero.maxHp);
  });

  it("finishes only after the boss falls and holds the knockdown", () => {
    const state = createBrawl("nala", 2);
    state.wave = 4;
    state.enemies = [{ ...state.enemies[0], kind: "boss", name: "Guntur Kabel", hp: 1, maxHp: 1, x: 340, downTime: 0, fleeing: false }];
    state.hero.x = 270;
    stepBrawl(state, 1 / 60, { move: 0, punch: true });
    expect(state.enemies[0].hp).toBe(0);
    expect(state.enemies[0].downTime).toBeGreaterThan(0);
    expect(state.phase).toBe("playing");
    stepBrawl(state, 1, { move: 0 });
    expect(state.phase).toBe("victory");
  });

  it("a bocil runs away from one hit without a knockdown", () => {
    const state = createBrawl("bima", 1);
    const child = state.enemies.find((enemy) => enemy.kind === "bocil")!;
    state.enemies = [child];
    child.x = state.hero.x + 58;
    stepBrawl(state, 1 / 60, { move: 0, punch: true });
    expect(child.fleeing).toBe(true);
    expect(child.downTime).toBe(0);
  });

  it("hero defeat remains visible before the result", () => {
    const state = createBrawl("sari", 0);
    state.hero.hp = 0;
    stepBrawl(state, 0.2, { move: 0 });
    expect(state.phase).toBe("playing");
    expect(state.hero.downTime).toBeGreaterThan(0);
    stepBrawl(state, 1, { move: 0 });
    expect(state.phase).toBe("defeat");
  });

  it("each stage boss has a distinct gameplay effect", () => {
    const observed = [0, 1, 2, 3, 4].map((stage) => {
      const state = createBrawl("raka", stage);
      state.wave = 4;
      const boss = { ...state.enemies[0], kind: "boss" as const, x: state.hero.x + 80, attackTimer: 0, attackCount: 2 };
      state.enemies = [boss];
      state.hero.meter = 50;
      stepBrawl(state, 1 / 60, { move: 0, guard: true });
      return { x: state.hero.x, slow: state.hero.slowTime, meter: state.hero.meter, hp: state.hero.hp, pulse: state.hero.pulseTime };
    });
    expect(observed[0].x).toBeLessThan(210);
    expect(observed[1].slow).toBeGreaterThan(0);
    expect(observed[2].meter).toBeLessThan(50);
    expect(observed[3].hp).toBeLessThan(100);
    expect(observed[4].pulse).toBeGreaterThan(0);
  });

  it("tracks walking steps and a short landing recovery", () => {
    const state = createBrawl("raka", 0);
    state.enemies.forEach((enemy) => { enemy.x = 900; enemy.attackTimer = 100; });
    stepBrawl(state, 0.25, { move: 1 });
    expect(state.hero.travelDistance).toBeGreaterThan(50);
    expect(state.events.some((event) => event.type === "step")).toBe(true);
    state.hero.y = 2;
    state.hero.vy = -200;
    stepBrawl(state, 1 / 60, { move: 0 });
    expect(state.hero.landingTime).toBeGreaterThan(0);
    expect(state.events.some((event) => event.type === "land")).toBe(true);
  });

  it("drops weapons from preman and bosses, never from fleeing children", () => {
    const state = createBrawl("raka", 0);
    const preman = state.enemies.find((enemy) => enemy.kind === "preman")!;
    preman.x = state.hero.x + 70;
    preman.hp = 1;
    state.enemies = [preman];
    stepBrawl(state, 1 / 60, { move: 0, punch: true }, () => 0.2);
    expect(state.drops).toHaveLength(1);
    expect(state.drops[0].kind).toBe("pentungan");
    const childState = createBrawl("raka", 0);
    const child = childState.enemies.find((enemy) => enemy.kind === "bocil")!;
    child.x = childState.hero.x + 70;
    childState.enemies = [child];
    stepBrawl(childState, 1 / 60, { move: 0, punch: true }, () => 0);
    expect(childState.drops).toHaveLength(0);
    const bossState = createBrawl("raka", 0);
    bossState.wave = 4;
    bossState.enemies = [{ ...bossState.enemies[0], kind: "boss", x: bossState.hero.x + 70, hp: 1 }];
    stepBrawl(bossState, 1 / 60, { move: 0, punch: true }, () => 0.9);
    expect(bossState.drops).toHaveLength(1);
    expect(bossState.drops[0].kind).toBe("golok");
  });

  it("picks up a weapon and spends its limited hits for extra reach", () => {
    const state = createBrawl("sari", 0);
    state.drops = [{ id: 1, kind: "golok", x: state.hero.x, life: 10 }];
    stepBrawl(state, 1 / 60, { move: 0 });
    expect(state.hero.weapon).toBe("golok");
    expect(state.drops).toHaveLength(0);
    const enemy = state.enemies[0];
    enemy.x = state.hero.x + 120;
    const oldHp = enemy.hp;
    stepBrawl(state, 1 / 60, { move: 0, punch: true });
    expect(enemy.hp).toBeLessThan(oldHp);
    expect(state.hero.weaponUses).toBe(5);
  });

  it("keeps the last weapon visible through its final swing", () => {
    const state = createBrawl("raka", 0, "golok");
    state.hero.weaponUses = 1;
    stepBrawl(state, 1 / 60, { move: 0, punch: true });
    expect(state.hero.weapon).toBeNull();
    expect(state.hero.swingWeapon).toBe("golok");
    stepBrawl(state, 0.3, { move: 0 });
    expect(state.hero.swingWeapon).toBeNull();
  });

  it("gives the hero a brief recovery window after a crowd hit", () => {
    const state = createBrawl("raka", 0);
    state.enemies = state.enemies.filter((enemy) => enemy.kind === "preman");
    state.enemies.forEach((enemy) => { enemy.x = state.hero.x + 55; enemy.attackTimer = 0; });
    stepBrawl(state, 1 / 60, { move: 0 });
    expect(state.hero.hp).toBe(96);
    expect(state.hero.invulnerableTime).toBeGreaterThan(0);
    stepBrawl(state, 0.2, { move: 0 });
    expect(state.hero.hp).toBe(96);
  });

  it("turns toward a nearby enemy before a close punch", () => {
    const state = createBrawl("raka", 0);
    const enemy = state.enemies.find((item) => item.kind === "preman")!;
    state.enemies = [enemy];
    state.hero.x = 350;
    state.hero.facing = 1;
    enemy.x = 290;
    const previousHp = enemy.hp;
    stepBrawl(state, 1 / 60, { move: 0, punch: true });
    expect(state.hero.facing).toBe(-1);
    expect(enemy.hp).toBeLessThan(previousHp);
  });

  it("keeps the first boss approachable and scales later bosses", () => {
    const first = createBrawl("raka", 0);
    const last = createBrawl("raka", 4);
    for (const state of [first, last]) {
      state.enemies.forEach((enemy) => { enemy.hp = 0; enemy.downTime = 1; });
      stepBrawl(state, 1 / 60, { move: 0 });
      advanceBrawl(state);
      state.enemies.forEach((enemy) => { enemy.hp = 0; enemy.downTime = 1; });
      stepBrawl(state, 1 / 60, { move: 0 });
      advanceBrawl(state);
      state.enemies.forEach((enemy) => { enemy.hp = 0; enemy.downTime = 1; });
      stepBrawl(state, 1 / 60, { move: 0 });
      advanceBrawl(state);
    }
    expect(first.enemies[0].hp).toBe(55);
    expect(last.enemies[0].hp).toBeGreaterThan(first.enemies[0].hp);
  });

  it("alternates enemy walking legs and gives preman a punch, kick and special sequence", () => {
    const state = createBrawl("raka", 0);
    const preman = state.enemies.find((enemy) => enemy.kind === "preman")!;
    state.enemies = [preman];
    preman.x = 560;
    stepBrawl(state, 0.3, { move: 0 });
    expect(preman.walkDistance).toBeGreaterThan(20);
    preman.x = state.hero.x + 50;
    const moves = [];
    for (let i = 0; i < 3; i++) {
      preman.actionTime = 0;
      preman.attackTimer = 0;
      stepBrawl(state, 1 / 60, { move: 0 });
      moves.push(preman.attackKind);
    }
    expect(moves).toEqual(["punch", "kick", "special"]);
  });

  it("gives kroco a different stage-themed special effect", () => {
    const effects = [0, 1, 2, 3, 4].map((stage) => {
      const state = createBrawl("raka", stage);
      const preman = state.enemies.find((enemy) => enemy.kind === "preman")!;
      state.enemies = [preman];
      preman.x = state.hero.x + 50;
      preman.attackTimer = 0;
      preman.attackCount = 2;
      state.hero.meter = 50;
      stepBrawl(state, 1 / 60, { move: 0, guard: true });
      expect(preman.attackKind).toBe("special");
      return { x: state.hero.x, slow: state.hero.slowTime, meter: state.hero.meter, hp: state.hero.hp, pulse: state.hero.pulseTime };
    });
    expect(effects[0].x).toBeLessThan(210);
    expect(effects[1].slow).toBeGreaterThan(0);
    expect(effects[2].meter).toBeLessThan(50);
    expect(effects[3].hp).toBeLessThan(100);
    expect(effects[4].pulse).toBeGreaterThan(0);
  });
});
