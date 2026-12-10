import { describe, expect, it } from "vitest";
import { bosses, fighterOrder, fighters, stages } from "./data";

describe("story roster", () => {
  it("has five locations and five selectable fighters", () => {
    expect(stages).toHaveLength(5);
    expect(fighterOrder).toHaveLength(5);
    expect(stages[0].image).toContain("simpang-beo.png");
  });

  it("has a distinct named villain and asset for every stage", () => {
    expect(new Set(bosses.map((boss) => boss.name)).size).toBe(5);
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
