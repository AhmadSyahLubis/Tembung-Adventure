import type Phaser from "phaser";
import type { AbilityId } from "./abilities";

export function drawAbilityEffect(
  gfx: Phaser.GameObjects.Graphics,
  move: AbilityId,
  element: string,
  color: number,
  width: number,
  facing: number,
  centered: boolean,
) {
  const origin = centered ? 0 : facing * width / 2;
  const ultimate = move === "ultimate";
  gfx.fillStyle(color, ultimate ? 0.22 : 0.13).fillEllipse(origin, 22, width, ultimate ? 74 : 40);
  gfx.lineStyle(ultimate ? 6 : 4, color, 0.9);
  if (element === "Petir") {
    const bolts = ultimate ? 5 : move === "special3" ? 3 : 1;
    for (let n = 0; n < bolts; n++) {
      const x = origin + (n - (bolts - 1) / 2) * (width / bolts);
      const reach = move === "special1" ? Math.max(30, width / 2) : 26;
      gfx.beginPath().moveTo(x - reach, -70).lineTo(x + 10, -24).lineTo(x - 8, -16).lineTo(x + reach, 35).strokePath();
    }
  } else if (element === "Tanah") {
    const blocks = ultimate ? 8 : move === "special3" ? 5 : 3;
    for (let n = 0; n < blocks; n++) {
      const x = origin - width / 2 + (n + 0.5) * width / blocks;
      const height = 16 + (n % 3) * 9;
      gfx.fillStyle(color, 0.35).fillRect(x - 9, 28 - height, 18, height);
      gfx.strokeRect(x - 9, 28 - height, 18, height);
    }
  } else if (element === "Api") {
    const flames = ultimate ? 9 : move === "special3" ? 6 : 3;
    for (let n = 0; n < flames; n++) {
      const x = origin - width / 2 + (n + 0.5) * width / flames;
      const height = (ultimate ? 52 : 24) + (n % 3) * 9;
      gfx.fillStyle(color, 0.43).fillTriangle(x - 13, 30, x + 16, 30, x + 3 * facing, 30 - height);
      gfx.lineBetween(x - 4, 25, x + 3 * facing, 30 - height);
    }
  } else {
    const rings = ultimate ? 5 : move === "special3" ? 3 : 2;
    for (let n = 0; n < rings; n++) {
      const spread = width * (1 - n / (rings + 2));
      gfx.strokeEllipse(origin, (n - 1) * 9, spread, element === "Gema" ? spread * 0.45 : 28 + n * 8);
    }
  }
  if (ultimate) gfx.lineStyle(2, 0xffedd2, 0.75).strokeEllipse(origin, 26, width, 70);
}
