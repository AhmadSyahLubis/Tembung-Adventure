import { fighters } from "./data";
import { abilityIds, isAbility } from "./abilities";

export type FighterId = "raka" | "nala" | "bima" | "sari" | "fatih";
export type Move = "idle" | "walk" | "jump" | "crouch" | "guard" | "punch" | "kick" | "special1" | "special2" | "special3" | "ultimate" | "hurt" | "ko";
export type Controls = {
  move: number;
  jump?: boolean;
  crouch?: boolean;
  guard?: boolean;
  punch?: boolean;
  kick?: boolean;
  melee?: readonly ("punch" | "kick")[];
  special1?: boolean;
  special2?: boolean;
  special3?: boolean;
  ultimate?: boolean;
};
export type FightEvent = { type: "attack" | "hit" | "guard" | "jump" | "land" | "ko" | "round" | "shield" | "dash"; actor: 0 | 1; move?: Move };
export type FighterState = {
  id: FighterId; x: number; y: number; vy: number; hp: number; maxHp: number; meter: number;
  facing: 1 | -1; action: Move; actionTime: number; cooldowns: [number, number, number];
  guarding: boolean; crouching: boolean; stun: number; defenseTime: number;
  comboHits: number; comboWindow: number;
};
export type FightState = {
  fighters: [FighterState, FighterState]; stageIndex: number; round: number;
  score: [number, number]; timer: number; winner: 0 | 1 | null;
  suddenDeath: boolean; events: FightEvent[];
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function newFighter(id: FighterId, x: number): FighterState {
  return {
    id, x, y: 0, vy: 0, hp: fighters[id].hp, maxHp: fighters[id].hp, meter: 0,
    facing: x < 480 ? 1 : -1, action: "idle", actionTime: 0, cooldowns: [0, 0, 0],
    guarding: false, crouching: false, stun: 0, defenseTime: 0, comboHits: 0, comboWindow: 0,
  };
}

export function createFight(player: FighterId, opponent: FighterId, stageIndex: number): FightState {
  return {
    fighters: [newFighter(player, 280), newFighter(opponent, 680)], stageIndex,
    round: 1, score: [0, 0], timer: 90, winner: null, suddenDeath: false, events: [],
  };
}

function scoreRound(state: FightState, winner: 0 | 1): void {
  state.score[winner]++;
  state.events.push({ type: "round", actor: winner });
  if (state.score[winner] >= 2) {
    state.winner = winner;
    return;
  }
  state.round++;
  state.timer = 90;
  state.suddenDeath = false;
  state.fighters.forEach((fighter, index) => {
    fighter.x = index === 0 ? 280 : 680;
    fighter.y = 0;
    fighter.vy = 0;
    fighter.hp = fighter.maxHp;
    fighter.meter = Math.floor(fighter.meter / 2);
    fighter.action = "idle";
    fighter.actionTime = 0;
    fighter.cooldowns = [0, 0, 0];
    fighter.guarding = false;
    fighter.stun = 0;
    fighter.defenseTime = 0;
  });
}

function performAttack(state: FightState, actor: 0 | 1, move: Move): void {
  const attacker = state.fighters[actor];
  const defender = state.fighters[actor === 0 ? 1 : 0];
  const data = fighters[attacker.id];
  const def = isAbility(move) ? data[move] : null;
  const range = def?.range ?? (move === "kick" ? 92 : 74);
  let damage = def?.damage ?? (move === "kick" ? 10 : 6);
  const duration = def?.duration ?? (move === "kick" ? 0.43 : 0.29);
  attacker.action = move;
  attacker.actionTime = duration;
  state.events.push({ type: "attack", actor, move });

  if (isAbility(move) && move !== "ultimate") attacker.cooldowns[abilityIds.indexOf(move)] = data[move].cooldown;
  if (move === "ultimate") attacker.meter = 0;

  if (move === "special2") {
    if (attacker.id === "raka" || attacker.id === "sari") {
      attacker.x = clamp(attacker.x + attacker.facing * (attacker.id === "raka" ? 100 : 125), 70, 890);
      state.events.push({ type: "dash", actor, move });
    } else {
      attacker.defenseTime = attacker.id === "nala" ? 2 : 1.5;
      state.events.push({ type: "shield", actor, move });
    }
  }

  if (damage <= 0) return;
  if (Math.abs(attacker.x - defender.x) > range) return;
  if ((defender.x - attacker.x) * attacker.facing < -12) return;

  if (defender.guarding) {
    damage = Math.max(1, Math.ceil(damage * 0.12));
    defender.hp = Math.max(1, defender.hp - damage);
    attacker.meter = clamp(attacker.meter + 5, 0, 100);
    state.events.push({ type: "guard", actor: actor === 0 ? 1 : 0, move });
    return;
  }
  if (defender.id === "nala" && defender.defenseTime > 0 && range > 200) {
    defender.defenseTime = 0;
    state.events.push({ type: "shield", actor: actor === 0 ? 1 : 0, move });
    return;
  }
  if (defender.id === "bima" && defender.defenseTime > 0) {
    damage = Math.ceil(damage * 0.5);
    defender.defenseTime = 0;
  }
  defender.hp = Math.max(0, defender.hp - damage);
  defender.stun = move === "ultimate" && attacker.id === "sari" ? 0.45 : 0.18;
  defender.action = defender.hp === 0 ? "ko" : "hurt";
  defender.actionTime = defender.stun;
  defender.x = clamp(defender.x + attacker.facing * (move === "ultimate" ? 34 : 16), 70, 890);
  attacker.meter = clamp(attacker.meter + (move === "ultimate" ? 0 : 10), 0, 100);
  defender.meter = clamp(defender.meter + 7, 0, 100);
  attacker.comboHits = attacker.comboWindow > 0 ? attacker.comboHits + 1 : 1;
  attacker.comboWindow = 1.4;
  if (attacker.id === "raka" && attacker.comboHits === 3) attacker.meter = clamp(attacker.meter + 5, 0, 100);
  state.events.push({ type: "hit", actor: actor === 0 ? 1 : 0, move });
}

export function stepFight(state: FightState, dt: number, controls: [Controls, Controls]): void {
  state.events = [];
  if (state.winner !== null || dt <= 0) return;
  const elapsed = Math.max(0, dt);
  state.timer = Math.max(0, state.timer - elapsed);
  state.fighters.forEach((fighter, index) => {
    const input = controls[index];
    const rival = state.fighters[index === 0 ? 1 : 0];
    fighter.facing = fighter.x <= rival.x ? 1 : -1;
    fighter.actionTime = Math.max(0, fighter.actionTime - elapsed);
    fighter.stun = Math.max(0, fighter.stun - elapsed);
    fighter.defenseTime = Math.max(0, fighter.defenseTime - elapsed);
    fighter.comboWindow = Math.max(0, fighter.comboWindow - elapsed);
    fighter.cooldowns = fighter.cooldowns.map((time) => Math.max(0, time - elapsed)) as FighterState["cooldowns"];
    fighter.guarding = !!input.guard && fighter.stun === 0 && fighter.actionTime === 0 && fighter.y === 0;
    fighter.crouching = !!input.crouch && fighter.y === 0 && fighter.actionTime === 0;
    if (fighter.y > 0 || fighter.vy > 0) {
      fighter.y += fighter.vy * elapsed;
      fighter.vy -= 1350 * elapsed;
      if (fighter.y <= 0) {
        fighter.y = 0;
        fighter.vy = 0;
        state.events.push({ type: "land", actor: index as 0 | 1 });
      }
    } else if (input.jump && !fighter.guarding && fighter.stun === 0 && fighter.actionTime === 0) {
      fighter.vy = 530;
      fighter.y = 1;
      fighter.action = "jump";
      state.events.push({ type: "jump", actor: index as 0 | 1 });
    }
    if (fighter.stun > 0 || fighter.actionTime > 0 || fighter.guarding || fighter.crouching) return;
    const direction = clamp(input.move || 0, -1, 1);
    const nextX = clamp(fighter.x + direction * fighters[fighter.id].speed * elapsed, 70, 890);
    if (Math.abs(nextX - rival.x) >= 46 || Math.abs(fighter.x - rival.x) >= 46) fighter.x = nextX;
    fighter.action = fighter.y > 0 ? "jump" : direction !== 0 ? "walk" : "idle";
  });
  state.fighters.forEach((fighter, index) => {
    const input = controls[index];
    if (fighter.stun > 0 || fighter.actionTime > 0 || fighter.guarding) return;
    let move: Move | null = null;
    if (input.ultimate && fighter.meter >= 100) move = "ultimate";
    else if (input.special1 && fighter.cooldowns[0] === 0) move = "special1";
    else if (input.special2 && fighter.cooldowns[1] === 0) move = "special2";
    else if (input.special3 && fighter.cooldowns[2] === 0) move = "special3";
    else if (input.kick) move = "kick";
    else if (input.punch) move = "punch";
    if (move) performAttack(state, index as 0 | 1, move);
  });
  if (state.suddenDeath) {
    const firstHit = state.events.find((event) => event.type === "hit");
    if (firstHit) {
      scoreRound(state, firstHit.actor === 0 ? 1 : 0);
      return;
    }
  }
  const [a, b] = state.fighters;
  if (a.hp === 0 || b.hp === 0) {
    if (a.hp === 0 && b.hp === 0) {
      state.events.push({ type: "ko", actor: 0 }, { type: "ko", actor: 1 });
      scoreRound(state, a.meter >= b.meter ? 0 : 1);
    } else {
      const winner = a.hp > 0 ? 0 : 1;
      state.events.push({ type: "ko", actor: winner === 0 ? 1 : 0 });
      scoreRound(state, winner);
    }
    return;
  }
  if (state.timer === 0) {
    if (a.hp === b.hp && !state.suddenDeath) {
      state.suddenDeath = true;
      state.timer = 15;
    } else scoreRound(state, a.hp >= b.hp ? 0 : 1);
  }
}
