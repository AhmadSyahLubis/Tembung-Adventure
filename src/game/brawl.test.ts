import { describe, expect, it } from "vitest";
import { advanceBrawl, createBrawl, stepBrawl } from "./brawl";
import { abilityFrame, abilityIds, bossSkills } from "./abilities";
import { bosses, fighterOrder, fighters, stages } from "./data";
import { MAIN_BOSS_WAVE, MINI_BOSS_WAVE, miniBosses } from "./encounters";
import { WALK_STEP_DISTANCE } from "./walkCycle";
import { availableDifficulties, difficulties } from "./difficulty";
import { bossMelee, crossedImpact, heroKickStyle, heroMelee, meleeAtlasFrame, meleeFrame } from "./meleeMotion";

describe("story brawl", () => {
  it.each(fighterOrder)("alternates %s's fists and feet independently while facing either way", (id) => {
    const state = createBrawl(id, 0);
    state.enemies = [{ ...state.enemies[0], x: 400, attackTimer: 99 }];
    state.hero.x = 350;
    for (const [move, side, facing] of [
      ["punch", "lead", 1], ["kick", "lead", 1], ["punch", "rear", -1],
      ["kick", "rear", -1], ["punch", "lead", 1], ["kick", "lead", 1],
    ] as const) {
      const target = state.enemies[0];
      target.x = state.hero.x + 55 * facing;
      target.hp = target.maxHp;
      stepBrawl(state, 1 / 60, { move: 0, [move]: true });
      expect(state.events.some((event) => event.type === "attack")).toBe(false);
      stepBrawl(state, 0.21, { move: 0 });
      expect(state.events).toContainEqual(expect.objectContaining({ type: "attack", source: "hero", move, meleeSide: side, facing }));
      expect(target.hp).toBe(target.maxHp - (move === "punch" ? 8 : 12));
      stepBrawl(state, 0.3, { move: 0 });
    }
  });

  it.each([...stages.keys()])("alternates both basic strikes for the boss at stage %s", (stage) => {
    const state = createBrawl("bima", stage);
    state.wave = MAIN_BOSS_WAVE - 1;
    state.phase = "dialogue";
    advanceBrawl(state);
    const boss = state.enemies[0];
    boss.x = state.hero.x + 65;
    for (const [move, number, side] of [
      ["punch", 3, "lead"], ["kick", 5, "lead"], ["punch", 3, "rear"],
      ["kick", 5, "rear"], ["punch", 3, "lead"], ["kick", 5, "lead"],
    ] as const) {
      boss.attackTimer = 0;
      boss.attackCount = number;
      stepBrawl(state, 1 / 60, { move: 0, guard: true });
      expect(state.events.some((event) => event.type === "attack")).toBe(false);
      stepBrawl(state, 0.25, { move: 0, guard: true });
      expect(state.events).toContainEqual(expect.objectContaining({ type: "attack", kind: "boss", move, meleeSide: side }));
      stepBrawl(state, 0.3, { move: 0, guard: true });
    }
    expect(state.hero.hp).toBe(state.hero.maxHp);
  });

  it("winds up a hero punch and hits once at full extension", () => {
    const state = createBrawl("raka", 0);
    const preman = { ...state.enemies[0], x: state.hero.x + 55, attackTimer: 99 };
    state.enemies = [preman];
    stepBrawl(state, 1 / 60, { move: 0, punch: true });
    expect(preman.hp).toBe(preman.maxHp);
    stepBrawl(state, 0.11, { move: 0 });
    expect(preman.hp).toBe(preman.maxHp - 8);
    expect(state.events.filter(event => event.type === "attack" && event.move === "punch")).toHaveLength(1);
    stepBrawl(state, 0.15, { move: 0 });
    expect(preman.hp).toBe(preman.maxHp - 8);
  });

  it.each([["punch", 3], ["kick", 5]] as const)("lets the player avoid a boss %s before impact", (move, count) => {
    const state = createBrawl("raka", 0);
    state.wave = MAIN_BOSS_WAVE - 1;
    state.phase = "dialogue";
    advanceBrawl(state);
    const boss = state.enemies[0];
    boss.x = state.hero.x + 100;
    boss.attackTimer = 0;
    boss.attackCount = count;
    stepBrawl(state, 1 / 60, { move: 0 });
    expect(boss.attackKind).toBe(move);
    expect(state.hero.hp).toBe(state.hero.maxHp);
    state.hero.x -= 60;
    stepBrawl(state, 0.24, { move: 0 });
    expect(state.events).toContainEqual(expect.objectContaining({ type: "attack", source: "enemy", attackKind: move }));
    expect(state.hero.hp).toBe(state.hero.maxHp);
  });

  it.each(Array.from(new Set([
    ...fighterOrder.flatMap((id) => [heroMelee(id, "punch"), heroMelee(id, "kick")]),
    ...[...stages.keys()].flatMap((stage) => [bossMelee(stage, "punch"), bossMelee(stage, "kick")]),
    heroMelee("raka", "punch", "rear"), heroMelee("raka", "kick", "rear"),
    bossMelee(0, "punch", "rear"), bossMelee(0, "kick", "rear"),
  ])))("plays each melee pose and releases only on the contact frame", (motion) => {
    let remaining = motion.duration;
    const poses = new Set<number>();
    const impacts: number[] = [];
    for (let tick = 0; tick < Math.round(motion.duration * 60); tick++) {
      const pose = meleeFrame(motion, remaining);
      poses.add(pose);
      const next = Math.max(0, remaining - 1 / 60);
      if (crossedImpact(motion, remaining, next)) impacts.push(meleeFrame(motion, next));
      remaining = next;
    }
    expect([...poses]).toEqual(motion.frameTicks.map((_, index) => index));
    expect(impacts).toEqual([motion.impactFrame]);
  });

  it("reads the cross and rear kick from different rows of the alternate sheet", () => {
    const punch = heroMelee("raka", "punch", "rear");
    const kick = heroMelee("raka", "kick", "rear");
    expect(meleeAtlasFrame("punch", "rear", punch, punch.impactRemaining)).toBe(4);
    expect(meleeAtlasFrame("kick", "rear", kick, kick.impactRemaining)).toBe(12);
  });

  it("gives Fatih a wind burst that pushes enemies on both sides", () => {
    const state = createBrawl("fatih", 0);
    const left = { ...state.enemies[0], x: state.hero.x - 65, attackTimer: 99 };
    const right = { ...state.enemies[1], x: state.hero.x + 65, attackTimer: 99 };
    state.enemies = [left, right];
    stepBrawl(state, 1 / 60, { move: 0, special2: true });
    stepBrawl(state, 0.22, { move: 0 });
    expect(left.hp).toBeLessThan(left.maxHp);
    expect(right.hp).toBeLessThan(right.maxHp);
    expect(left.x).toBeLessThan(state.hero.x - 65);
    expect(right.x).toBeGreaterThan(state.hero.x + 65);
  });

  it("lets a nearby boss raise its guard and block a frontal punch", () => {
    const state = createBrawl("raka", 0);
    state.wave = MAIN_BOSS_WAVE - 1;
    state.phase = "dialogue";
    advanceBrawl(state);
    const boss = state.enemies[0];
    boss.x = state.hero.x + 65;
    boss.attackCount = 4;
    boss.attackTimer = 0.66;
    stepBrawl(state, 0.03, { move: 0 });
    expect(boss.action).toBe("guard");
    stepBrawl(state, 0.18, { move: 0, punch: true });
    stepBrawl(state, 0.1, { move: 0 });
    expect(boss.hp).toBe(boss.maxHp);
    expect(state.events).toContainEqual(expect.objectContaining({ type: "guard", source: "enemy", kind: "boss" }));
    stepBrawl(state, 0.5, { move: 0 });
    expect(boss.action).not.toBe("guard");
  });

  it("scales preman, mini-boss, and boss HP without changing the children's retreat", () => {
    const levels = availableDifficulties(5);
    const health = levels.map((difficulty) => {
      const state = createBrawl("raka", 4, difficulty);
      const preman = state.enemies.find((enemy) => enemy.kind === "preman")!;
      expect(state.enemies.find((enemy) => enemy.kind === "bocil")?.hp).toBe(1);
      state.wave = MINI_BOSS_WAVE - 1;
      state.phase = "dialogue";
      advanceBrawl(state);
      const miniBossHp = state.enemies[0].maxHp;
      state.phase = "dialogue";
      advanceBrawl(state);
      return [preman.maxHp, miniBossHp, state.enemies[0].maxHp];
    });
    expect(health[1]).toEqual([59, 85, 173]);
    expect(health[2]).toEqual(health[1].map((hp) => Math.round(hp * 1.5)));
    health[1].forEach((_, kind) => {
      for (let level = 1; level < health.length; level++) {
        expect(health[level][kind]).toBeGreaterThan(health[level - 1][kind]);
      }
    });
  });

  it("gives bosses more skill and ultimate opportunities at each higher difficulty", () => {
    const counts = availableDifficulties(5).map((difficulty) => {
      expect(difficulties[difficulty].bossMoves).toEqual(expect.arrayContaining(["punch", "kick"]));
      const state = createBrawl("bima", 0, difficulty);
      state.wave = MAIN_BOSS_WAVE - 1;
      state.phase = "dialogue";
      advanceBrawl(state);
      const boss = state.enemies[0];
      let skills = 0;
      let ultimates = 0;
      for (let frame = 0; frame < 1200; frame++) {
        state.hero.x = boss.x - 80;
        stepBrawl(state, 1 / 30, { move: 0, guard: true });
        for (const event of state.events) {
          if (event.type !== "charge") continue;
          skills++;
          if (event.move === "ultimate") ultimates++;
        }
      }
      return { skills, ultimates };
    });
    for (let index = 1; index < counts.length; index++) {
      expect(counts[index].skills).toBeGreaterThan(counts[index - 1].skills);
      expect(counts[index].ultimates).toBeGreaterThanOrEqual(counts[index - 1].ultimates);
    }
    expect(counts[3].ultimates).toBeGreaterThan(counts[0].ultimates);
  });

  it.each([
    [0, "Anak Peluit"], [1, "Penjaga Kanal"], [2, "Kroco Kabel"], [3, "Penagih Pasar"], [4, "Pengikut Gema"],
    [5, "Anak Segel"], [6, "Penjaga Gilingan"], [7, "Kroco Dinamo"], [8, "Anak Tambat"], [9, "Pengawal Rantai"],
  ] as const)("introduces the crew, miniboss, and main boss in stage %s", (stage, crew) => {
    const state = createBrawl("raka", stage);
    expect(state.stageIndex).toBe(stage);
    expect(state.wave).toBe(1);
    expect(state.enemies.map((enemy) => enemy.kind)).toContain("bocil");
    expect(state.enemies.find((enemy) => enemy.kind === "preman")?.name).toBe(crew);
    for (let wave = 1; wave < MINI_BOSS_WAVE; wave++) {
      state.enemies.forEach((enemy) => { enemy.hp = 0; enemy.downTime = 0; });
      stepBrawl(state, 1.1, { move: 0 });
      expect(state.phase).toBe("dialogue");
      expect(state.wave).toBe(wave);
      advanceBrawl(state);
      expect(state.wave).toBe(wave + 1);
    }
    expect(state.wave).toBe(MINI_BOSS_WAVE);
    expect(state.enemies).toHaveLength(1);
    const mini = state.enemies[0];
    expect(mini).toMatchObject({ kind: "miniboss", name: miniBosses[stage].name, hp: miniBosses[stage].hp });
    expect(Object.values(bossSkills[stage]).map((skill) => skill.shape)).not.toContain(miniBosses[stage].skill.shape);
    mini.x = state.hero.x + 86;
    mini.attackTimer = 0;
    stepBrawl(state, 1 / 60, { move: 0 });
    expect(mini.cast).toMatchObject({ move: "special1", shape: miniBosses[stage].skill.shape });
    expect(state.events).toContainEqual(expect.objectContaining({ type: "charge", kind: "miniboss", move: "special1" }));
    mini.hp = 0;
    stepBrawl(state, 0.42, { move: 0 });
    expect(state.phase).toBe("playing");
    expect(state.events).toContainEqual(expect.objectContaining({ type: "land", kind: "miniboss" }));
    stepBrawl(state, 0.44, { move: 0 });
    expect(state.phase).toBe("dialogue");
    expect(state.wave).toBe(MINI_BOSS_WAVE);
    advanceBrawl(state);
    expect(state.wave).toBe(MAIN_BOSS_WAVE);
    expect(state.enemies).toHaveLength(1);
    expect(state.enemies[0].kind).toBe("boss");
    expect(state.enemies[0].name).toBe(bosses[stage].name);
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
    state.wave = MAIN_BOSS_WAVE;
    state.enemies = [{ ...state.enemies[0], kind: "boss", name: "Guntur Kabel", hp: 1, maxHp: 1, x: 340, downTime: 0, fleeing: false }];
    state.hero.x = 270;
    stepBrawl(state, 1 / 60, { move: 0, punch: true });
    stepBrawl(state, 0.1, { move: 0 });
    expect(state.enemies[0].hp).toBe(0);
    expect(state.enemies[0].downTime).toBeGreaterThan(0);
    expect(state.phase).toBe("playing");
    stepBrawl(state, 0.46, { move: 0 });
    expect(state.events.some((event) => event.type === "land" && event.kind === "boss")).toBe(true);
    expect(state.phase).toBe("playing");
    stepBrawl(state, 0.43, { move: 0 });
    expect(state.events.some((event) => event.type === "land")).toBe(false);
    expect(state.phase).toBe("victory");
  });

  it("a bocil runs away from one hit without a knockdown", () => {
    const state = createBrawl("bima", 1);
    const child = state.enemies.find((enemy) => enemy.kind === "bocil")!;
    state.enemies = [child];
    child.x = state.hero.x + 58;
    stepBrawl(state, 1 / 60, { move: 0, punch: true });
    for (let tick = 0; tick < 6; tick++) stepBrawl(state, 1 / 60, { move: 0 });
    expect(child.fleeing).toBe(true);
    expect(child.downTime).toBe(0);
    const start = child.x;
    expect(child.facing).toBe(1);
    stepBrawl(state, 0.05, { move: 0 });
    expect(child.x).toBe(start);
    stepBrawl(state, 0.25, { move: 0 });
    expect(child.x).toBeGreaterThan(start);
  });

  it("lets a Season 2 courier take multiple hits before fleeing", () => {
    const state = createBrawl("raka", 5);
    const courier = state.enemies.find((enemy) => enemy.kind === "bocil")!;
    state.enemies = [courier];
    courier.attackTimer = 99;
    const punch = () => {
      courier.x = state.hero.x + 50;
      stepBrawl(state, 1 / 60, { move: 0, punch: true });
      stepBrawl(state, 0.4, { move: 0 });
    };
    expect(courier.hp).toBe(22);
    punch();
    expect(courier.hp).toBe(14);
    expect(courier.fleeing).toBe(false);
    punch();
    expect(courier.hp).toBe(6);
    punch();
    expect(courier.hp).toBe(0);
    expect(courier.fleeing).toBe(true);
    expect(courier.downTime).toBe(0);
  });

  it.each(fighterOrder)("lets %s chamber a kick before one hit lands", (id) => {
    const state = createBrawl(id, 0);
    const motion = heroMelee(id, "kick");
    const preman = state.enemies[0];
    preman.x = state.hero.x + 66;
    preman.attackTimer = 99;
    state.enemies = [preman];
    stepBrawl(state, 1 / 60, { move: 0, kick: true });
    expect(state.hero.action).toBe("kick");
    expect(meleeFrame(motion, state.hero.actionTime)).toBe(0);
    expect(preman.hp).toBe(preman.maxHp);
    expect(state.events).toHaveLength(0);
    stepBrawl(state, motion.duration - motion.impactRemaining - 1 / 60, { move: 0 });
    expect(meleeFrame(motion, state.hero.actionTime)).toBe(5);
    expect(preman.hp).toBe(preman.maxHp);
    stepBrawl(state, 1 / 60, { move: 0 });
    expect(meleeFrame(motion, state.hero.actionTime)).toBe(6);
    expect(preman.hp).toBe(preman.maxHp - 12);
    expect(state.events.filter((event) => event.type === "attack" && event.move === "kick"))
      .toEqual([expect.objectContaining({ kickStyle: heroKickStyle(id) })]);
    stepBrawl(state, 0.1, { move: 0 });
    expect(meleeFrame(motion, state.hero.actionTime)).toBeGreaterThan(6);
    expect(preman.hp).toBe(preman.maxHp - 12);
    expect(state.events.some((event) => event.type === "attack" && event.move === "kick")).toBe(false);
  });

  it("returns to a standing stance when the down control is released", () => {
    const state = createBrawl("raka", 0);
    for (let tick = 0; tick < 15; tick++) stepBrawl(state, 1 / 60, { move: 0, crouch: true });
    expect(state.hero.action).toBe("crouch");
    expect(state.hero.crouchProgress).toBe(1);
    stepBrawl(state, 1 / 60, { move: 0 });
    expect(state.hero.action).toBe("idle");
    expect(state.hero.crouchProgress).toBeGreaterThan(0);
    expect(state.hero.crouchProgress).toBeLessThan(1);
    for (let tick = 0; tick < 15; tick++) stepBrawl(state, 1 / 60, { move: 0 });
    expect(state.hero.crouchProgress).toBe(0);
  });

  it("interrupts crouch recovery when a jump starts", () => {
    const state = createBrawl("raka", 0);
    stepBrawl(state, 0.2, { move: 0, crouch: true });
    stepBrawl(state, 1 / 60, { move: 0, jump: true, crouch: true });
    expect(state.hero.action).toBe("jump");
    expect(state.hero.crouchProgress).toBe(0);
  });

  it("lands a knocked out preman once and leaves the body on the floor before dialogue", () => {
    const state = createBrawl("raka", 0);
    state.enemies = [{ ...state.enemies[0], hp: 1, x: state.hero.x + 66 }];
    stepBrawl(state, 1 / 60, { move: 0, punch: true });
    stepBrawl(state, 0.1, { move: 0 });
    expect(state.enemies[0].action).toBe("ko");
    stepBrawl(state, 0.37, { move: 0 });
    expect(state.events.filter((event) => event.type === "land" && event.kind === "preman")).toHaveLength(1);
    expect(state.phase).toBe("playing");
    stepBrawl(state, 0.55, { move: 0 });
    expect(state.events.some((event) => event.type === "land")).toBe(false);
    expect(state.phase).toBe("dialogue");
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
      state.wave = MAIN_BOSS_WAVE;
      const boss = { ...state.enemies[0], kind: "boss" as const, x: state.hero.x + 80, attackTimer: 0, attackCount: 2 };
      state.enemies = [boss];
      state.hero.meter = 50;
      stepBrawl(state, 1 / 60, { move: 0, guard: true });
      stepBrawl(state, 0.55, { move: 0, guard: true });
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
    stepBrawl(state, (WALK_STEP_DISTANCE + 1) / fighters.raka.speed, { move: 1 });
    expect(state.hero.travelDistance).toBeGreaterThanOrEqual(WALK_STEP_DISTANCE);
    expect(state.events.some((event) => event.type === "step")).toBe(true);
    state.hero.y = 2;
    state.hero.vy = -200;
    stepBrawl(state, 1 / 60, { move: 0 });
    expect(state.hero.landingTime).toBeGreaterThan(0);
    expect(state.events.some((event) => event.type === "land")).toBe(true);
  });

  it.each(["preman", "boss"] as const)("knocks down a %s with no pickup event", (kind) => {
    const state = createBrawl("raka", 0);
    state.enemies = [{ ...state.enemies[0], kind, hp: 1, x: state.hero.x + 70 }];
    stepBrawl(state, 1 / 60, { move: 0, punch: true });
    stepBrawl(state, 0.1, { move: 0 });
    expect(state.events.map((event) => event.type)).toEqual(["attack", "ko"]);
    expect(state).not.toHaveProperty("drops");
  });

  it("charges skill 3 before applying the fighter-specific effect", () => {
    const state = createBrawl("nala", 0);
    const enemy = state.enemies[0];
    state.enemies = [enemy];
    enemy.x = state.hero.x + 145;
    enemy.attackTimer = 99;
    stepBrawl(state, 1 / 60, { move: 0, special3: true });
    expect(state.hero.action).toBe("special3");
    expect(state.hero.cooldowns[2]).toBeGreaterThan(0);
    expect(enemy.hp).toBe(enemy.maxHp);
    stepBrawl(state, 0.3, { move: 0 });
    expect(state.events.some((event) => event.type === "attack" && event.move === "special3")).toBe(true);
    expect(enemy.hp).toBeLessThan(enemy.maxHp);
    expect(enemy.x).toBeLessThan(state.hero.x + 110);
  });

  it("lets the player leave a boss ultimate's marked area before it lands", () => {
    const state = createBrawl("raka", 2);
    const boss = { ...state.enemies[0], kind: "boss" as const, x: state.hero.x + 80, attackTimer: 0, attackCount: 7 };
    state.enemies = [boss];
    stepBrawl(state, 1 / 60, { move: 0 });
    expect(state.events.some((event) => event.type === "charge" && event.move === "ultimate")).toBe(true);
    expect(state.hero.hp).toBe(100);
    for (let i = 0; i < 52; i++) stepBrawl(state, 1 / 60, { move: 1 });
    expect(state.hero.hp).toBe(100);
    expect(boss.cast?.released).toBe(true);
  });

  it.each([
    { stage: 5, count: 2, shape: "pair", safeX: 430, strikeX: 343 },
    { stage: 5, count: 2, shape: "pair", safeX: 430, strikeX: 517 },
    { stage: 6, count: 6, shape: "ring", safeX: 490, strikeX: 400 },
  ])("releases the same $shape zones it warned about at stage $stage", ({ stage, count, shape, safeX, strikeX }) => {
    for (const [x, hit] of [[safeX, false], [strikeX, true]] as const) {
      const state = createBrawl("raka", stage);
      state.hero.x = 430;
      state.enemies = [{ ...state.enemies[0], kind: "boss", x: 510, attackTimer: 0, attackCount: count }];
      stepBrawl(state, 1 / 60, { move: 0 });
      const cast = state.enemies[0].cast!;
      const warning = state.events.find((event) => event.type === "charge")?.hazard;
      expect(warning).toMatchObject({ shape, zones: cast.zones });
      expect(warning?.zones).toHaveLength(2);
      state.hero.x = x;
      stepBrawl(state, cast.windup + 0.01, { move: 0 });
      expect(state.events.find((event) => event.type === "attack")?.hazard).toEqual(warning);
      expect(state.hero.hp < state.hero.maxHp).toBe(hit);
    }
  });

  it("lets a short jump clear a marked ground attack", () => {
    for (const [y, hit] of [[0, true], [24, false]] as const) {
      const state = createBrawl("raka", 6);
      state.enemies = [{ ...state.enemies[0], kind: "boss", x: state.hero.x + 80, attackTimer: 0, attackCount: 2 }];
      stepBrawl(state, 1 / 60, { move: 0 });
      const cast = state.enemies[0].cast!;
      expect(cast.shape).toBe("ground");
      state.hero.y = y;
      stepBrawl(state, cast.windup + 0.01, { move: 0 });
      expect(state.hero.hp < state.hero.maxHp).toBe(hit);
    }
  });

  it("plays the preparation, release and recovery for every hero ability", () => {
    for (const id of fighterOrder) {
      abilityIds.forEach((move, column) => {
        const state = createBrawl(id, 0);
        state.hero.meter = 100;
        stepBrawl(state, 1 / 60, { move: 0, [move]: true });
        const cast = state.hero.cast!;
        expect(cast.move).toBe(move);
        expect(abilityFrame(cast, state.hero.actionTime)).toBe(column);
        stepBrawl(state, cast.windup + 0.01, { move: 0 });
        expect(state.events.some((event) => event.type === "attack" && event.move === move)).toBe(true);
        expect(abilityFrame(cast, state.hero.actionTime)).toBe(4 + column);
        stepBrawl(state, state.hero.actionTime - 0.02, { move: 0 });
        expect(abilityFrame(cast, state.hero.actionTime)).toBe(8 + column);
        if (move !== "ultimate") expect(state.hero.cooldowns[column]).toBeGreaterThan(fighters[id][move].cooldown - 1);
        else expect(state.hero.meter).toBe(0);
      });
    }
  });

  it("gives each boss four different casts in its attack rotation", () => {
    bossSkills.forEach((skills, stage) => {
      const identified = [2, 4, 6, 7].map((attackCount) => {
        const state = createBrawl("raka", stage);
        const boss = { ...state.enemies[0], kind: "boss" as const, x: state.hero.x + 82, attackTimer: 0, attackCount };
        state.enemies = [boss];
        stepBrawl(state, 1 / 60, { move: 0, guard: true });
        const cast = state.enemies[0].cast!;
        expect(state.events[0].type).toBe("charge");
        stepBrawl(state, cast.windup + 0.01, { move: 0, guard: true });
        expect(state.events.some((event) => event.type === "attack" && event.move === cast.move)).toBe(true);
        return skills[cast.move].name;
      });
      expect(identified).toEqual(abilityIds.map((move) => skills[move].name));
      expect(new Set(identified).size).toBe(4);
    });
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
    stepBrawl(state, 0.1, { move: 0 });
    expect(enemy.hp).toBeLessThan(previousHp);
  });

  it("keeps the first boss approachable and scales later bosses", () => {
    const first = createBrawl("raka", 0);
    const last = createBrawl("raka", stages.length - 1);
    for (const state of [first, last]) {
      while (state.wave < MAIN_BOSS_WAVE) {
        state.enemies.forEach((enemy) => { enemy.hp = 0; enemy.downTime = 1; });
        stepBrawl(state, 1 / 60, { move: 0 });
        expect(state.phase).toBe("dialogue");
        advanceBrawl(state);
      }
    }
    expect(first.enemies[0].hp).toBe(105);
    expect(last.enemies[0].hp).toBe(258);
  });

  it("gives first-wave preman more stamina in early and late stages", () => {
    expect(createBrawl("raka", 0).enemies[0].hp).toBe(39);
    expect(createBrawl("raka", 4).enemies[0].hp).toBe(59);
    expect(createBrawl("raka", 9).enemies[0].hp).toBe(84);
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
