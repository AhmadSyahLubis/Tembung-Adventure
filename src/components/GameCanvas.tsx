"use client";

import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import { abilityIds } from "@/game/abilities";
import { ARENA_HEIGHT, ARENA_WIDTH } from "@/game/arenaViewport";
import type { FighterId } from "@/game/combat";
import type { BrawlEvent, BrawlHero, BrawlState } from "@/game/brawl";
import { fighters } from "@/game/data";
import type { Difficulty } from "@/game/difficulty";
import { InputHub, skillKeys, type TouchButton } from "@/game/input";

type Props = {
  player: FighterId;
  stageIndex: number;
  difficulty: Difficulty;
  paused: boolean;
  continueToken: number;
  controlsLocked: boolean;
  hero?: BrawlHero;
  onSnapshot: (state: BrawlState) => void;
  onEvent: (event: BrawlEvent, fighter: FighterId) => void;
  onFinish: (won: boolean) => void;
};

const directions = [
  { key: "up", label: "Lompat" },
  { key: "left", label: "Jalan kiri" },
  { key: "right", label: "Jalan kanan" },
  { key: "down", label: "Merunduk" },
] as const;

const attacks = [
  { key: "guard", label: "Tahan" },
  { key: "punch", label: "Pukul" },
  { key: "kick", label: "Tendang" },
] as const;

export function GameCanvas(props: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const hub = useRef<InputHub | null>(null);
  const touchPointers = useRef(new Map<TouchButton, Set<number>>());
  const latest = useRef(props);
  latest.current = props;
  hub.current ??= new InputHub();

  useEffect(() => {
    const input = hub.current!;
    const keyDown = (event: KeyboardEvent) => { if (!latest.current.controlsLocked) input.keyDown(event); };
    const releaseAll = () => { touchPointers.current.clear(); input.releaseAll(); };
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", input.keyUp);
    window.addEventListener("blur", releaseAll);
    return () => {
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", input.keyUp);
      window.removeEventListener("blur", releaseAll);
      releaseAll();
    };
  }, []);

  useEffect(() => {
    if (props.controlsLocked) {
      touchPointers.current.clear();
      hub.current?.releaseAll();
    }
  }, [props.controlsLocked]);

  useEffect(() => {
    let active = true;
    let game: import("phaser").Game | null = null;
    let observer: ResizeObserver | undefined;
    async function boot() {
      const [Phaser, { Arena }] = await Promise.all([import("phaser"), import("@/game/Arena")]);
      if (!active || !mount.current) return;
      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: mount.current,
        width: ARENA_WIDTH,
        height: ARENA_HEIGHT,
        backgroundColor: "#1b1b24",
        pixelArt: true,
        roundPixels: true,
        antialias: false,
        scale: { mode: Phaser.Scale.EXPAND },
        scene: new Arena({
          player: props.player,
          stageIndex: props.stageIndex,
          difficulty: props.difficulty,
          getControls: () => hub.current!.read(0),
          isPaused: () => latest.current.paused,
          getContinueToken: () => latest.current.continueToken,
          onSnapshot: (state) => latest.current.onSnapshot(state),
          onEvent: (event, fighter) => latest.current.onEvent(event, fighter),
          onFinish: (won) => latest.current.onFinish(won),
        }),
      });
      observer = new ResizeObserver(() => {
        if (game?.isBooted && game.scale.getParentBounds()) game.scale.refresh();
      });
      observer.observe(mount.current);
    }
    void boot();
    return () => { active = false; observer?.disconnect(); game?.destroy(true); };
  }, [props.player, props.stageIndex, props.difficulty]);

  const touch = (key: TouchButton, down: boolean) => hub.current?.touch(key, down);
  const touchHold = (key: TouchButton) => {
    const release = (event: PointerEvent<HTMLButtonElement>) => {
      const pointers = touchPointers.current.get(key);
      if (pointers?.delete(event.pointerId) && !pointers.size) touch(key, false);
    };
    return {
      onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
        if (event.button !== 0 || latest.current.controlsLocked) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        const pointers = touchPointers.current.get(key) ?? new Set<number>();
        if (!pointers.size) touch(key, true);
        pointers.add(event.pointerId);
        touchPointers.current.set(key, pointers);
      },
      onPointerUp: release,
      onPointerCancel: release,
      onLostPointerCapture: release,
    };
  };
  const fighter = fighters[props.player];
  const meter = props.hero?.meter ?? 0;
  return (
    <div className="arena-shell">
      <div ref={mount} className="arena-canvas" aria-label="Arena Tembung Adventure" />
      <div className="arena-controls" inert={props.controlsLocked}>
        <div className="touch-dpad" role="group" aria-label="Tombol arah">
          {directions.map(({ key, label }) => <button key={key} type="button" data-control={key} aria-label={label} {...touchHold(key)}><span className="dpad-arrow" aria-hidden="true" /></button>)}
        </div>
        <div className="right-action-pad">
          <div className="touch-attacks" role="group" aria-label="Tombol bertarung">
            {attacks.map(({ key, label }) => <button key={key} type="button" data-control={key} {...touchHold(key)}>{label}</button>)}
          </div>
          <div className="skill-bar" role="group" aria-label={`Jurus ${fighter.name}`} style={{ "--skill-accent": fighter.accent } as CSSProperties}>
            {abilityIds.map((move, index) => {
              const ultimate = move === "ultimate";
              const remaining = ultimate ? 0 : props.hero?.cooldowns[index] ?? 0;
              const ready = !!props.hero && (ultimate ? meter >= 100 : remaining === 0);
              const charge = props.hero ? ultimate ? meter : 100 * (1 - remaining / fighter[move].cooldown) : 0;
              const status = !props.hero ? "Memuat" : ready ? "Siap" : ultimate ? `${Math.floor(meter)}%` : `${Math.ceil(remaining)} dtk`;
              const label = ultimate ? "Ultimate" : `Skill ${index + 1}`;
              return <button key={move} type="button" className="skill-card" data-move={move} data-ultimate={ultimate} data-ready={ready}
                aria-label={`${label} ${fighter[move].name} ${status}`} aria-disabled={!ready} aria-keyshortcuts={skillKeys[move]}
                style={{ "--skill-charge": `${charge}%` } as CSSProperties}
                onClick={() => { if (ready) { touch(move, true); touch(move, false); } }}>
                <span className="skill-card-meta"><kbd>{skillKeys[move]}</kbd><span>{label}</span></span>
                <span className="skill-arc-tag" aria-hidden="true">{ultimate ? "ULT" : `S${index + 1}`}</span>
                <strong className="skill-name">{fighter[move].name}</strong>
                <span className="skill-status">{status}</span>
                <span className="skill-track" aria-hidden="true"><span /></span>
              </button>;
            })}
            <span className="skill-announcement" role="status">{meter >= 100 ? `Ultimate ${fighter.ultimate.name} siap` : ""}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
