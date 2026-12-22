import { describe, expect, it } from "vitest";
import { usesEncounterHazards } from "./abilities";
import { abilityEffect } from "./abilityEffects";
import { encounterEffectColor } from "./bossHazardDrawing";
import { bosses } from "./data";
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

  it.each([[5, 3], [6, 0], [7, 2], [8, 1], [9, 4]])("uses new attack art and keeps the elemental sound at stage %s", (stage, original) => {
    expect(usesEncounterHazards(stage, "boss")).toBe(true);
    expect(usesEncounterHazards(original, "boss")).toBe(false);
    expect(usesEncounterHazards(original, "miniboss")).toBe(true);
    expect(encounterEffectColor(bosses[stage].elementType)).not.toBe(bosses[original].color);
    expect(stageSound[stage]).toBe(stageSound[original]);
  });
});
