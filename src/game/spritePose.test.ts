import { describe, expect, it } from "vitest";
import { poseForMove, poseForMotion } from "./spritePose";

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
  it("cycles a walk keyframe by traveled distance and keeps airborne pose", () => {
    expect(poseForMotion("walk", 0, 0)).toBe("walk");
    expect(poseForMotion("walk", 0, 35)).toBe("walk2");
    expect(poseForMotion("walk", 0, 70)).toBe("walk");
    expect(poseForMotion("idle", 20, 0)).toBe("jump");
    expect(poseForMotion("ko", 0, 0)).toBe("ko");
  });
});
