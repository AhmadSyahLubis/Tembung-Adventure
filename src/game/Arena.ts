import * as Phaser from "phaser";
import type { Controls, FighterId } from "./combat";
import { advanceBrawl, clearMeleeInput, createBrawl, stepBrawl, type BrawlEnemy, type BrawlEvent, type BrawlState } from "./brawl";
import { meleeCombos } from "./meleeCombo";
import { bosses, fighters, stages } from "./data";
import type { Difficulty } from "./difficulty";
import { BOCIL_STARTLE_TIME, enemyPose } from "./enemyPose";
import { fighterAssetId, poseAsset } from "./FighterView";
import { poseForMotion } from "./spritePose";
import { WALK_BASELINE, WALK_FRAME_SIZE, walkFrame } from "./walkCycle";
import { MELEE_ART_HEIGHT, MELEE_BASELINE, MELEE_CELL_SIZE, MELEE_REAR_CELL_WIDTH, bossMelee, heroMelee, isMeleeMove, meleeAtlasFrame } from "./meleeMotion";
import { GUARD_ART_HEIGHT, GUARD_BASELINE, GUARD_CELL_SIZE, GUARD_TRANSITION, bossGuardFrame, guardFrame } from "./guardAnimation";
import { ABILITY_ART_HEIGHT, abilityFrame, bossSkills, isAbility } from "./abilities";
import { ARENA_FLOOR, ARENA_HEIGHT, ARENA_WIDTH, arenaViewport } from "./arenaViewport";
import { EFFECT_BASELINE, EFFECT_CELL_SIZE, abilityEffect } from "./abilityEffects";
import { ENEMY_FALL_ART_HEIGHT, ENEMY_FALL_BASELINE, ENEMY_FALL_CELL_SIZE, bossDefeatArt, enemyFallPose } from "./enemyDefeat";
import { HERO_FALL_ART_HEIGHT, HERO_FALL_BASELINE, HERO_FALL_CELL_HEIGHT, HERO_FALL_CELL_WIDTH, heroFallPose } from "./heroDefeat";

export type ArenaOptions = {
  player: FighterId; stageIndex: number; difficulty: Difficulty; getControls: () => Controls; isPaused: () => boolean; getContinueToken: () => number;
  onSnapshot: (state: BrawlState) => void; onEvent: (event: BrawlEvent, fighter: FighterId) => void; onFinish: (won: boolean) => void;
};
type EnemyView = { image: Phaser.GameObjects.Image; shadow: Phaser.GameObjects.Ellipse; bar: Phaser.GameObjects.Graphics; previous?: Phaser.GameObjects.Image; fade: number; strikeNumber: number };
const STRIKE_BLEND_TIME = 0.065;

function copyPose(source: Phaser.GameObjects.Image, target: Phaser.GameObjects.Image) {
  target.setTexture(source.texture.key, source.frame.name)
    .setOrigin(source.originX, source.originY)
    .setScale(source.scaleX, source.scaleY)
    .setFlipX(source.flipX)
    .setRotation(source.rotation);
}

export class Arena extends Phaser.Scene {
  private options: ArenaOptions;
  private brawl: BrawlState;
  private hero!: Phaser.GameObjects.Image;
  private heroPrevious!: Phaser.GameObjects.Image;
  private heroShadow!: Phaser.GameObjects.Ellipse;
  private heroFade = 0;
  private heroFadeDuration = 0.1;
  private heroStrikeNumber = 0;
  private heroCrouch = 0;
  private heroGuard = 0;
  private bossWarning!: Phaser.GameObjects.Graphics;
  private bossCue!: Phaser.GameObjects.Text;
  private enemyViews = new Map<number, EnemyView>();
  private banner!: Phaser.GameObjects.Text;
  private accumulator = 0;
  private frame = 0;
  private finished = false;
  private seenContinueToken: number;

  constructor(options: ArenaOptions) { super({ key: "arena" }); this.options = options; this.brawl = createBrawl(options.player, options.stageIndex, options.difficulty); this.seenContinueToken = options.getContinueToken(); }

