import type { Controls, FighterId, Move } from "./combat";
import { bosses, fighters } from "./data";
import { difficulties, type Difficulty } from "./difficulty";
import { alternateMeleeSide, bossKickStyle, bossMelee, canLinkMelee, crossedImpact, heroKickStyle, heroMelee, initialMeleeSides, isMeleeMove, isMeleeWindup, type KickStyle, type MeleeMove, type MeleeSide, type MeleeSides } from "./meleeMotion";
import { matchFinisher, meleeCombos, type MeleeCombo } from "./meleeCombo";
import { BOSS_GUARD_DURATION } from "./guardAnimation";
import { WALK_STEP_DISTANCE } from "./walkCycle";
import { abilityIds, bossSkills, isAbility, type AbilityCast, type AbilityId } from "./abilities";
import { ENEMY_LAND_TIME, enemyFallPose } from "./enemyDefeat";
import { BOCIL_STARTLE_TIME } from "./enemyPose";
import { HERO_DEFEAT_TIME } from "./heroDefeat";

export type EnemyAttackKind = "punch" | "kick" | "special";
export type BrawlEvent = { type: "attack" | "charge" | "hit" | "guard" | "jump" | "land" | "step" | "ko" | "shield" | "dash" | "wave" | "flee"; x: number; move?: Move; source: "hero" | "enemy"; kind?: EnemyKind; attackKind?: EnemyAttackKind; kickStyle?: KickStyle; meleeSide?: MeleeSide; finisher?: MeleeCombo; facing?: 1 | -1; radius?: number };
export type EnemyKind = "preman" | "bocil" | "boss";
type BufferedStrike = { move: MeleeMove; expiresAt: number };
type MeleeHistory = { moves: readonly MeleeMove[]; expiresAt: number };
export type BrawlHero = { id: FighterId; x: number; y: number; vy: number; hp: number; maxHp: number; meter: number; facing: 1 | -1; action: Move; actionTime: number; meleeSides: MeleeSides; strikeNumber: number; bufferedStrikes: readonly BufferedStrike[]; meleeHistory?: MeleeHistory; finisher?: MeleeCombo; completedFinisher?: { id: MeleeCombo; expiresAt: number }; cooldowns: [number, number, number]; cast?: AbilityCast; guarding: boolean; downTime: number; hitFlash: number; invulnerableTime: number; slowTime: number; pulseTime: number; landingTime: number; travelDistance: number };
export type BossCast = AbilityCast & { center: number; radius: number };
type BossCombo = { name: MeleeCombo; step: 0 | 1 | 2 };
export type BrawlEnemy = { id: number; kind: EnemyKind; name: string; x: number; hp: number; maxHp: number; facing: 1 | -1; action: "idle" | "walk" | "attack" | "guard" | "hurt" | "ko" | "flee"; actionTime: number; attackTimer: number; attackCount: number; attackKind: EnemyAttackKind; meleeSides: MeleeSides; strikeNumber: number; meleeCombo?: BossCombo; nextComboAt?: number; cast?: BossCast; walkDistance: number; downTime: number; fleeing: boolean; hitFlash: number };
export type BrawlState = { hero: BrawlHero; enemies: BrawlEnemy[]; difficulty: Difficulty; stageIndex: number; wave: number; phase: "playing" | "dialogue" | "victory" | "defeat"; events: BrawlEvent[]; elapsed: number; combo: number; score: number };

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const sign = (value: number): 1 | -1 => value < 0 ? -1 : 1;
const minionNames = ["Anak Peluit", "Penjaga Kanal", "Kroco Kabel", "Penagih Pasar", "Pengikut Gema"];
const BOSS_GUARD_TRIGGER_TIME = 0.64;
const HERO_BUFFER_WINDOW = 0.65;
const HERO_COMBO_WINDOW = 0.52;
const HERO_GRAVITY = 1250;
const bossComboByStage: readonly MeleeCombo[] = ["push", "sweep", "stagger", "push", "sweep"];

