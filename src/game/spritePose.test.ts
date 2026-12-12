import { describe, expect, it } from "vitest";
import { poseForMove, poseForMotion } from "./spritePose";
import { heroSpriteGeometry, jumpTransitionFrame } from "./heroSpriteFraming";
import { walkFrame, WALK_STEP_DISTANCE } from "./walkCycle";

describe("arena character pose", () => {
  it("uses the matching illustrated strike pose", () => {
    expect(poseForMove("idle")).toBe("idle");
    expect(poseForMove("walk")).toBe("idle");
    expect(poseForMove("punch")).toBe("punch");
    expect(poseForMove("kick")).toBe("kick");
    expect(poseForMove("special1")).toBe("punch");
    expect(poseForMove("ultimate")).toBe("punch");
    expect(poseForMove("special2", "raka")).toBe("kick");
    expect(poseForMove("special2", "nala")).toBe("idle");
  });
});

describe("movement poses", () => {
  it("anchors each airborne sprite at the bottom of its boots", () => {
    const jumps = [
      ["raka", 1312, 1097], ["bima", 1199, 1006], ["sari", 1312, 1149],
      ["nala", 1293, 1036], ["fatih", 569, 567],
    ] as const;
    for (const [id, textureHeight, bootY] of jumps) {
      const geometry = heroSpriteGeometry(id, "jump", textureHeight);
      expect(geometry.originY * textureHeight).toBeCloseTo(bootY);
    }
    expect(heroSpriteGeometry("fatih", "jump", 569).referenceHeight).toBeGreaterThan(650);
  });

  it("tucks the legs on ascent and reverses the same frames on descent", () => {
    const heights = [0.01, 5, 10, 15, 20, 25, 29, 80, 29, 25, 20, 15, 10, 5, 0.01];
    expect(heights.map(jumpTransitionFrame)).toEqual([
      0, 1, 2, 3, 4, 5, undefined, undefined, undefined, 5, 4, 3, 2, 1, 0,
    ]);
    expect(jumpTransitionFrame(0)).toBeUndefined();
  });

  it("plays eight frames with each half-cycle landing on the next footstep", () => {
    const stride = WALK_STEP_DISTANCE / 4;
    expect(Array.from({ length: 9 }, (_, frame) => walkFrame(frame * stride + stride / 2))).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 0]);
    expect(walkFrame(WALK_STEP_DISTANCE)).toBe(4);
  });

  it("uses the walk atlas only for grounded movement", () => {
    expect(poseForMotion("walk", 0)).toBe("walk");
    expect(poseForMotion("walk", 20)).toBe("jump");
    expect(poseForMotion("idle", 0)).toBe("idle");
    expect(poseForMotion("ko", 0)).toBe("ko");
  });
});
