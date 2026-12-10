import { describe, expect, it } from "vitest";
import { bosses, fighterOrder, fighters, stages } from "./data";

describe("story roster", () => {
  it("has five locations and four selectable fighters", () => {
    expect(stages).toHaveLength(5);
    expect(fighterOrder).toHaveLength(4);
    expect(stages[0].image).toContain("simpang-beo.png");
  });

  it("has a distinct named villain and asset for every stage", () => {
    expect(new Set(bosses.map((boss) => boss.name)).size).toBe(5);
    expect(bosses.every((boss) => boss.image.startsWith("/game/enemies/"))).toBe(true);
  });

  it("offers Ahmad, Yoga, Fatih Anggi and Dinda with Ahmad's fire lead", () => {
    expect(fighterOrder.map((id) => fighters[id].name)).toEqual(["Ahmad", "Yoga", "Fatih Anggi", "Dinda"]);
    expect(fighters[fighterOrder[0]].element).toBe("Api");
    expect(fighters.sari.portrait).toContain("yoga-kilat.png");
  });
});