function spawnWave(state: BrawlState, wave: number) {
  const stage = state.stageIndex;
  const rules = difficulties[state.difficulty];
  state.wave = wave;
  if (wave === 4) {
    const hp = Math.round((70 + stage * 12) * rules.enemyHp);
    state.enemies = [{ id: wave * 10, kind: "boss", name: bosses[stage].name, x: 740, hp, maxHp: hp, facing: -1, action: "idle", actionTime: 0, attackTimer: 1.3, attackCount: 2, attackKind: "special", meleeSides: initialMeleeSides, strikeNumber: 0, nextComboAt: state.elapsed + 4, walkDistance: 0, downTime: 0, fleeing: false, hitFlash: 0 }];
  } else {
    state.enemies = Array.from({ length: wave === 3 ? 4 : 3 }, (_, index) => {
      const kind = wave === 2 ? index === 1 ? "bocil" : "preman" : index === (wave === 3 ? 3 : 2) ? "bocil" : "preman";
      const hp = kind === "bocil" ? 1 : Math.round((24 + stage * 4 + wave * 2) * rules.enemyHp);
      return { id: wave * 10 + index, kind, name: kind === "bocil" ? "Bocil Usil" : minionNames[stage], x: 565 + index * 105, hp, maxHp: hp, facing: -1 as const, action: "idle" as const, actionTime: 0, attackTimer: 1.3 + index * 0.45, attackCount: 0, attackKind: "punch" as const, meleeSides: initialMeleeSides, strikeNumber: 0, walkDistance: 0, downTime: 0, fleeing: false, hitFlash: 0 };
    });
  }
  state.events.push({ type: "wave", x: 480, source: "enemy" });
}

export function createBrawl(player: FighterId, stageIndex: number, difficulty: Difficulty = "normal"): BrawlState {
  const state: BrawlState = {
    hero: { id: player, x: 210, y: 0, vy: 0, hp: fighters[player].hp, maxHp: fighters[player].hp, meter: 0, facing: 1, action: "idle", actionTime: 0, meleeSides: initialMeleeSides, strikeNumber: 0, bufferedStrikes: [], cooldowns: [0, 0, 0], guarding: false, downTime: 0, hitFlash: 0, invulnerableTime: 0, slowTime: 0, pulseTime: 0, landingTime: 0, travelDistance: 0 },
    enemies: [], difficulty, stageIndex: clamp(stageIndex, 0, 4), wave: 1, phase: "playing", events: [], elapsed: 0, combo: 0, score: 0,
  };
  spawnWave(state, 1);
  return state;
}

export function advanceBrawl(state: BrawlState): void {
  if (state.phase !== "dialogue" || state.wave >= 4) return;
  state.events = [];
  clearMeleeInput(state.hero);
  state.hero.completedFinisher = undefined;
  spawnWave(state, state.wave + 1);
  state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + difficulties[state.difficulty].healBetweenWaves);
  state.phase = "playing";
}

export function clearMeleeInput(hero: BrawlHero) {
  hero.bufferedStrikes = [];
  hero.meleeHistory = undefined;
}

export function heroComboPreview({ hero, elapsed }: Pick<BrawlState, "hero" | "elapsed">) {
  const history = hero.meleeHistory;
  const windup = isMeleeMove(hero.action) && isMeleeWindup(heroMelee(hero.id, hero.action, hero.meleeSides[hero.action]), hero.actionTime) ? hero.action : undefined;
  const recent = history && history.expiresAt >= elapsed ? history.moves : [];
  const moves = windup && hero.finisher ? [...meleeCombos[hero.finisher].moves] : [...recent];
  if (windup && !hero.finisher) moves.push(windup);
  for (const strike of hero.bufferedStrikes) if (strike.expiresAt >= elapsed) moves.push(strike.move);
  const completed = hero.completedFinisher;
  return { moves, completed: completed && completed.expiresAt >= elapsed ? completed.id : undefined };
}

