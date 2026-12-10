import { describe, expect, it } from "vitest";
import { poseForMove, poseForMotion } from "./spritePose";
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
