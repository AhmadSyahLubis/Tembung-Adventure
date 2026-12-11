import { describe, expect, it } from "vitest";
import { createBrawl, stepBrawl } from "./brawl";
import { heroFallPose } from "./heroDefeat";

describe("hero defeat animation", () => {
  it("uses the drawn frames in order and holds the final pose", () => {
    const samples = [0, 0.07, 0.13, 0.20, 0.27, 0.35, 0.43, 0.54, 0.9];
    expect(samples.map((time) => heroFallPose(time, 480, 1).frame)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 7]);
  });

  it("slides backward in either direction while keeping the resting sprite inside the arena", () => {
    expect(heroFallPose(0, 480, 1).x).toBe(480);
    expect(heroFallPose(0.5, 480, 1).x).toBeLessThan(480);
    expect(heroFallPose(0.5, 480, -1).x).toBeGreaterThan(480);
    expect(heroFallPose(1, 70, 1).x).toBeGreaterThan(100);
    expect(heroFallPose(1, 890, -1).x).toBeLessThan(860);
  });

  it("lands an airborne knockout before the defeat screen", () => {
    const state = createBrawl("raka", 0);
    state.hero.hp = 1;
    state.hero.y = 72;
    state.hero.vy = 160;
    state.hero.pulseTime = 0.305;

    stepBrawl(state, 1 / 60, { move: 0 });
    expect(state.hero.action).toBe("ko");
    for (let frame = 0; frame < 31; frame++) stepBrawl(state, 1 / 60, { move: 0 });
    expect(state.hero.y).toBe(0);
    expect(heroFallPose(state.hero.downTime, state.hero.x, state.hero.facing).frame).toBe(7);
    expect(state.phase).toBe("playing");
    for (let frame = 0; frame < 30; frame++) stepBrawl(state, 1 / 60, { move: 0 });
    expect(state.phase).toBe("defeat");
  });
});