function attack(state: BrawlState, move: AbilityId | MeleeMove) {
  const hero = state.hero;
  const data = fighters[hero.id];
  const def = isAbility(move) ? data[move] : null;
  const melee = isMeleeMove(move);
  hero.finisher = undefined;
  if (melee) {
    hero.meleeSides = alternateMeleeSide(hero.meleeSides, move);
    hero.strikeNumber++;
    const history = hero.meleeHistory;
    if (history && history.expiresAt >= state.elapsed) hero.finisher = matchFinisher(history.moves, move);
  } else clearMeleeInput(hero);
  const duration = melee ? heroMelee(hero.id, move, hero.meleeSides[move]).duration : data[move].duration;
  const range = (def?.range ?? (move === "kick" ? 115 : 92)) + (hero.finisher ? meleeCombos[hero.finisher].reach : 0);
  const nearest = state.enemies.filter((enemy) => enemy.hp > 0 && !enemy.fleeing).sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0];
  if (nearest && Math.abs(nearest.x - hero.x) <= range + 40 && nearest.x !== hero.x) hero.facing = sign(nearest.x - hero.x);
  hero.action = move;
  hero.actionTime = duration;
  hero.cast = undefined;
  if (isAbility(move)) {
    hero.cast = { move, duration, windup: duration * (move === "ultimate" ? 0.39 : 0.28), released: false };
    if (move === "ultimate") hero.meter = 0;
    else hero.cooldowns[abilityIds.indexOf(move)] = data[move].cooldown;
  }
}

