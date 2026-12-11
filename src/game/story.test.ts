import { describe, expect, it } from "vitest";
import { bosses, fighterOrder, stages } from "./data";
import { getStoryScene } from "./story";

describe("story scenes", () => {
  it("gives each stage a location arrival, two wave talks, boss confrontation and aftermath", () => {
    for (let stage = 0; stage < 5; stage++) {
      for (const beat of ["arrival", "after-wave-1", "after-wave-2", "boss-entrance", "boss-defeat"] as const) {
        const scene = getStoryScene(stage, "raka", beat);
        expect(scene.lines.length).toBeGreaterThanOrEqual(2);
        expect(scene.lines.some((line) => line.speaker === "Ahmad")).toBe(true);
      }
      expect(getStoryScene(stage, "raka", "boss-entrance").lines.some((line) => line.speaker === ["Bang Peluit", "Si Rawa", "Guntur Kabel", "Damar Peti", "Arga Gema"][stage])).toBe(true);
    }
  });

  it("names the next location after a boss falls and ends the final story", () => {
    for (const [index, clue] of ["pintu air", "panel listrik", "Pajak Gambir", "pos"].entries()) {
      const handoff = getStoryScene(index, "nala", "boss-defeat");
      const next = getStoryScene(index + 1, "nala", "arrival");
      expect(handoff.lines[0].text).toContain(stages[index + 1].name);
      expect(handoff.lines[0].text).toContain(clue);
      expect(next.lines[0].text).toContain(clue);
    }
    expect(getStoryScene(4, "sari", "boss-defeat").lines.map((line) => line.text).join(" ")).toContain("selesai");
    expect(getStoryScene(2, "sari", "arrival").lines.some((line) => line.speaker === "Yoga")).toBe(true);
  });

  it("introduces each boss by their nickname and gives each hero a different arrival line", () => {
    for (const index of stages.keys()) {
      expect(getStoryScene(index, "raka", "boss-entrance").subtitle).toBe(bosses[index].title);
      const openings = fighterOrder.map((hero) => getStoryScene(index, hero, "arrival").lines[1].text);
      expect(new Set(openings).size).toBe(fighterOrder.length);
    }
  });

  it("keeps all five bosses grounded in the defeat scene and ends Dinda's journey", () => {
    for (let stage = 0; stage < 5; stage++) {
      const defeated = getStoryScene(stage, "nala", "boss-defeat").lines[0];
      expect(defeated.defeated).toBe(true);
      expect(defeated.portrait).toMatch(/\/defeat\/[^/]+\/grounded\.png$/);
    }
    const closing = getStoryScene(4, "nala", "boss-defeat");
    expect(closing.title).toBe("Keributan reda");
    expect(closing.lines[1].text).toContain("pulanglah");
  });
});
