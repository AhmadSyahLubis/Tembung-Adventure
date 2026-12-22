import type { GameObjects } from "phaser";
import type { BossHazard } from "./abilities";
import { ARENA_FLOOR, ARENA_WIDTH } from "./arenaViewport";
import type { BossElement } from "./data";

type Graphics = GameObjects.Graphics;
type EffectStyle = Readonly<{ color: number; highlight: number }>;

const seasonTwoColors: Record<BossElement, EffectStyle> = {
  earth: { color: 0xe8a357, highlight: 0xffe4b5 },
  wind: { color: 0xb8c274, highlight: 0xf3edac },
  lightning: { color: 0x66d4fb, highlight: 0xd5f9ff },
  water: { color: 0x32d0b9, highlight: 0xadf9e7 },
  echo: { color: 0xfe7698, highlight: 0xffd9e7 },
};

export function drawHazardWarning(graphics: Graphics, hazard: BossHazard, progress: number, color: number) {
  const floor = ARENA_FLOOR + 9;
  for (const zone of hazard.zones) {
    const left = Math.max(0, zone.left);
    const right = Math.min(ARENA_WIDTH, zone.right);
    if (right <= left) continue;
    const top = floor - (hazard.shape === "ground" ? 15 : 28);
    const width = right - left;
    graphics.fillStyle(color, 0.16 + progress * 0.17).fillRect(left, top, width, floor - top);
    graphics.fillStyle(color, 0.9).fillRect(left, floor - 4, width * progress, 4);
    graphics.lineStyle(2, color, 0.95).strokeRect(left, top, width, floor - top);
    if (hazard.shape === "pair" && width > 15) {
      const mid = (left + right) / 2;
      graphics.lineBetween(mid - 6, top + 8, mid, top + 14).lineBetween(mid, top + 14, mid + 6, top + 8);
    }
    if (hazard.shape === "ground") {
      for (let x = left + 6; x <= right - 6; x += 18) graphics.lineBetween(x, top + 9, x + 5, top + 3);
    }
  }
}

export function encounterEffectColor(element: BossElement, miniColor?: number) {
  return miniColor ?? seasonTwoColors[element].color;
}

export function drawHazardRelease(graphics: Graphics, hazard: BossHazard, element: BossElement, progress: number, facing: 1 | -1, miniColor?: number) {
  const style = miniColor === undefined ? seasonTwoColors[element] : { color: miniColor, highlight: 0xfff4df };
  const floor = ARENA_FLOOR;
  const maxRise = hazard.shape === "ground" ? 30 : miniColor === undefined ? 112 : 64;
  const rise = maxRise * (0.65 + progress * 0.35);
  const alpha = 1 - progress;
  for (const zone of hazard.zones) {
    const left = Math.max(0, zone.left);
    const right = Math.min(ARENA_WIDTH, zone.right);
    const width = right - left;
    if (width <= 0) continue;
    const center = (left + right) / 2;
    graphics.fillStyle(style.color, alpha * 0.38).fillEllipse(center, floor + 3, width, 19);
    if (element === "earth") {
      for (let i = 0; i < 5; i++) {
        const x = left + width * (i + 0.5) / 5;
        const blockWidth = width * 0.14;
        const height = rise * (0.3 + (i % 3) * 0.23);
        graphics.fillStyle(style.color, alpha * 0.5).fillRect(x - blockWidth / 2, floor - height, blockWidth, height);
        graphics.lineStyle(2, style.highlight, alpha).strokeRect(x - blockWidth / 2, floor - height, blockWidth, height);
        graphics.lineBetween(x - blockWidth / 2, floor - height * 0.65, x + blockWidth * 0.18, floor - height * 0.3);
      }
    } else if (element === "wind") {
      for (let i = 0; i < 3; i++) {
        const y = floor - rise * (0.17 + i * 0.23);
        graphics.lineStyle(3 - i * 0.5, i === 1 ? style.highlight : style.color, alpha).strokeEllipse(center, y, width * (1 - i * 0.2), 19 + i * 7);
      }
      graphics.fillStyle(style.highlight, alpha);
      for (let i = 0; i < 7; i++) {
        const t = (i / 7 + progress * 0.35) % 1;
        const x = facing === 1 ? left + width * t : right - width * t;
        graphics.fillEllipse(x, floor - rise * (0.24 + i % 3 * 0.21), 5, 2);
      }
    } else if (element === "lightning") {
      for (let i = 1; i <= 3; i++) {
        const x = left + width * i / 4;
        const side = (i === 2 ? -1 : 1) * width * 0.13;
        const y = floor - rise * (i === 2 ? 1 : 0.63);
        graphics.lineStyle(6, style.color, alpha * 0.45).lineBetween(x + side, y + rise * 0.27, x, floor - 3);
        graphics.lineStyle(2, style.highlight, alpha).lineBetween(x, y, x + side, y + rise * 0.27).lineBetween(x + side, y + rise * 0.27, x, floor - 3);
        graphics.fillStyle(style.color, alpha).fillCircle(x, floor - 3, 4);
      }
    } else if (element === "water") {
      for (let i = 0; i < 3; i++) {
        const y = floor - rise * (0.14 + i * 0.18);
        const wide = width * (1 - i * 0.23);
        graphics.fillStyle(style.color, alpha * 0.32).fillEllipse(center, y, wide, 25);
        graphics.lineStyle(3, style.highlight, alpha).strokeEllipse(center, y - 3, wide, 16);
        const crest = center + facing * wide * 0.17;
        graphics.lineBetween(crest, y - 10, crest + facing * wide * 0.19, y - 18);
      }
    } else {
      const y = floor - Math.min(rise * 0.45, 46);
      for (let i = 0; i < 5; i++) {
        const x = left + width * (i + 0.5) / 5;
        graphics.lineStyle(3, i % 2 ? style.highlight : style.color, alpha).strokeEllipse(x, y + i % 2 * 5, width * 0.23, 15);
      }
      graphics.lineStyle(2, style.highlight, alpha * 0.75).strokeEllipse(center, floor - 5, width, 15 + progress * 23);
    }
  }
}
