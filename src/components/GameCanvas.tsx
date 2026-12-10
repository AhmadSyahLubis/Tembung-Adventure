"use client";

import { useEffect, useRef } from "react";
import type { FighterId } from "@/game/combat";
import type { BrawlEvent, BrawlState, WeaponKind } from "@/game/brawl";
import { InputHub, type TouchButton } from "@/game/input";

type Props = {
  player: FighterId;
  weapon: WeaponKind | null;
  stageIndex: number;
  paused: boolean;
  continueToken: number;
  onSnapshot: (state: BrawlState) => void;
  onEvent: (event: BrawlEvent, fighter: FighterId) => void;
  onFinish: (won: boolean, weapon: WeaponKind | null) => void;
  onPause: () => void;
};

const touchButtons: Array<{ key: TouchButton; label: string; className?: string }> = [
  { key: "left", label: "◀" }, { key: "right", label: "▶" }, { key: "up", label: "▲" },
  { key: "down", label: "▼" }, { key: "punch", label: "Pukul", className: "hit" },
  { key: "kick", label: "Tendang", className: "hit" }, { key: "guard", label: "Guard" },
  { key: "special1", label: "Skill 1", className: "skill" },
  { key: "special2", label: "Skill 2", className: "skill" },
  { key: "ultimate", label: "Ultimate", className: "ultimate" },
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
          weapon: props.weapon,
          stageIndex: props.stageIndex,
          getControls: () => hub.current!.read(0),
          isPaused: () => latest.current.paused,
          getContinueToken: () => latest.current.continueToken,
          onSnapshot: (state) => latest.current.onSnapshot(state),
          onEvent: (event, fighter) => latest.current.onEvent(event, fighter),
          onFinish: (won, carriedWeapon) => latest.current.onFinish(won, carriedWeapon),
        }),
      });
    }
    void boot();
    return () => { active = false; game?.destroy(true); };
  }, [props.player, props.stageIndex, props.weapon]);

  const touch = (key: TouchButton, down: boolean) => hub.current?.touch(key, down);
  return (
    <div className="arena-shell">
      <div ref={mount} className="arena-canvas" aria-label="Arena fighting Gema Tembung" />
      <div className="touch-controls" aria-label="Kontrol layar sentuh">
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
      </div>
      <button className="arena-pause" type="button" onClick={props.onPause} aria-label="Jeda permainan">Ⅱ</button>
    </div>
  );
}
