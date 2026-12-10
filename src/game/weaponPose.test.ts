import { describe, expect, it } from "vitest";
import { createBrawl } from "./brawl";
import { weaponHandPose } from "./weaponPose";

describe("held weapon animation", () => {
  it("anchors the handle to the forward fist and follows a punch", () => {
    const hero = createBrawl("raka", 0, "golok").hero;
    const idle = weaponHandPose(hero, "idle");
    hero.action = "punch";
    hero.actionTime = 0.14;
    const punch = weaponHandPose(hero, "punch");
    expect(punch!.x).toBeGreaterThan(idle!.x);
    expect(punch!.y).toBeLessThan(idle!.y);
    expect(punch!.rotation).not.toBe(idle!.rotation);
    hero.facing = -1;
    expect(weaponHandPose(hero, "punch")!.x).toBeLessThan(hero.x);
  });

  it("hides the weapon when the hero has no pickup", () => {
    const hero = createBrawl("raka", 0).hero;
    expect(weaponHandPose(hero, "idle")).toBeNull();
  });
});
