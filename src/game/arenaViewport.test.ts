import { describe, expect, it } from "vitest";
import { ARENA_HEIGHT, ARENA_WIDTH, arenaViewport } from "./arenaViewport";

describe("arena viewport", () => {
  it("keeps the original stage framing at 16:9", () => {
    expect(arenaViewport(ARENA_WIDTH, ARENA_HEIGHT)).toEqual({
      left: 0, top: 0, backdropY: 270, backdropWidth: 960, backdropHeight: 540,
    });
  });

  it("fills wide screens with stage art and keeps the road aligned with the fighters", () => {
    const viewport = arenaViewport(1200, 540);
    expect(viewport.left).toBe(-120);
    expect(viewport.backdropWidth).toBe(1200);
    expect(viewport.backdropHeight).toBe(675);
    expect(viewport.backdropY - viewport.backdropHeight / 2 + 458 * 1.25).toBe(458);
  });

  it("covers the top and bottom on a taller screen while keeping the entire arena in view", () => {
    const viewport = arenaViewport(960, 720);
    expect(viewport.top).toBe(-90);
    expect(viewport.backdropY - viewport.backdropHeight / 2).toBeLessThanOrEqual(-90);
    expect(viewport.backdropY + viewport.backdropHeight / 2).toBeGreaterThanOrEqual(630);
  });
});