function resolveHeroAttack(state: BrawlState, move: Move) {
  const hero = state.hero;
  const def = isAbility(move) ? fighters[hero.id][move] : null;
  const finisher = isMeleeMove(move) ? hero.finisher : undefined;
  if (finisher) hero.completedFinisher = { id: finisher, expiresAt: state.elapsed + 1.25 };
  const combo = finisher ? meleeCombos[finisher] : undefined;
  const range = (def?.range ?? (move === "kick" ? 115 : 92)) + (combo?.reach ?? 0);
  const damage = (def?.damage ?? (move === "kick" ? 12 : 8)) + (combo?.damage ?? 0);
  const event: BrawlEvent = {
    type: "attack", x: hero.x, move, source: "hero", facing: hero.facing, radius: range,
    meleeSide: isMeleeMove(move) ? hero.meleeSides[move] : undefined,
    kickStyle: move === "kick" ? heroKickStyle(hero.id, hero.meleeSides.kick) : undefined,
    finisher,
  };
  state.events.push(event);
  if ((move === "special2" && hero.id === "raka") || (move === "special3" && hero.id === "bima")) {
    hero.x = clamp(hero.x + hero.facing * (hero.id === "raka" ? 45 : 32), 70, 890);
    state.events.push({ type: "dash", x: hero.x, source: "hero", move });
  }
  if (move === "special2" && damage === 0) {
    if (hero.id === "sari") {
      hero.x = clamp(hero.x + hero.facing * 115, 80, 880);
      hero.invulnerableTime = Math.max(hero.invulnerableTime, 0.3);
      state.events.push({ type: "dash", x: hero.x, source: "hero", move });
    } else {
      hero.hp = clamp(hero.hp + (hero.id === "bima" ? 7 : 5), 0, hero.maxHp);
      hero.invulnerableTime = Math.max(hero.invulnerableTime, hero.id === "nala" ? 0.85 : 0.45);
      state.events.push({ type: "shield", x: hero.x, source: "hero", move });
    }
  }
  if (damage === 0) return;
  const wind = hero.id === "fatih";
  const radial = move === "ultimate" || (move === "special3" && (hero.id === "raka" || hero.id === "nala" || wind)) || (wind && move === "special2");
  const candidates = state.enemies.filter((enemy) => enemy.hp > 0 && !enemy.fleeing && Math.abs(enemy.x - hero.x) <= range && (radial || (enemy.x - hero.x) * hero.facing >= -25));
  const singleTarget = (isMeleeMove(move) && !combo?.sweep) || (move === "special3" && hero.id === "sari");
  const targets = singleTarget ? candidates.sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x)).slice(0, 1) : candidates;
  if (move === "special3" && hero.id === "sari") {
    event.x = targets[0]?.x ?? clamp(hero.x + hero.facing * range * 0.6, 40, 920);
    event.radius = 74;
  }
  for (const enemy of targets) {
    if (enemy.kind === "bocil") {
      enemy.fleeing = true;
      enemy.action = "flee";
      enemy.actionTime = 0;
      enemy.facing = sign(enemy.x - hero.x);
      enemy.walkDistance = 0;
      enemy.hp = 0;
      state.events.push({ type: "flee", x: enemy.x, source: "enemy", kind: "bocil" });
      continue;
    }
    if (enemy.action === "guard" && enemy.actionTime > 0 && move !== "ultimate" && (hero.x - enemy.x) * enemy.facing >= 0) {
      if (def) enemy.hp = Math.max(1, enemy.hp - Math.max(1, Math.floor(damage / 4)));
      state.events.push({ type: "guard", x: enemy.x, source: "enemy", kind: "boss" });
      continue;
    }
    enemy.hp = Math.max(0, enemy.hp - damage);
    enemy.hitFlash = 0.17;
    if (!enemy.hp || !enemy.cast || move === "ultimate") {
      enemy.cast = undefined;
      enemy.meleeCombo = undefined;
      enemy.action = enemy.hp ? "hurt" : "ko";
      enemy.actionTime = enemy.hp ? (move === "special3" && hero.id === "sari" ? 0.72 : combo?.stagger ?? 0.22) : 0;
    }
    if (enemy.hp && combo?.push) enemy.x = clamp(enemy.x + hero.facing * combo.push, 40, 920);
    const windPush = wind && move === "special1" ? 35 : wind && move === "special2" ? 73 : 0;
    if (enemy.hp && (move === "special3" || windPush)) {
      const direction = sign(enemy.x - hero.x);
      if (move === "special3" && (hero.id === "nala" || wind)) enemy.x -= direction * Math.min(wind ? 92 : 64, Math.max(0, Math.abs(enemy.x - hero.x) - 45));
      const push = windPush || (hero.id === "raka" ? 38 : hero.id === "bima" ? 70 : 0);
      enemy.x = clamp(enemy.x + direction * push, 40, 920);
    }
    if (enemy.hp === 0) {
      enemy.downTime = 0.001; state.score += enemy.kind === "boss" ? 500 : 100;
      if (enemy.kind === "boss") hero.pulseTime = 0;
      state.events.push({ type: "ko", x: enemy.x, source: "enemy", kind: enemy.kind });
    }
    else state.events.push({ type: "hit", x: enemy.x, source: "enemy", kind: enemy.kind });
    if (move !== "ultimate") hero.meter = clamp(hero.meter + (enemy.kind === "boss" ? 9 : 12), 0, 100);
    state.combo++;
  }
}

function startBossCast(state: BrawlState, boss: BrawlEnemy, move: AbilityId) {
  const skill = bossSkills[state.stageIndex][move];
  const radius = skill.shape === "line" ? skill.reach / 2 : skill.reach;
  const center = skill.shape === "target" ? state.hero.x : skill.shape === "line" ? boss.x + boss.facing * radius : boss.x;
  const duration = skill.windup + (move === "ultimate" ? 0.65 : 0.42);
  boss.cast = { move, center, radius, windup: skill.windup, duration, released: false };
  boss.action = "attack";
  boss.actionTime = duration;
  boss.attackKind = "special";
  state.events.push({ type: "charge", x: center, move, source: "enemy", kind: "boss", radius });
}