  preload() {
    const stage = stages[this.options.stageIndex];
    this.load.image("stage", stage.image);
    this.load.image("boss", bosses[this.options.stageIndex].image);
    const fallCell = { frameWidth: ENEMY_FALL_CELL_SIZE, frameHeight: ENEMY_FALL_CELL_SIZE };
    this.load.spritesheet("boss-fall", bossDefeatArt(stage.enemyCrew).atlas, fallCell);
    this.load.spritesheet("preman-fall", `/game/enemies/crews/${stage.enemyCrew}/preman-fall.png`, fallCell);
    const skillCell = { frameWidth: WALK_FRAME_SIZE, frameHeight: WALK_FRAME_SIZE };
    const guardCell = { frameWidth: GUARD_CELL_SIZE, frameHeight: GUARD_CELL_SIZE };
    this.load.spritesheet("boss-skills", `/game/enemies/skills/${stage.enemyCrew}.png`, skillCell);
    this.load.spritesheet("boss-guard", `/game/enemies/guard/${stage.enemyCrew}.png`, guardCell);
    const effectCell = { frameWidth: EFFECT_CELL_SIZE, frameHeight: EFFECT_CELL_SIZE };
    this.load.spritesheet("boss-effects", `/game/effects/bosses/${stage.enemyCrew}.png`, effectCell);
    for (const kind of ["preman", "bocil"] as const) {
      this.load.spritesheet(`${kind}-moves`, `/game/enemies/crews/${stage.enemyCrew}/${kind}.png`, { frameWidth: 512, frameHeight: 512 });
    }
    this.load.spritesheet("boss-moves", bosses[this.options.stageIndex].image.replace(".png", "-moves.png"), { frameWidth: 627, frameHeight: 627 });
    const id = this.options.player;
    this.load.spritesheet("hero-effects", `/game/effects/fighters/${fighterAssetId(id)}.png`, effectCell);
    this.load.image(`${id}-idle`, fighters[id].portrait);
    this.load.spritesheet(`${id}-skills`, `/game/fighters/skills/${fighterAssetId(id)}.png`, skillCell);
    this.load.spritesheet(`${id}-guard`, `/game/fighters/guard/${fighterAssetId(id)}.png`, guardCell);
    this.load.spritesheet(`${id}-walk`, `/game/fighters/walk/${fighterAssetId(id)}.png`, { frameWidth: WALK_FRAME_SIZE, frameHeight: WALK_FRAME_SIZE });
    const meleeCell = { frameWidth: MELEE_CELL_SIZE, frameHeight: MELEE_CELL_SIZE };
    for (const move of ["punch", "kick"] as const) {
      this.load.spritesheet(`${id}-${move}-cycle`, `/game/fighters/melee/${fighterAssetId(id)}-${move}.webp`, meleeCell);
      this.load.spritesheet(`boss-${move}-cycle`, `/game/enemies/melee/${stage.enemyCrew}-${move}.webp`, meleeCell);
    }
    const rearCell = { frameWidth: MELEE_REAR_CELL_WIDTH, frameHeight: MELEE_CELL_SIZE };
    this.load.spritesheet(`${id}-rear-cycle`, `/game/fighters/melee/${fighterAssetId(id)}-rear.webp`, rearCell);
    this.load.spritesheet("boss-rear-cycle", `/game/enemies/melee/${stage.enemyCrew}-rear.webp`, rearCell);
    this.load.image(`${id}-jump`, poseAsset(id, "jump"));
    this.load.spritesheet("hero-fall", `/game/fighters/defeat/${fighterAssetId(id)}.webp`, { frameWidth: HERO_FALL_CELL_WIDTH, frameHeight: HERO_FALL_CELL_HEIGHT });
  }

