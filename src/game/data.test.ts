import { describe, expect, it } from "vitest";
import { bossSkills } from "./abilities";
import { bosses, fighterOrder, fighters, stages, storySeasons } from "./data";

describe("story roster", () => {
  it("keeps the five original stages and starts the second season at the Kopdes", () => {
    expect(storySeasons.map((season) => season.stages.length)).toEqual([5, 5]);
    expect(storySeasons.map((season) => season.start)).toEqual([0, 5]);
    expect(fighterOrder).toHaveLength(5);
    expect(stages.map((stage) => stage.name)).toEqual([
      "Simpang Beo", "Lau Dendang", "Tembung", "Pajak Gambir", "Kualanamu",
      "Kopdes Merah Putih", "Penggilingan Padi", "Bengkel Angkutan", "Dermaga Sungai", "Gudang Rantai",
    ]);
  });

  it("has a distinct named villain and asset for every stage", () => {
    expect(new Set(bosses.map((boss) => boss.name)).size).toBe(stages.length);
    expect(new Set(stages.map((stage) => stage.enemyCrew)).size).toBe(stages.length);
    expect(bosses.map((boss) => boss.move)).toEqual(bossSkills.map((skills) => skills.special1.name));
    expect(bosses.every((boss) => boss.image.startsWith("/game/enemies/"))).toBe(true);
  });

  it("keeps Anggi's fighter ID and offers Fatih as a separate wind fighter", () => {
    expect(fighterOrder.map((id) => fighters[id].name)).toEqual(["Ahmad", "Yoga", "Anggi", "Dinda", "Fatih"]);
    expect(fighters[fighterOrder[0]].element).toBe("Api");
    expect(fighters.sari.portrait).toContain("yoga-kilat.png");
    expect(fighters.bima.name).toBe("Anggi");
    expect(fighters.fatih.element).toBe("Angin");
  });
});