function startBossMelee(state: BrawlState, boss: BrawlEnemy, move: MeleeMove) {
  boss.action = "attack";
  boss.attackKind = move;
  boss.meleeSides = alternateMeleeSide(boss.meleeSides, move);
  boss.strikeNumber++;
  boss.actionTime = bossMelee(state.stageIndex, move, boss.meleeSides[move]).duration;
}

function releaseBossCast(state: BrawlState, boss: BrawlEnemy, cast: BossCast) {
  const hero = state.hero;
  const skill = bossSkills[state.stageIndex][cast.move];
  const damageScale = difficulties[state.difficulty].enemyDamage;
  cast.released = true;
  state.events.push({ type: "attack", x: cast.center, move: cast.move, source: "enemy", kind: "boss", attackKind: "special", radius: cast.radius, facing: boss.facing });
  if (Math.abs(hero.x - cast.center) > cast.radius || hero.y >= 52 || hero.hp <= 0) return;
  const direction = sign(hero.x - boss.x);
  if (hero.invulnerableTime === 0) {
    if (skill.effect === "push") hero.x = clamp(hero.x + direction * skill.power, 70, 890);
    if (skill.effect === "pull") hero.x -= direction * Math.min(skill.power, Math.max(0, Math.abs(hero.x - boss.x) - 35));
    if (skill.effect === "slow") hero.slowTime = Math.max(hero.slowTime, skill.power);
    if (skill.effect === "drain") hero.meter = Math.max(0, hero.meter - skill.power);
    if (skill.effect === "echo") hero.pulseTime = skill.power;
  }
  if (hero.guarding) {
    if (skill.effect === "chip") hero.hp = Math.max(1, hero.hp - Math.round(skill.power * damageScale));
    state.events.push({ type: "guard", x: hero.x, source: "hero" });
  } else if (hero.invulnerableTime === 0) {
    clearMeleeInput(hero);
    hero.hp = Math.max(0, hero.hp - Math.round(skill.damage * damageScale));
    hero.action = hero.hp ? "hurt" : "ko";
    hero.cast = undefined;
    hero.actionTime = hero.hp ? (skill.effect === "stagger" ? skill.power : 0.26) : 0;
    hero.hitFlash = 0.24;
    hero.invulnerableTime = 0.5;
    if (!hero.hp) hero.downTime = 0.001;
    state.events.push({ type: hero.hp ? "hit" : "ko", x: hero.x, source: "hero", kind: "boss" });
  }
}

