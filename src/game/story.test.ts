import { describe, expect, it } from "vitest";
import { bosses, fighterOrder, stages } from "./data";
import { miniBosses } from "./encounters";
import { getStoryScene } from "./story";

describe("story scenes", () => {
  it("gives each stage a location arrival, two wave talks, boss confrontation and aftermath", () => {
    for (const stage of stages.keys()) {
      for (const beat of ["arrival", "after-wave-1", "after-wave-2", "mini-boss-entrance", "boss-entrance", "boss-defeat"] as const) {
        const scene = getStoryScene(stage, "raka", beat);
        expect(scene.lines.length).toBeGreaterThanOrEqual(2);
        expect(scene.lines.some((line) => line.speaker === "Ahmad")).toBe(true);
      }
      expect(getStoryScene(stage, "raka", "boss-entrance").lines.some((line) => line.speaker === bosses[stage].name)).toBe(true);
    }
  });

  it("hands the conversation from the fallen mini-boss to the standing main boss", () => {
    for (const stage of stages.keys()) {
      const entrance = getStoryScene(stage, "raka", "mini-boss-entrance");
      const handoff = getStoryScene(stage, "raka", "boss-entrance");
      const folder = `/game/enemies/minibosses/${stages[stage].enemyCrew}`;
      expect(entrance.lines[0]).toMatchObject({ speaker: miniBosses[stage].name, portrait: `${folder}/portrait.png` });
      expect(handoff.lines[0]).toMatchObject({ speaker: miniBosses[stage].name, portrait: `${folder}/grounded.png`, defeated: true });
      expect(handoff.lines[1]).toMatchObject({ speaker: bosses[stage].name, portrait: bosses[stage].image });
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

  it("keeps defeated bosses grounded and continues from Kualanamu to Kopdes", () => {
    for (const stage of stages.keys()) {
      const defeated = getStoryScene(stage, "nala", "boss-defeat").lines[0];
      expect(defeated.defeated).toBe(true);
      expect(defeated.portrait).toMatch(/\/defeat\/[^/]+\/grounded\.png$/);
    }
    const handoff = getStoryScene(4, "nala", "boss-defeat");
    const arrival = getStoryScene(5, "nala", "arrival");
    expect(handoff.lines[0].text).toContain("Kopdes Merah Putih");
    expect(arrival.title).toBe("Kopdes Merah Putih");
    expect(arrival.lines[0].text).toContain("surat kirim");
    expect(getStoryScene(5, "nala", "boss-defeat").title).toBe("Gudang Kopdes dibuka");
    expect(arrival.kicker).toMatch(/^MUSIM 2 · STAGE 06/);

    for (let stage = 5; stage < stages.length - 1; stage++) {
      const nextLocation = stages[stage + 1].name;
      expect(getStoryScene(stage, "nala", "boss-defeat").lines[0].text).toContain(nextLocation);
      expect(getStoryScene(stage + 1, "nala", "arrival").title).toBe(nextLocation);
    }
    expect(getStoryScene(9, "nala", "arrival").kicker).toMatch(/^MUSIM 2 · STAGE 10/);
    expect(getStoryScene(9, "nala", "boss-defeat").title).toBe("Kiriman pulang");
  });
});
