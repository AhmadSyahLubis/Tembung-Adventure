import type { Controls, FighterId, Move } from "./combat";
import { bosses, fighters } from "./data";

export type EnemyAttackKind = "punch" | "kick" | "special";
export type BrawlEvent = { type: "attack" | "hit" | "guard" | "jump" | "land" | "step" | "ko" | "shield" | "dash" | "wave" | "flee" | "drop" | "pickup" | "weapon_break"; x: number; move?: Move; source: "hero" | "enemy"; kind?: EnemyKind; weapon?: WeaponKind; attackKind?: EnemyAttackKind };
export type EnemyKind = "preman" | "bocil" | "boss";
export type WeaponKind = "golok" | "pentungan";
export type WeaponDrop = { id: number; kind: WeaponKind; x: number; life: number };
export type BrawlHero = { id: FighterId; x: number; y: number; vy: number; hp: number; maxHp: number; meter: number; facing: 1 | -1; action: Move; actionTime: number; cooldowns: [number, number]; guarding: boolean; downTime: number; hitFlash: number; invulnerableTime: number; slowTime: number; pulseTime: number; landingTime: number; travelDistance: number; weapon: WeaponKind | null; swingWeapon: WeaponKind | null; weaponUses: number };
export type BrawlEnemy = { id: number; kind: EnemyKind; name: string; x: number; hp: number; maxHp: number; facing: 1 | -1; action: "idle" | "walk" | "attack" | "hurt" | "ko" | "flee"; actionTime: number; attackTimer: number; attackCount: number; attackKind: EnemyAttackKind; walkDistance: number; downTime: number; fleeing: boolean; hitFlash: number };
export type BrawlState = { hero: BrawlHero; enemies: BrawlEnemy[]; drops: WeaponDrop[]; stageIndex: number; wave: number; phase: "playing" | "dialogue" | "victory" | "defeat"; events: BrawlEvent[]; elapsed: number; combo: number; score: number };

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const sign = (value: number): 1 | -1 => value < 0 ? -1 : 1;
const minionNames = ["Anak Peluit", "Penjaga Kanal", "Kroco Kabel", "Penagih Pasar", "Pengikut Gema"];

function spawnWave(state: BrawlState, wave: number) {
  const stage = state.stageIndex;
  state.wave = wave;
  if (wave === 4) {
    state.enemies = [{ id: wave * 10, kind: "boss", name: bosses[stage].name, x: 740, hp: 55 + stage * 10, maxHp: 55 + stage * 10, facing: -1, action: "idle", actionTime: 0, attackTimer: 1.3, attackCount: 2, attackKind: "special", walkDistance: 0, downTime: 0, fleeing: false, hitFlash: 0 }];
  } else {
    state.enemies = Array.from({ length: wave === 3 ? 4 : 3 }, (_, index) => {
      const kind = wave === 2 ? index === 1 ? "bocil" : "preman" : index === (wave === 3 ? 3 : 2) ? "bocil" : "preman";
      const hp = kind === "bocil" ? 1 : 19 + stage * 3 + wave * 2;
      return { id: wave * 10 + index, kind, name: kind === "bocil" ? "Bocil Usil" : minionNames[stage], x: 565 + index * 105, hp, maxHp: hp, facing: -1 as const, action: "idle" as const, actionTime: 0, attackTimer: 1.3 + index * 0.45, attackCount: 0, attackKind: "punch" as const, walkDistance: 0, downTime: 0, fleeing: false, hitFlash: 0 };
    });
  }
  state.events.push({ type: "wave", x: 480, source: "enemy" });
}

export function createBrawl(player: FighterId, stageIndex: number, weapon: WeaponKind | null = null): BrawlState {
  const state: BrawlState = {
    hero: { id: player, x: 210, y: 0, vy: 0, hp: fighters[player].hp, maxHp: fighters[player].hp, meter: 0, facing: 1, action: "idle", actionTime: 0, cooldowns: [0, 0], guarding: false, downTime: 0, hitFlash: 0, invulnerableTime: 0, slowTime: 0, pulseTime: 0, landingTime: 0, travelDistance: 0, weapon, swingWeapon: null, weaponUses: weapon ? 6 : 0 },
    enemies: [], drops: [], stageIndex: clamp(stageIndex, 0, 4), wave: 1, phase: "playing", events: [], elapsed: 0, combo: 0, score: 0,
  };
  spawnWave(state, 1);
  return state;
}