export function stepBrawl(state: BrawlState, dt: number, controls: Controls): void {
  state.events = [];
  if (state.phase !== "playing") return;
  const hero = state.hero;
  const rules = difficulties[state.difficulty];
  state.elapsed += dt;
  hero.cooldowns = hero.cooldowns.map((value) => Math.max(0, value - dt)) as BrawlHero["cooldowns"];
  hero.hitFlash = Math.max(0, hero.hitFlash - dt);
  hero.invulnerableTime = Math.max(0, hero.invulnerableTime - dt);
  hero.landingTime = Math.max(0, hero.landingTime - dt);
  hero.slowTime = Math.max(0, hero.slowTime - dt);
  const pulseBefore = hero.pulseTime;
  hero.pulseTime = Math.max(0, hero.pulseTime - dt);
  if (pulseBefore > 0.3 && hero.pulseTime <= 0.3 && !hero.guarding && hero.invulnerableTime === 0) {
    clearMeleeInput(hero);
    hero.hp = Math.max(0, hero.hp - Math.round(4 * rules.enemyDamage));
    hero.hitFlash = 0.2;
    hero.invulnerableTime = 0.4;
    state.events.push({ type: hero.hp ? "hit" : "ko", x: hero.x, source: "hero", kind: "boss" });
  }
  const previousActionTime = hero.actionTime;
  hero.actionTime = Math.max(0, hero.actionTime - dt);
  if (hero.hp <= 0) {
    clearMeleeInput(hero);
    hero.action = "ko";
    if (hero.y > 0) {
      hero.vy = Math.min(0, hero.vy) - HERO_GRAVITY * dt;
      hero.y = Math.max(0, hero.y + hero.vy * dt);
      if (hero.y === 0) hero.vy = 0;
    }
    hero.downTime += dt;
    if (hero.downTime >= HERO_DEFEAT_TIME) state.phase = "defeat";
    return;
  }
  if (hero.cast && hero.action === hero.cast.move && !hero.cast.released && hero.actionTime <= hero.cast.duration - hero.cast.windup) {
    hero.cast.released = true;
    resolveHeroAttack(state, hero.cast.move);
  }
  const currentMelee = isMeleeMove(hero.action) ? heroMelee(hero.id, hero.action, hero.meleeSides[hero.action]) : undefined;
  if (isMeleeMove(hero.action) && currentMelee && crossedImpact(currentMelee, previousActionTime, hero.actionTime)) {
    resolveHeroAttack(state, hero.action);
    const previous = hero.meleeHistory;
    const last = previous && previous.expiresAt >= state.elapsed ? previous.moves.slice(-1) : [];
    hero.meleeHistory = hero.finisher ? undefined : { moves: [...last, hero.action], expiresAt: state.elapsed + HERO_COMBO_WINDOW };
  }
  if (controls.guard) clearMeleeInput(hero);
  else if (currentMelee || hero.actionTime === 0) {
    const fresh = controls.melee ?? (controls.kick ? ["kick"] : controls.punch ? ["punch"] : []);
    hero.bufferedStrikes = [
      ...hero.bufferedStrikes.filter((strike) => strike.expiresAt >= state.elapsed),
      ...fresh.slice(0, 3).map((move) => ({ move, expiresAt: state.elapsed + HERO_BUFFER_WINDOW })),
    ].slice(0, 3);
  }
  if (!hero.actionTime || !isAbility(hero.action)) hero.cast = undefined;
  hero.guarding = !!controls.guard && hero.y === 0 && hero.actionTime === 0;
  if (hero.y > 0 || hero.vy > 0) {
    hero.y = Math.max(0, hero.y + hero.vy * dt);
    hero.vy -= HERO_GRAVITY * dt;
    if (hero.y === 0) { hero.vy = 0; hero.landingTime = 0.16; state.events.push({ type: "land", x: hero.x, source: "hero" }); }
  }
  if (controls.jump && hero.y === 0 && hero.actionTime === 0) { hero.vy = 450; hero.y = 0.01; hero.action = "jump"; state.events.push({ type: "jump", x: hero.x, source: "hero" }); }
  if (hero.actionTime === 0 && !hero.guarding) {
    const move = controls.ultimate && hero.meter >= 100 ? "ultimate"
      : controls.special1 && hero.cooldowns[0] === 0 ? "special1"
      : controls.special2 && hero.cooldowns[1] === 0 ? "special2"
      : controls.special3 && hero.cooldowns[2] === 0 ? "special3"
      : hero.bufferedStrikes[0]?.move;
    if (move && isMeleeMove(move)) hero.bufferedStrikes = hero.bufferedStrikes.slice(1);
    if (move) attack(state, move);
    else if (controls.crouch && hero.y === 0) hero.action = "crouch";
    else {
      const speed = fighters[hero.id].speed * (hero.slowTime > 0 ? 0.55 : 1);
      const previousX = hero.x;
      hero.x = clamp(hero.x + controls.move * speed * dt, 70, 890);
      if (controls.move && hero.y === 0) {
        const previousStep = Math.floor(hero.travelDistance / WALK_STEP_DISTANCE);
        hero.travelDistance += Math.abs(hero.x - previousX);
        if (Math.floor(hero.travelDistance / WALK_STEP_DISTANCE) > previousStep) state.events.push({ type: "step", x: hero.x, source: "hero" });
      }
      if (controls.move) hero.facing = sign(controls.move);
      hero.action = hero.y > 0 ? "jump" : hero.x !== previousX ? "walk" : "idle";
    }
  } else if (hero.guarding) hero.action = "guard";
  else if (!controls.guard && currentMelee && canLinkMelee(currentMelee, hero.actionTime) && hero.bufferedStrikes.length) {
    const [next, ...rest] = hero.bufferedStrikes;
    hero.bufferedStrikes = rest;
    attack(state, next.move);
  }

  for (const enemy of state.enemies) {
    enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
    if (enemy.fleeing) {
      enemy.actionTime += dt;
      const runningTime = clamp(enemy.actionTime - BOCIL_STARTLE_TIME, 0, dt);
      const previousX = enemy.x;
      enemy.x = clamp(enemy.x + enemy.facing * 290 * runningTime, 0, 980);
      enemy.walkDistance += Math.abs(enemy.x - previousX);
      continue;
    }
    const previousEnemyActionTime = enemy.actionTime;
    enemy.actionTime = Math.max(0, enemy.actionTime - dt);
    if (enemy.hp <= 0) {
      const previousDownTime = enemy.downTime;
      enemy.downTime += dt;
      enemy.action = "ko";
      enemy.cast = undefined;
      if (enemy.kind !== "bocil" && previousDownTime < ENEMY_LAND_TIME[enemy.kind] && enemy.downTime >= ENEMY_LAND_TIME[enemy.kind]) {
        const landed = enemyFallPose(enemy.kind, enemy.downTime, enemy.x, enemy.facing);
        state.events.push({ type: "land", x: landed.x, source: "enemy", kind: enemy.kind });
      }
      continue;
    }
    if (enemy.cast) {
      if (!enemy.cast.released && enemy.actionTime <= enemy.cast.duration - enemy.cast.windup) releaseBossCast(state, enemy, enemy.cast);
      if (enemy.actionTime > 0) continue;
      enemy.cast = undefined;
    }
    if (enemy.kind === "boss" && enemy.action === "attack" && isMeleeMove(enemy.attackKind)) {
      const move = enemy.attackKind;
      const motion = bossMelee(state.stageIndex, move, enemy.meleeSides[move]);
      const sequence = enemy.meleeCombo;
      const finisher = sequence?.step === 2 ? sequence.name : undefined;
      const reach = (hero.x - enemy.x) * enemy.facing;
      if (crossedImpact(motion, previousEnemyActionTime, enemy.actionTime)) {
        state.events.push({
          type: "attack", x: enemy.x, source: "enemy", kind: "boss", attackKind: move, move, facing: enemy.facing,
          meleeSide: enemy.meleeSides[move], finisher,
          kickStyle: move === "kick" ? bossKickStyle(state.stageIndex, enemy.meleeSides.kick) : undefined,
        });
        if (reach >= -12 && reach <= 128 + (finisher ? meleeCombos[finisher].reach : 0)) resolveEnemyMelee(state, enemy);
      }
      if (sequence && sequence.step < 2 && canLinkMelee(motion, enemy.actionTime)) {
        if (hero.hp > 0 && reach >= -12 && reach <= 128) {
          const step = sequence.step === 0 ? 1 : 2;
          enemy.meleeCombo = { name: sequence.name, step };
          startBossMelee(state, enemy, meleeCombos[sequence.name].moves[step]);
          continue;
        }
        enemy.meleeCombo = undefined;
      }
    }
    if (enemy.actionTime > 0) continue;
    enemy.meleeCombo = undefined;
    const distance = Math.abs(hero.x - enemy.x);
    enemy.facing = sign(hero.x - enemy.x);
    const previousAttackTimer = enemy.attackTimer;
    enemy.attackTimer -= dt;
    if (enemy.kind === "boss" && distance <= 128 && enemy.attackCount % 4 === 0 && previousAttackTimer > BOSS_GUARD_TRIGGER_TIME && enemy.attackTimer <= BOSS_GUARD_TRIGGER_TIME) {
      enemy.action = "guard";
      enemy.actionTime = BOSS_GUARD_DURATION;
      continue;
    }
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
        enemy.attackTimer = enemy.kind === "boss" ? (1.7 - state.stageIndex * 0.05) * rules.bossDelay : 2.5;
        const move = enemy.kind === "boss" ? rules.bossMoves[enemy.attackCount % rules.bossMoves.length] : (["punch", "kick", "special"] as const)[enemy.attackCount % 3];
        enemy.attackCount++;
        if (isAbility(move)) {
          startBossCast(state, enemy, move);
          continue;
        }
        enemy.action = "attack";
        enemy.attackKind = move;
        if (enemy.kind === "boss" && isMeleeMove(move)) {
          const name = bossComboByStage[state.stageIndex];
          if (move === meleeCombos[name].moves[0] && state.elapsed >= (enemy.nextComboAt ?? Infinity)) {
            enemy.meleeCombo = { name, step: 0 };
            enemy.nextComboAt = state.elapsed + 10 * rules.bossDelay;
          }
          startBossMelee(state, enemy, move);
          continue;
        }
        enemy.actionTime = 0.42;
        state.events.push({ type: "attack", x: enemy.x, source: "enemy", kind: enemy.kind, attackKind: enemy.attackKind });
        if (enemy.attackKind === "special") {
          if (state.stageIndex === 0) hero.x = clamp(hero.x + enemy.facing * 24, 70, 890);
          if (state.stageIndex === 1) hero.slowTime = 0.7;
          if (state.stageIndex === 2) hero.meter = Math.max(0, hero.meter - 8);
          if (state.stageIndex === 3 && hero.guarding) hero.hp = Math.max(1, hero.hp - 1);
          if (state.stageIndex === 4) hero.pulseTime = 0.55;
        }
        resolveEnemyMelee(state, enemy);
      }
    }
  }
  if (state.enemies.every((enemy) => enemy.hp <= 0) && state.enemies.every((enemy) => enemy.fleeing ? enemy.actionTime >= 0.8 : enemy.downTime >= 0.85)) {
    if (state.wave === 4) state.phase = "victory";
    else state.phase = "dialogue";
  }
}