  create() {
    const camera = this.cameras.main.setBackgroundColor("#1d202a");
    const backdrop = this.add.image(ARENA_WIDTH / 2, ARENA_HEIGHT / 2, "stage").setDepth(0);
    const shade = this.add.graphics().setDepth(1);
    const resizeArena = ({ width, height }: Phaser.Structs.Size) => {
      const view = arenaViewport(width, height);
      camera.setSize(width, height).centerOn(ARENA_WIDTH / 2, ARENA_HEIGHT / 2);
      backdrop.setY(view.backdropY).setDisplaySize(view.backdropWidth, view.backdropHeight);
      shade.clear().fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0.04, 0.04, 0.25, 0.25)
        .fillRect(view.left, 340, width, view.top + height - 340);
    };
    resizeArena(this.scale.gameSize);
    this.scale.on(Phaser.Scale.Events.RESIZE, resizeArena);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, resizeArena));
    this.heroShadow = this.add.ellipse(210, 465, 95, 16, 0x05070b, 0.55).setDepth(2);
    this.hero = this.add.image(210, ARENA_FLOOR, `${this.options.player}-idle`).setOrigin(0.5, 1).setDepth(5);
    this.heroPrevious = this.add.image(210, ARENA_FLOOR, `${this.options.player}-idle`).setOrigin(0.5, 1).setDepth(4.9).setAlpha(0);
    this.bossWarning = this.add.graphics().setDepth(3);
    this.bossCue = this.add.text(480, 218, "", { fontFamily: "Arial Black, sans-serif", fontSize: "19px", color: "#fff0c9", stroke: "#131923", strokeThickness: 5 }).setOrigin(0.5).setDepth(13).setVisible(false);
    this.banner = this.add.text(480, 166, "GELOMBANG 1 / 4", { fontFamily: "Arial Black, sans-serif", fontSize: "25px", color: "#fff5d9", stroke: "#15202a", strokeThickness: 6 }).setOrigin(0.5).setDepth(20);
    this.tweens.add({ targets: this.banner, alpha: 0, delay: 900, duration: 360 });
    this.options.onSnapshot(this.snapshot());
  }

  private snapshot(): BrawlState {
    return { ...this.brawl, hero: { ...this.brawl.hero, cooldowns: [...this.brawl.hero.cooldowns] }, enemies: this.brawl.enemies.map((enemy) => ({ ...enemy, cast: enemy.cast && { ...enemy.cast } })), events: [...this.brawl.events] };
  }

  private effect(event: BrawlEvent) {
    if (event.type === "wave") {
      this.banner.setText(this.brawl.wave === 4 ? `${bosses[this.options.stageIndex].name.toUpperCase()} MUNCUL` : `GELOMBANG ${this.brawl.wave} / 4`).setAlpha(1).setScale(0.8);
      this.tweens.add({ targets: this.banner, scale: 1, alpha: 0, duration: 1400, ease: "Back.Out" });
      return;
    }
    if (event.type === "flee") {
      const label = this.add.text(event.x, 305, "KABUR!", { fontSize: "18px", fontFamily: "Arial Black", color: "#ffe8a8", stroke: "#21232b", strokeThickness: 4 }).setOrigin(0.5).setDepth(16);
      this.tweens.add({ targets: label, y: 260, alpha: 0, duration: 650, onComplete: () => label.destroy() });
      return;
    }
    if (event.type === "land" || event.type === "step") {
      const dust = this.add.graphics().setPosition(event.x, 455).setDepth(6);
      dust.fillStyle(0xe2d6bc, event.type === "land" ? 0.65 : 0.34).fillEllipse(0, 0, event.type === "land" ? 70 : 34, 10);
      this.tweens.add({ targets: dust, alpha: 0, scaleX: 1.7, scaleY: 0.3, duration: event.type === "land" ? 280 : 170, onComplete: () => dust.destroy() });
      return;
    }
    if (!["attack", "hit", "guard", "ko", "shield", "dash"].includes(event.type)) return;
    const ability = isAbility(event.move) ? event.move : null;
    if (event.type === "attack" && ability) {
      const key = event.source === "hero" ? "hero-effects" : "boss-effects";
      if (this.textures.exists(key)) {
        const visual = abilityEffect(this.options.player, this.options.stageIndex, { ...event, move: ability });
        const sprite = this.add.image(visual.x, visual.y, key, visual.releaseFrame)
          .setOrigin(0.5, EFFECT_BASELINE / EFFECT_CELL_SIZE)
          .setDisplaySize(visual.width, visual.height)
          .setFlipX(visual.flipX)
          .setDepth(11);
        this.tweens.add({
          targets: sprite,
          alpha: { from: 1, to: 0 },
          duration: visual.duration,
          ease: "Quad.In",
          onUpdate: (tween) => {
            if (tween.progress >= 0.43 && Number(sprite.frame.name) !== visual.fadeFrame) {
              sprite.setFrame(visual.fadeFrame, false, false);
            }
          },
          onComplete: () => sprite.destroy(),
        });
        return;
      }
    }
    const color = event.source === "hero" ? fighters[this.options.player].accentRgb : event.kind === "boss" || event.attackKind === "special" ? bosses[this.options.stageIndex].color : 0xf3d6a1;
    const strikeX = event.kickStyle && event.facing ? event.x + event.facing * 74 : event.x;
    const effectY = event.type === "shield" ? 390 : event.kickStyle === "high" || event.kickStyle === "spin" ? 312 : 365;
    const effect = this.add.graphics().setPosition(strikeX, effectY).setDepth(12);
    if (event.finisher) {
      const reach = event.finisher === "sweep" ? 78 : 56;
      effect.lineStyle(5, color, 0.9).strokeEllipse(0, 0, reach * 2, 28).strokeEllipse(0, 0, reach * 1.48, 17);
      if (event.source === "hero") {
        const label = this.add.text(Phaser.Math.Clamp(event.x, 135, 825), effectY - 69, meleeCombos[event.finisher].name, {
          fontSize: "20px", fontFamily: "Arial Black", color: "#fff2ca", stroke: "#21232b", strokeThickness: 5,
        }).setOrigin(0.5).setDepth(16);
        this.tweens.add({ targets: label, y: label.y - 22, alpha: 0, delay: 210, duration: 340, onComplete: () => label.destroy() });
      }
    } else if (event.type === "shield") effect.lineStyle(5, color, 0.8).strokeEllipse(0, 0, 100, 125);
    else if (["hit", "ko", "guard"].includes(event.type)) {
      effect.lineStyle(5, color, 0.9).strokeCircle(0, 0, event.type === "ko" ? 37 : 23);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; effect.lineBetween(Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a) * 42, Math.sin(a) * 42); }
    } else if (event.source === "enemy" && event.attackKind === "special") {
      const stage = this.options.stageIndex;
      effect.lineStyle(5, color, 0.85);
      if (stage === 0) { effect.strokeEllipse(0, 0, 150, 50).strokeEllipse(0, 0, 95, 32); }
      if (stage === 1) { effect.strokeEllipse(0, 16, 170, 38).strokeEllipse(0, 5, 120, 26); }
      if (stage === 2) { effect.lineBetween(-70, -40, -15, 4).lineBetween(-15, 4, -35, 35).lineBetween(-35, 35, 75, -6); }
      if (stage === 3) { effect.strokeRect(-64, 6, 128, 34).lineBetween(-80, 40, 80, 40); }
      if (stage === 4) { effect.strokeCircle(0, 0, 70).strokeCircle(0, 0, 42).strokeCircle(0, 0, 18); }
    } else if (event.kickStyle === "spin" || event.kickStyle === "high") {
      const direction = event.facing ?? 1;
      effect.lineStyle(4, 0xfff4df, 0.72);
      effect.beginPath();
      effect.arc(-26 * direction, 20, 36, Math.PI * (direction === 1 ? 1.26 : 1.1), Math.PI * (direction === 1 ? 1.9 : 1.74));
      effect.strokePath();
    } else effect.lineStyle(4, 0xffffff, 0.8).strokeEllipse(0, 0, 58, 25);
    this.tweens.add({ targets: effect, alpha: 0, scale: ability ? 1.14 : 1.45, duration: ability === "ultimate" ? 620 : ability ? 380 : 220, onComplete: () => effect.destroy() });
  }

  private drawHero(time: number, delta: number) {
    const hero = this.brawl.hero;
    const height = hero.id === "bima" ? 183 : 172;
    if (hero.hp <= 0) {
      const fall = heroFallPose(hero.downTime, hero.x, hero.facing);
      this.heroPrevious.setAlpha(0);
      this.hero.setTexture("hero-fall", fall.frame)
        .setOrigin(0.5, HERO_FALL_BASELINE / HERO_FALL_CELL_HEIGHT)
        .setPosition(fall.x, ARENA_FLOOR - hero.y)
        .setScale(height / HERO_FALL_ART_HEIGHT)
        .setFlipX(hero.facing === -1)
        .setRotation(0)
        .setAlpha(1);
      this.heroShadow.setPosition(fall.x, 465).setScale(fall.shadowWidth, 1).setAlpha(Math.max(0.16, 0.5 - hero.y / 500));
      return;
    }
    const pose = poseForMotion(hero.action, hero.y, hero.id);
    const walking = pose === "walk";
    const melee = isMeleeMove(hero.action) ? hero.action : null;
    const guardStep = Math.min(delta, 80) / (1000 * GUARD_TRANSITION);
    this.heroGuard = Phaser.Math.Clamp(this.heroGuard + (hero.guarding ? guardStep : -guardStep), 0, 1);
    const guarding = (hero.action === "guard" || hero.action === "idle") && this.heroGuard > 0;
    const cast = hero.action === hero.cast?.move ? hero.cast : undefined;
    const side = melee ? hero.meleeSides[melee] : "lead";
    const texture = `${hero.id}-${cast ? "skills" : guarding ? "guard" : melee ? `${side === "rear" ? side : melee}-cycle` : pose}`;
    const frame = cast ? abilityFrame(cast, hero.actionTime)
      : guarding ? guardFrame(this.heroGuard)
      : melee ? meleeAtlasFrame(melee, side, heroMelee(hero.id, melee, side), hero.actionTime)
      : walking ? walkFrame(hero.travelDistance) : undefined;
    const linked = melee && hero.strikeNumber !== this.heroStrikeNumber && this.hero.texture.key.endsWith("-cycle");
    this.heroStrikeNumber = hero.strikeNumber;
    if (linked || this.hero.texture.key !== texture) {
      const canBlend = linked || (frame === undefined && !/-(walk|skills|punch-cycle|kick-cycle|rear-cycle|guard)$/.test(this.hero.texture.key));
      if (canBlend) copyPose(this.hero, this.heroPrevious);
      this.heroFadeDuration = linked ? STRIKE_BLEND_TIME : 0.1;
      this.heroFade = canBlend ? this.heroFadeDuration : 0;
      this.hero.setTexture(texture, frame);
    } else if (frame !== undefined && Number(this.hero.frame.name) !== frame) {
      this.hero.setFrame(frame);
    }
    this.heroFade = Math.max(0, this.heroFade - Math.min(delta, 80) / 1000);
    const fade = this.heroFade / this.heroFadeDuration;
    const landing = walking ? 0 : hero.landingTime / 0.16;
    const crouch = hero.action === "crouch" ? 1 : 0;
    this.heroCrouch = Phaser.Math.Linear(this.heroCrouch, crouch, Math.min(1, delta / 65));
    const artHeight = cast ? ABILITY_ART_HEIGHT : guarding ? GUARD_ART_HEIGHT : melee ? MELEE_ART_HEIGHT : this.hero.height;
    const baseline = guarding ? GUARD_BASELINE / GUARD_CELL_SIZE : melee ? MELEE_BASELINE / MELEE_CELL_SIZE : frame !== undefined ? WALK_BASELINE / WALK_FRAME_SIZE : 1;
    const baseScale = height / artHeight;
    const y = ARENA_FLOOR - hero.y;
    const tilt = hero.y > 0 ? hero.facing * Math.max(-0.08, Math.min(0.08, hero.vy / 5000)) : hero.action === "hurt" ? -hero.facing * 0.1 : 0;
    this.hero.setOrigin(0.5, baseline).setScale(baseScale * (1 + landing * 0.1 + this.heroCrouch * 0.04), baseScale * (1 - landing * 0.12 - this.heroCrouch * 0.16)).setFlipX(hero.facing === -1).setPosition(hero.x, y).setRotation(tilt);
    const fadeStrength = 0.65;
    this.hero.setAlpha((hero.invulnerableTime > 0 ? 0.7 + Math.abs(Math.sin(time * 0.035)) * 0.3 : 1) * (1 - fade * fadeStrength));
    this.heroPrevious.setPosition(hero.x, y).setAlpha(fade * fadeStrength);
    this.heroShadow.setPosition(hero.x, 465).setScale(1).setAlpha(Math.max(0.16, 0.5 - hero.y / 500));
  }

  private drawEnemy(enemy: BrawlEnemy, time: number, delta: number) {
    let view = this.enemyViews.get(enemy.id);
    if (!view) {
      const image = enemy.kind === "boss"
        ? this.add.image(enemy.x, ARENA_FLOOR, "boss")
        : this.add.image(enemy.x, ARENA_FLOOR, `${enemy.kind}-moves`, 0);
      view = {
        shadow: this.add.ellipse(enemy.x, 465, enemy.kind === "boss" ? 125 : 86, 14, 0x05070b, 0.5).setDepth(2),
        image: image.setDepth(4), bar: this.add.graphics().setDepth(8), fade: 0, strikeNumber: 0,
        previous: enemy.kind === "boss" ? this.add.image(enemy.x, ARENA_FLOOR, "boss").setDepth(3.9).setAlpha(0) : undefined,
      };
      this.enemyViews.set(enemy.id, view);
    }
    const { image, shadow, bar, previous } = view;
    const height = enemy.kind === "boss" ? 187 : enemy.kind === "bocil" ? 103 : 151;
    if (enemy.kind !== "bocil" && enemy.hp <= 0) {
      previous?.setAlpha(0);
      const fall = enemyFallPose(enemy.kind, enemy.downTime, enemy.x, enemy.facing);
      const alpha = enemy.kind === "boss" ? 1 : Math.max(0.42, 1 - Math.max(0, enemy.downTime - 0.7) * 0.8);
      image.setTexture(`${enemy.kind}-fall`, fall.frame)
        .setOrigin(0.5, ENEMY_FALL_BASELINE / ENEMY_FALL_CELL_SIZE)
        .setPosition(fall.x, ARENA_FLOOR)
        .setScale(height / ENEMY_FALL_ART_HEIGHT)
        .setFlipX(enemy.facing === -1)
        .setRotation(0)
        .setAlpha(alpha);
      shadow.setPosition(fall.x, 463).setScale(fall.shadowWidth, 0.8).setAlpha(0.5 * alpha);
      bar.clear();
      return;
    }
    const pose = enemyPose(enemy);
    const guarding = enemy.kind === "boss" && enemy.action === "guard";
    const melee = enemy.kind === "boss" && enemy.action === "attack" && isMeleeMove(enemy.attackKind) ? enemy.attackKind : null;
    if (previous && melee && enemy.strikeNumber !== view.strikeNumber && image.texture.key.endsWith("-cycle")) {
      copyPose(image, previous);
      view.fade = STRIKE_BLEND_TIME;
    }
    view.strikeNumber = enemy.strikeNumber;
    view.fade = melee ? Math.max(0, view.fade - Math.min(delta, 80) / 1000) : 0;
    if (enemy.cast) image.setTexture("boss-skills", abilityFrame(enemy.cast, enemy.actionTime));
    else if (guarding) image.setTexture("boss-guard", bossGuardFrame(enemy.actionTime));
    else if (melee) {
      const side = enemy.meleeSides[melee];
      image.setTexture(`boss-${side === "rear" ? side : melee}-cycle`, meleeAtlasFrame(melee, side, bossMelee(this.options.stageIndex, melee, side), enemy.actionTime));
    } else if (pose.atlas) image.setTexture(`${enemy.kind}-moves`, pose.frame);
    else image.setTexture(enemy.kind);
    image.setOrigin(0.5, enemy.cast ? WALK_BASELINE / WALK_FRAME_SIZE : guarding ? GUARD_BASELINE / GUARD_CELL_SIZE : melee ? MELEE_BASELINE / MELEE_CELL_SIZE : pose.atlas ? 0.94 : 1);
    const breath = enemy.kind === "boss" && enemy.action === "idle" ? Math.sin(time * 0.0032) * 0.012 : 0;
    const scale = height / (enemy.cast ? ABILITY_ART_HEIGHT : guarding ? GUARD_ART_HEIGHT : melee ? MELEE_ART_HEIGHT : image.height) * (pose.atlas && !melee ? 1.13 : 1);
    const thrust = enemy.action === "attack" && !enemy.cast && !melee ? Math.sin((1 - enemy.actionTime / 0.42) * Math.PI) * (enemy.attackKind === "kick" ? 12 : 8) : 0;
    image.setScale(scale * (1 - breath / 2), scale * (1 + breath)).setFlipX(enemy.facing === -1).setPosition(enemy.x + enemy.facing * thrust, ARENA_FLOOR);
    image.setRotation(enemy.action === "hurt" ? -enemy.facing * 0.13 : enemy.action === "attack" && !melee ? enemy.facing * 0.045 : 0);
    const escapeAlpha = Math.max(0, 1 - Math.max(0, enemy.actionTime - BOCIL_STARTLE_TIME) / (0.8 - BOCIL_STARTLE_TIME));
    const blendAlpha = 0.65 * view.fade / STRIKE_BLEND_TIME;
    previous?.setPosition(image.x, image.y).setAlpha(blendAlpha);
    image.setAlpha((enemy.fleeing ? escapeAlpha : enemy.hitFlash > 0 ? 0.65 : 1) * (1 - blendAlpha));
    shadow.setPosition(enemy.x, 465).setScale(1).setAlpha(enemy.fleeing ? 0.35 * escapeAlpha : 0.5);
    bar.clear();
    if (enemy.hp > 0 && !enemy.fleeing) {
      const width = enemy.kind === "boss" ? 112 : 68;
      const y = enemy.kind === "boss" ? 250 : enemy.kind === "bocil" ? 333 : 286;
      bar.fillStyle(0x101821, 0.85).fillRect(enemy.x - width / 2 - 2, y - 2, width + 4, 9);
      bar.fillStyle(enemy.kind === "boss" ? bosses[this.options.stageIndex].color : enemy.kind === "bocil" ? 0xf2df85 : 0xd47a62).fillRect(enemy.x - width / 2, y, width * enemy.hp / enemy.maxHp, 5);
    }
  }

  private drawBossWarning() {
    this.bossWarning.clear();
    const boss = this.brawl.enemies.find((enemy) => enemy.kind === "boss" && enemy.hp > 0);
    const cast = boss?.cast;
    this.bossCue.setVisible(!!cast || !!boss?.meleeCombo);
    if (!boss) return;
    if (boss.meleeCombo) {
      this.bossCue.setText(meleeCombos[boss.meleeCombo.name].name);
      return;
    }
    if (!cast) return;
    const stage = this.options.stageIndex;
    this.bossCue.setText(bossSkills[stage][cast.move].name);
    if (cast.released) return;
    const fill = Math.max(0, Math.min(1, (cast.duration - boss.actionTime) / cast.windup));
    const left = Math.max(0, cast.center - cast.radius);
    const width = Math.min(960, cast.center + cast.radius) - left;
    const color = cast.move === "ultimate" ? 0xff7f70 : bosses[stage].color;
    this.bossWarning.fillStyle(color, 0.16).fillRect(left, 440, width, 28);
    this.bossWarning.fillStyle(color, 0.64).fillRect(left, 461, width * fill, 7);
    this.bossWarning.lineStyle(2, color, 0.92).strokeRect(left, 440, width, 28);
  }

  update(time: number, delta: number) {
    if (this.options.isPaused()) {
      clearMeleeInput(this.brawl.hero);
      return;
    }
    const continueToken = this.options.getContinueToken();
    if (continueToken !== this.seenContinueToken) {
      this.seenContinueToken = continueToken;
      if (this.brawl.phase === "dialogue") {
        advanceBrawl(this.brawl);
        for (const event of this.brawl.events) { this.options.onEvent(event, this.options.player); this.effect(event); }
        this.options.onSnapshot(this.snapshot());
      }
    }
    this.accumulator += Math.min(delta, 80) / 1000;
    let steps = 0;
    while (this.accumulator >= 1 / 60 && steps < 5 && !this.finished) {
      const controls = this.options.getControls();
      stepBrawl(this.brawl, 1 / 60, controls);
      for (const event of this.brawl.events) { this.options.onEvent(event, this.options.player); this.effect(event); }
      this.frame++;
      if (this.frame % 6 === 0 || this.brawl.events.length || controls.melee?.length) this.options.onSnapshot(this.snapshot());
      if (this.brawl.phase === "victory" || this.brawl.phase === "defeat") { this.finished = true; this.options.onSnapshot(this.snapshot()); this.time.delayedCall(550, () => this.options.onFinish(this.brawl.phase === "victory")); }
      this.accumulator -= 1 / 60;
      steps++;
    }
    this.drawHero(time, delta);
    const ids = new Set(this.brawl.enemies.map((enemy) => enemy.id));
    for (const [id, view] of this.enemyViews) if (!ids.has(id)) { view.image.destroy(); view.previous?.destroy(); view.shadow.destroy(); view.bar.destroy(); this.enemyViews.delete(id); }
    for (const enemy of this.brawl.enemies) this.drawEnemy(enemy, time, delta);
    this.drawBossWarning();
  }
}
