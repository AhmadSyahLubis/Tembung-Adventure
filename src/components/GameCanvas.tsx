"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { abilityIds } from "@/game/abilities";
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

const touchButtons: Array<{ key: TouchButton; label: string; className?: string }> = [
  { key: "left", label: "◀" }, { key: "right", label: "▶" }, { key: "up", label: "▲" },
  { key: "down", label: "▼" }, { key: "punch", label: "Pukul", className: "hit" },
  { key: "kick", label: "Tendang", className: "hit" }, { key: "guard", label: "Tahan" },
];

export function GameCanvas(props: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const hub = useRef<InputHub | null>(null);
  const latest = useRef(props);
  latest.current = props;
  hub.current ??= new InputHub();

  useEffect(() => {
    const input = hub.current!;
    window.addEventListener("keydown", input.keyDown);
    window.addEventListener("keyup", input.keyUp);
    window.addEventListener("blur", input.releaseAll);
    return () => {
      window.removeEventListener("keydown", input.keyDown);
      window.removeEventListener("keyup", input.keyUp);
      window.removeEventListener("blur", input.releaseAll);
      input.releaseAll();
    };
  }, []);

  useEffect(() => {
    let active = true;
    let game: import("phaser").Game | null = null;
    async function boot() {
      const [Phaser, { Arena }] = await Promise.all([import("phaser"), import("@/game/Arena")]);
      if (!active || !mount.current) return;
      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: mount.current,
        width: 960,
        height: 540,
        backgroundColor: "#1b1b24",
        pixelArt: true,
        roundPixels: true,
        antialias: false,
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: 960, height: 540 },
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
    }
    void boot();
    return () => { active = false; game?.destroy(true); };
  }, [props.player, props.stageIndex, props.difficulty]);

  const touch = (key: TouchButton, down: boolean) => hub.current?.touch(key, down);
  const fighter = fighters[props.player];
  const meter = props.hero?.meter ?? 0;
  return (
    <div className="arena-shell">
      <div ref={mount} className="arena-canvas" aria-label="Arena Tembung Adventure" />
      <div className="arena-controls" inert={props.controlsLocked}>
        <div className="touch-dpad">
          {touchButtons.slice(0, 4).map((button) => <button key={button.key} type="button"
            onPointerDown={() => touch(button.key, true)} onPointerUp={() => touch(button.key, false)}
            onPointerCancel={() => touch(button.key, false)} onPointerLeave={() => touch(button.key, false)}>{button.label}</button>)}
        </div>
        <div className="touch-attacks">
          {touchButtons.slice(4).map((button) => <button key={button.key} type="button" className={button.className}
            onPointerDown={() => touch(button.key, true)} onPointerUp={() => touch(button.key, false)}
            onPointerCancel={() => touch(button.key, false)} onPointerLeave={() => touch(button.key, false)}>{button.label}</button>)}
        </div>
        <div className="skill-bar" role="group" aria-label={`Jurus ${fighter.name}`} style={{ "--skill-accent": fighter.accent } as CSSProperties}>
          {abilityIds.map((move, index) => {
            const ultimate = move === "ultimate";
            const remaining = ultimate ? 0 : props.hero?.cooldowns[index] ?? 0;
            const ready = !!props.hero && (ultimate ? meter >= 100 : remaining === 0);
            const charge = ultimate ? meter : 100 * (1 - remaining / fighter[move].cooldown);
            const status = ready ? "Siap" : ultimate ? `${Math.floor(meter)}%` : remaining > 0 ? `${Math.ceil(remaining)} dtk` : "Memuat";
            return <button key={move} type="button" className="skill-card" data-ultimate={ultimate} data-ready={ready} aria-disabled={!ready} aria-keyshortcuts={skillKeys[move]}
              onClick={() => { if (ready) { touch(move, true); touch(move, false); } }}>
              <span className="skill-card-meta"><kbd>{skillKeys[move]}</kbd>{ultimate ? "Ultimate" : `Skill ${index + 1}`}</span>
              <strong className="skill-name">{fighter[move].name}</strong>
              <span className="skill-status">{status}</span>
              <span className="skill-track" aria-hidden="true"><span style={{ width: `${charge}%` }} /></span>
            </button>;
          })}
          <span className="skill-announcement" role="status">{meter >= 100 ? `Ultimate ${fighter.ultimate.name} siap` : ""}</span>
        </div>
      </div>
    </div>
  );
}
