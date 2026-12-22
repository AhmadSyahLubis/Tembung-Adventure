import { describe, expect, it } from "vitest";
import { advanceBrawl, createBrawl, stepBrawl, type BrawlEvent } from "./brawl";
import { MAIN_BOSS_WAVE } from "./encounters";
import { InputHub } from "./input";
import { meleeCombos } from "./meleeCombo";

const tick = 1 / 60;
const noInput = { move: 0 };

function advance(state: ReturnType<typeof createBrawl>, ticks: number) {
  const events: BrawlEvent[] = [];
  for (let frame = 0; frame < ticks; frame++) {
    stepBrawl(state, tick, noInput);
    events.push(...state.events);
  }
  return events;
}

describe("melee combinations", () => {
  it("keeps the order of fast keyboard and touch taps", () => {
    const input = new InputHub();
    for (const code of ["KeyJ", "KeyJ", "KeyK"]) {
      const event = { code, preventDefault() {} } as KeyboardEvent;
      input.keyDown(event);
      input.keyDown(event);
      input.keyUp(event);
    }
    expect(input.read(0).melee).toEqual(["punch", "punch", "kick"]);
    expect(input.read(0).melee).toEqual([]);
    input.touch("kick", true);
    input.touch("kick", false);
    input.touch("punch", true);
    input.touch("punch", false);
    expect(input.read(0).melee).toEqual(["kick", "punch"]);
    input.touch("kick", true);
    input.releaseAll();
    expect(input.read(0).melee).toEqual([]);
  });

  it.each([
    [["punch", "punch", "kick"], "push"],
    [["punch", "kick", "punch"], "stagger"],
    [["kick", "punch", "kick"], "sweep"],
  ] as const)("plays %s even when all three taps arrive in one update", (sequence, finisher) => {
    const state = createBrawl("raka", 0);
    const target = { ...state.enemies[0], x: state.hero.x + 64, hp: 100, maxHp: 100, attackTimer: 90 };
    state.enemies = [target];
    stepBrawl(state, tick, { move: 0, melee: sequence });
    const attacks = advance(state, 64).filter((event) => event.type === "attack" && event.source === "hero");
    expect(attacks.map((event) => event.move)).toEqual(sequence);
    expect(attacks[2].finisher).toBe(finisher);
    expect(target.hp).toBeLessThan(100 - sequence.reduce((sum, move) => sum + (move === "kick" ? 12 : 8), 0));
  });

  it.each([
    [0, 3, "push"], [5, 3, "push"], [6, 5, "sweep"], [7, 3, "stagger"], [8, 5, "sweep"], [9, 3, "stagger"],
  ] as const)("lets the boss at stage %s chain three attacks without bypassing guard", (stage, attackCount, finisher) => {
    const state = createBrawl("bima", stage);
    state.wave = MAIN_BOSS_WAVE - 1;
    state.phase = "dialogue";
    advanceBrawl(state);
    const boss = state.enemies[0];
    boss.x = state.hero.x + 60;
    boss.attackCount = attackCount;
    boss.attackTimer = 0;
    state.elapsed = 8;
    const attacks: BrawlEvent[] = [];
    for (let frame = 0; frame < 90; frame++) {
      stepBrawl(state, tick, { move: 0, guard: true });
      attacks.push(...state.events.filter((event) => event.type === "attack" && event.kind === "boss"));
    }
    expect(attacks.map((event) => event.move)).toEqual(meleeCombos[finisher].moves);
    expect(attacks.map((event) => event.meleeSide)).toEqual(finisher === "push" ? ["lead", "rear", "lead"] : ["lead", "lead", "rear"]);
    expect(attacks[2].finisher).toBe(finisher);
    expect(state.hero.hp).toBe(state.hero.maxHp);
  });

  it("uses the sweep against two opponents ahead without hitting behind the player", () => {
    const state = createBrawl("nala", 0);
    const targets = [58, 94, -60].map((distance, index) => ({
      ...state.enemies[index], kind: "preman" as const, x: state.hero.x + distance, hp: 100, maxHp: 100, attackTimer: 90,
    }));
    state.enemies = targets;
    stepBrawl(state, tick, { move: 0, melee: ["kick", "punch", "kick"] });
    advance(state, 55);
    expect(targets.map((enemy) => enemy.hp)).toEqual([65, 85, 100]);
  });

  it("drops an unfinished sequence once the delay between attacks is too long", () => {
    const state = createBrawl("bima", 0);
    state.enemies = [{ ...state.enemies[0], x: state.hero.x + 60, hp: 100, maxHp: 100, attackTimer: 90 }];
    stepBrawl(state, tick, { move: 0, melee: ["punch", "punch"] });
    advance(state, 75);
    stepBrawl(state, tick, { move: 0, melee: ["kick"] });
    const strikes = advance(state, 30).filter((event) => event.type === "attack");
    expect(strikes).toHaveLength(1);
    expect(strikes[0].finisher).toBeUndefined();
  });
});
