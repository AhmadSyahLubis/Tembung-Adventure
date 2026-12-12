import { describe, expect, it } from "vitest";
import { abilityEffect } from "./abilityEffects";
import { stageSound } from "./elementSound";

describe("skill effect staging", () => {
  it("places a forward attack in front of a left-facing hero and selects both atlas poses", () => {
    const visual = abilityEffect("nala", 0, { source: "hero", move: "special1", x: 540, radius: 290, facing: -1 });
    expect(visual.x).toBeLessThan(540);
    expect(visual.flipX).toBe(true);
    expect([visual.releaseFrame, visual.fadeFrame]).toEqual([0, 4]);
  });

  it("keeps a marked boss ultimate centered on the impact and a shield on the caster", () => {
    const boss = abilityEffect("nala", 2, { source: "enemy", move: "ultimate", x: 274, radius: 99, facing: -1 });
    const shield = abilityEffect("nala", 0, { source: "hero", move: "special2", x: 615, radius: 0, facing: 1 });
    expect([boss.x, boss.width, boss.releaseFrame, boss.fadeFrame]).toEqual([274, 198, 3, 7]);
    expect(shield.x).toBe(615);
    expect(shield.width).toBeGreaterThan(90);
  });

  it.each([[5, 3], [6, 0], [7, 2], [8, 1], [9, 4]])("uses matching elemental effects and sound for stage %s", (stage, original) => {
    const cue = { source: "enemy", move: "ultimate", x: 480 } as const;
    expect(abilityEffect("nala", stage, cue)).toEqual(abilityEffect("nala", original, cue));
    expect(stageSound[stage]).toBe(stageSound[original]);
  });
});