export function advanceBrawl(state: BrawlState): void {
  if (state.phase !== "dialogue" || state.wave >= 4) return;
  state.events = [];
  spawnWave(state, state.wave + 1);
  state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + 18);
  state.phase = "playing";
}

function attack(state: BrawlState, move: Move, random: () => number) {
  const hero = state.hero;
  const data = fighters[hero.id];
  const def = move === "special1" ? data.special1 : move === "special2" ? data.special2 : move === "ultimate" ? data.ultimate : null;
  const duration = def?.duration ?? (move === "kick" ? 0.4 : 0.27);
  const armed = move === "punch" && hero.weapon !== null;
  const range = (def?.range ?? (move === "kick" ? 115 : 92)) + (armed ? hero.weapon === "golok" ? 45 : 25 : 0);
  const damage = (def?.damage ?? (move === "kick" ? 12 : 8)) + (armed ? hero.weapon === "golok" ? 9 : 6 : 0);
  const nearest = state.enemies.filter((enemy) => enemy.hp > 0 && !enemy.fleeing).sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0];
  if (nearest && Math.abs(nearest.x - hero.x) <= range + 40 && nearest.x !== hero.x) hero.facing = sign(nearest.x - hero.x);
  hero.action = move;
  hero.actionTime = duration;
  state.events.push({ type: "attack", x: hero.x, move, source: "hero", weapon: armed ? hero.weapon! : undefined });
  if (armed) {
    hero.swingWeapon = hero.weapon;
    hero.weaponUses--;
    if (hero.weaponUses === 0) { state.events.push({ type: "weapon_break", x: hero.x, source: "hero", weapon: hero.weapon! }); hero.weapon = null; }
  }
  if (move === "special1") hero.cooldowns[0] = data.special1.cooldown;
  if (move === "special2") hero.cooldowns[1] = data.special2.cooldown;
  if (move === "ultimate") hero.meter = 0;
  if (move === "special2" && damage === 0) {
    if (hero.id === "sari") { hero.x = clamp(hero.x + hero.facing * 115, 80, 880); state.events.push({ type: "dash", x: hero.x, source: "hero", move }); }
    else { hero.hp = clamp(hero.hp + (hero.id === "bima" ? 7 : 5), 0, hero.maxHp); state.events.push({ type: "shield", x: hero.x, source: "hero", move }); }
  }
  if (damage === 0) return;
  const candidates = state.enemies.filter((enemy) => enemy.hp > 0 && !enemy.fleeing && Math.abs(enemy.x - hero.x) <= range && (move === "ultimate" || (enemy.x - hero.x) * hero.facing >= -25));
  const targets = move === "punch" || move === "kick" ? candidates.sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x)).slice(0, 1) : candidates;
  for (const enemy of targets) {
    if (enemy.kind === "bocil") {
      enemy.fleeing = true;
      enemy.action = "flee";
      enemy.actionTime = 0;
      enemy.hp = 0;
      state.events.push({ type: "flee", x: enemy.x, source: "enemy", kind: "bocil" });
      continue;
    }
    enemy.hp = Math.max(0, enemy.hp - damage);
    enemy.hitFlash = 0.17;
    enemy.action = enemy.hp ? "hurt" : "ko";
    enemy.actionTime = enemy.hp ? 0.22 : 0;
    if (enemy.hp === 0) {
      enemy.downTime = 0.001; state.score += enemy.kind === "boss" ? 500 : 100;
      state.events.push({ type: "ko", x: enemy.x, source: "enemy", kind: enemy.kind });
      if (enemy.kind === "boss" || random() < 0.35) {
        const kind: WeaponKind = random() < 0.5 ? "pentungan" : "golok";
        state.drops.push({ id: enemy.id, kind, x: enemy.kind === "boss" ? hero.x + hero.facing * 35 : enemy.x, life: 12 });
        state.events.push({ type: "drop", x: enemy.x, source: "enemy", kind: enemy.kind, weapon: kind });
      }
    }
    else state.events.push({ type: "hit", x: enemy.x, source: "enemy", kind: enemy.kind });
    hero.meter = clamp(hero.meter + (enemy.kind === "boss" ? 9 : 12), 0, 100);
    state.combo++;
  }
}

