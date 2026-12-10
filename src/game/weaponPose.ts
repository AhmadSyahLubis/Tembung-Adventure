import type { BrawlHero, WeaponKind } from "./brawl";
import type { Pose } from "./spritePose";

export type WeaponHandPose = { kind: WeaponKind; x: number; y: number; rotation: number };

export function weaponHandPose(hero: BrawlHero, pose: Pose): WeaponHandPose | null {
  const kind = hero.weapon ?? hero.swingWeapon;
  if (!kind || pose === "ko") return null;
  const broad = hero.id === "bima" ? 7 : hero.id === "sari" ? 5 : hero.id === "nala" ? 3 : 0;
  const step = Math.sin(hero.travelDistance / 35 * Math.PI);
  const punching = pose === "punch" && hero.action === "punch";
  const progress = punching ? Math.max(0, Math.min(1, 1 - hero.actionTime / 0.27)) : 0;
  const offsetX = punching ? 63 + broad : pose === "kick" ? 28 + broad : pose === "jump" ? 39 + broad : 41 + broad + (pose === "walk" || pose === "walk2" ? step * 2 : 0);
  const offsetY = punching ? -128 : pose === "jump" ? -118 : pose === "kick" ? -107 : -112 + (pose === "walk" || pose === "walk2" ? Math.abs(step) * 3 : 0);
  const angle = punching ? -0.45 + Math.sin(progress * Math.PI) * 1.05 : pose === "kick" ? -0.3 : -0.2 + (pose === "walk" || pose === "walk2" ? step * 0.08 : 0);
  return { kind, x: hero.x + hero.facing * offsetX, y: 458 - hero.y + offsetY, rotation: hero.facing * angle };
}