function resolveEnemyMelee(state: BrawlState, enemy: BrawlEnemy) {
  const hero = state.hero;
  if (hero.hp <= 0) return;
  if (hero.guarding) {
    state.events.push({ type: "guard", x: hero.x, source: "hero" });
    return;
  }
  if (hero.y >= 40 || hero.invulnerableTime > 0) return;

  const sequence = enemy.meleeCombo;
  const finisher = sequence?.step === 2 ? meleeCombos[sequence.name] : undefined;
  const damage = enemy.kind === "boss" ? 7 + state.stageIndex : enemy.attackKind === "kick" ? 5 : 4;
  const strength = finisher ? 1.15 : sequence ? 0.62 : 1;
  hero.hp = Math.max(0, hero.hp - Math.round(damage * strength * difficulties[state.difficulty].enemyDamage));
  clearMeleeInput(hero);
  hero.hitFlash = 0.24;
  hero.invulnerableTime = sequence && !finisher ? 0.15 : 0.5;
  hero.action = hero.hp ? "hurt" : "ko";
  hero.cast = undefined;
  hero.actionTime = hero.hp ? (finisher?.stagger ?? (sequence ? 0.11 : 0.22)) : 0;
  if (hero.hp && finisher?.push) hero.x = clamp(hero.x + enemy.facing * finisher.push, 70, 890);
  if (!hero.hp) hero.downTime = 0.001;
  state.events.push({ type: hero.hp ? "hit" : "ko", x: hero.x, source: "hero" });
}
