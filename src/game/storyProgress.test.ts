import { describe, expect, it } from "vitest";
import { availableDifficulties } from "./difficulty";
import { formatStageNumber, readStoryProgress, stageStatus, storyContinuation } from "./storyProgress";

describe("story progression", () => {
  it("opens the first stage of Musim 2 and keeps Very Hard unlocked for a legacy save", () => {
    const cleared = readStoryProgress("5");
    expect(stageStatus(4, cleared)).toBe("cleared");
    expect(stageStatus(5, cleared)).toBe("open");
    expect(stageStatus(6, cleared)).toBe("locked");
    expect(availableDifficulties(cleared)).toContain("veryHard");
    expect(availableDifficulties(cleared - 1)).not.toContain("veryHard");
  });

  it("continues through all five Musim 2 stages before offering the ending", () => {
    expect(storyContinuation(4)).toEqual({ nextStage: 5, label: "Lanjut Musim 2" });
    for (let stage = 5; stage < 9; stage++) {
      expect(storyContinuation(stage)).toEqual({ nextStage: stage + 1, label: "Tempat Berikutnya" });
    }
    expect(storyContinuation(9)).toEqual({ nextStage: null, label: "Lihat Ending" });
    expect(formatStageNumber(5)).toBe("06");
    expect(formatStageNumber(9)).toBe("10");
    expect(stageStatus(9, readStoryProgress("10"))).toBe("cleared");
  });
});