export function stepBrawl(state: BrawlState, dt: number, controls: Controls, random: () => number = Math.random): void {
  state.events = [];
  if (state.phase !== "playing") return;
  const hero = state.hero;
  state.elapsed += dt;
  state.drops = state.drops.filter((drop) => {
    drop.life -= dt;
    if (drop.life <= 0) return false;
    if (Math.abs(drop.x - hero.x) <= 42 && hero.hp > 0) {
      hero.weapon = drop.kind; hero.swingWeapon = null; hero.weaponUses = 6;
      state.events.push({ type: "pickup", x: hero.x, source: "hero", weapon: drop.kind });
      return false;
    }
    return true;
  });
  hero.cooldowns = hero.cooldowns.map((value) => Math.max(0, value - dt)) as [number, number];
  hero.hitFlash = Math.max(0, hero.hitFlash - dt);
  hero.invulnerableTime = Math.max(0, hero.invulnerableTime - dt);
  hero.landingTime = Math.max(0, hero.landingTime - dt);
  hero.slowTime = Math.max(0, hero.slowTime - dt);
  const pulseBefore = hero.pulseTime;
  hero.pulseTime = Math.max(0, hero.pulseTime - dt);
  if (pulseBefore > 0.3 && hero.pulseTime <= 0.3 && !hero.guarding && hero.invulnerableTime === 0) {
    hero.hp = Math.max(0, hero.hp - 4);
    hero.hitFlash = 0.2;
    hero.invulnerableTime = 0.4;
    state.events.push({ type: "hit", x: hero.x, source: "hero", kind: "boss" });
  }
  hero.actionTime = Math.max(0, hero.actionTime - dt);
  if (hero.actionTime === 0) hero.swingWeapon = null;
  if (hero.hp <= 0) {
    hero.action = "ko";
    hero.downTime += dt;
    if (hero.downTime >= 0.9) state.phase = "defeat";
    return;
  }
  hero.guarding = !!controls.guard && hero.y === 0 && hero.actionTime === 0;
  if (hero.y > 0 || hero.vy > 0) {
    hero.y = Math.max(0, hero.y + hero.vy * dt);
    hero.vy -= 1250 * dt;
    if (hero.y === 0) { hero.vy = 0; hero.landingTime = 0.16; state.events.push({ type: "land", x: hero.x, source: "hero" }); }
  }
  if (controls.jump && hero.y === 0 && hero.actionTime === 0) { hero.vy = 450; hero.y = 0.01; hero.action = "jump"; state.events.push({ type: "jump", x: hero.x, source: "hero" }); }
  if (hero.actionTime === 0 && !hero.guarding) {
    const move = controls.ultimate && hero.meter >= 100 ? "ultimate" : controls.special1 && hero.cooldowns[0] === 0 ? "special1" : controls.special2 && hero.cooldowns[1] === 0 ? "special2" : controls.kick ? "kick" : controls.punch ? "punch" : null;
    if (move) attack(state, move, random);
    else {
      const speed = fighters[hero.id].speed * (hero.slowTime > 0 ? 0.55 : 1);
      const previousX = hero.x;
      hero.x = clamp(hero.x + controls.move * speed * dt, 70, 890);
      if (controls.move && hero.y === 0) {
        const previousStep = Math.floor(hero.travelDistance / 55);
        hero.travelDistance += Math.abs(hero.x - previousX);
        if (Math.floor(hero.travelDistance / 55) > previousStep) state.events.push({ type: "step", x: hero.x, source: "hero" });
      }
      if (controls.move) hero.facing = sign(controls.move);
      hero.action = hero.y > 0 ? "jump" : controls.move ? "walk" : hero.guarding ? "guard" : "idle";
    }
  } else if (hero.guarding) hero.action = "guard";

  for (const enemy of state.enemies) {
    enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
    enemy.actionTime = Math.max(0, enemy.actionTime - dt);
    if (enemy.fleeing) { enemy.actionTime += dt * 2; enemy.x = clamp(enemy.x + sign(enemy.x - hero.x) * 290 * dt, 0, 980); continue; }
    if (enemy.hp <= 0) { enemy.downTime += dt; enemy.action = "ko"; continue; }
    if (enemy.actionTime > 0) continue;
    const distance = Math.abs(hero.x - enemy.x);
    enemy.facing = sign(hero.x - enemy.x);
    enemy.attackTimer -= dt;
    if (enemy.kind === "bocil") {
      enemy.action = "walk";
      const previousX = enemy.x;
      enemy.x = clamp(enemy.x + enemy.facing * 95 * dt, 40, 920);
      enemy.walkDistance += Math.abs(enemy.x - previousX);
      if (distance < 105 && enemy.attackTimer <= 0) {
        enemy.attackTimer = 3.5;
        enemy.action = "attack";
        enemy.actionTime = 0.38;
        enemy.attackKind = "special";
        hero.meter = Math.max(0, hero.meter - (9 + state.stageIndex * 2));
        state.events.push({ type: "attack", x: enemy.x, source: "enemy", kind: "bocil", attackKind: "special" });
      }
    } else if (distance > (enemy.kind === "boss" ? 128 : 74)) {
      enemy.action = "walk";
      const previousX = enemy.x;
      enemy.x = clamp(enemy.x + enemy.facing * (enemy.kind === "boss" ? 76 : 105) * dt, 40, 920);
      enemy.walkDistance += Math.abs(enemy.x - previousX);
    } else {
      enemy.action = "idle";
      if (enemy.attackTimer <= 0) {
        enemy.attackTimer = enemy.kind === "boss" ? 1.7 - state.stageIndex * 0.05 : 2.5;
        enemy.action = "attack";
        enemy.actionTime = 0.42;
        enemy.attackKind = (["punch", "kick", "special"] as const)[enemy.attackCount % 3];
        enemy.attackCount++;
        state.events.push({ type: "attack", x: enemy.x, source: "enemy", kind: enemy.kind, attackKind: enemy.attackKind });
        if (enemy.attackKind === "special") {
          const power = enemy.kind === "boss";
          if (state.stageIndex === 0) hero.x = clamp(hero.x + enemy.facing * (power ? 52 : 24), 70, 890);
          if (state.stageIndex === 1) hero.slowTime = power ? 1.7 : 0.7;
          if (state.stageIndex === 2) hero.meter = Math.max(0, hero.meter - (power ? 22 : 8));
          if (state.stageIndex === 3 && hero.guarding) hero.hp = Math.max(1, hero.hp - (power ? 3 : 1));
          if (state.stageIndex === 4) hero.pulseTime = power ? 1.05 : 0.55;
        }
        if (hero.guarding) state.events.push({ type: "guard", x: hero.x, source: "hero" });
        else if (hero.y < 40 && hero.invulnerableTime === 0) {
          hero.hp = Math.max(0, hero.hp - (enemy.kind === "boss" ? 7 + state.stageIndex : enemy.attackKind === "kick" ? 5 : 4));
          hero.hitFlash = 0.24;
          hero.invulnerableTime = 0.5;
          hero.action = hero.hp ? "hurt" : "ko";
          hero.actionTime = hero.hp ? 0.22 : 0;
          if (!hero.hp) { hero.downTime = 0.001; state.events.push({ type: "ko", x: hero.x, source: "hero" }); }
          else state.events.push({ type: "hit", x: hero.x, source: "hero" });
        }
      }
    }
  }
  if (state.enemies.every((enemy) => enemy.hp <= 0) && state.enemies.every((enemy) => enemy.fleeing ? enemy.actionTime >= 0.8 : enemy.downTime >= 0.85)) {
    if (state.wave === 4) state.phase = "victory";
    else state.phase = "dialogue";
  }
}
