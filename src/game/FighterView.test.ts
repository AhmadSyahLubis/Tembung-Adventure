import { describe, expect, it } from "vitest";
import { armedPoseAsset } from "./FighterView";

describe("armedPoseAsset", () => {
  it("uses each fighter's weapon pose, including Yoga's renamed files", () => {
    expect(armedPoseAsset("raka", "golok")).toBe("/game/fighters/poses/raka-golok-punch.png");
    expect(armedPoseAsset("sari", "pentungan")).toBe("/game/fighters/poses/yoga-pentungan-punch.png");
    expect(armedPoseAsset("bima", "golok")).toBe("/game/fighters/poses/bima-golok-punch.png");
    expect(armedPoseAsset("nala", "pentungan")).toBe("/game/fighters/poses/nala-pentungan-punch.png");
    expect(armedPoseAsset("raka", "golok", "kick")).toBe("/game/fighters/poses/raka-golok-kick.png");
    expect(armedPoseAsset("sari", "pentungan", "kick")).toBe("/game/fighters/poses/yoga-pentungan-kick.png");
  });
});
