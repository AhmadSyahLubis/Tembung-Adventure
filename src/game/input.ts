import type { Controls } from "./combat";
import { isMeleeMove, type MeleeMove } from "./meleeMotion";

type Button = "left" | "right" | "up" | "down" | "guard" | "punch" | "kick" | "special1" | "special2" | "special3" | "ultimate";
const p1: Record<Button, string> = {
  left: "KeyA", right: "KeyD", up: "KeyW", down: "KeyS", guard: "KeyL",
  punch: "KeyJ", kick: "KeyK", special1: "KeyU", special2: "KeyI", special3: "KeyP", ultimate: "KeyO",
};

export const skillKeys = {
  special1: p1.special1.slice(3),
  special2: p1.special2.slice(3),
  special3: p1.special3.slice(3),
  ultimate: p1.ultimate.slice(3),
};
const p2: Record<Button, string> = {
  left: "ArrowLeft", right: "ArrowRight", up: "ArrowUp", down: "ArrowDown", guard: "Numpad3",
  punch: "Numpad1", kick: "Numpad2", special1: "Numpad4", special2: "Numpad5", special3: "Numpad7", ultimate: "Numpad6",
};

export class InputHub {
  private held = new Set<string>();
  private pressed = new Set<string>();
  private melee: [MeleeMove[], MeleeMove[]] = [[], []];
  private previousPads: boolean[][] = [[], []];

  keyDown = (event: KeyboardEvent) => {
    if (Object.values(p1).includes(event.code) || Object.values(p2).includes(event.code)) event.preventDefault();
    if (!this.held.has(event.code)) {
      this.pressed.add(event.code);
      for (const move of ["punch", "kick"] as const) {
        if (event.code === p1[move]) this.melee[0].push(move);
        if (event.code === p2[move]) this.melee[1].push(move);
      }
    }
    this.held.add(event.code);
  };

  keyUp = (event: KeyboardEvent) => {
    this.held.delete(event.code);
  };

  releaseAll = () => {
    this.held.clear();
    this.pressed.clear();
    this.melee = [[], []];
  };

  touch(button: Button, down: boolean) {
    const code = `Touch${button}`;
    if (down && !this.held.has(code)) {
      this.pressed.add(code);
      if (isMeleeMove(button)) this.melee[0].push(button);
    }
    if (down) this.held.add(code);
    else this.held.delete(code);
  }

  read(player: 0 | 1): Controls {
    const map = player === 0 ? p1 : p2;
    const pad = typeof navigator !== "undefined" ? navigator.getGamepads?.()[player] : null;
    const buttons = pad ? pad.buttons.map((button) => button.pressed) : [];
    const prev = this.previousPads[player];
    const padEdge = (index: number) => !!buttons[index] && !prev[index];
    const held = (button: Button) => this.held.has(map[button]) || (player === 0 && this.held.has(`Touch${button}`));
    const edge = (button: Button) => this.pressed.has(map[button]) || (player === 0 && this.pressed.has(`Touch${button}`));
    const axis = pad?.axes[0] ?? 0;
    const melee = this.melee[player];
    this.melee[player] = [];
    if (padEdge(0)) melee.push("punch");
    if (padEdge(1)) melee.push("kick");
    const left = held("left") || !!buttons[14] || axis < -0.35;
    const right = held("right") || !!buttons[15] || axis > 0.35;
    const controls: Controls = {
      move: Number(right) - Number(left),
      crouch: held("down") || !!buttons[13],
      guard: held("guard") || !!buttons[4],
      jump: edge("up") || padEdge(12),
      punch: edge("punch") || padEdge(0),
      kick: edge("kick") || padEdge(1),
      melee,
      special1: edge("special1") || padEdge(2),
      special2: edge("special2") || padEdge(3),
      special3: edge("special3") || padEdge(7),
      ultimate: edge("ultimate") || padEdge(5),
    };
    this.previousPads[player] = buttons;
    for (const code of Object.values(map)) this.pressed.delete(code);
    if (player === 0) for (const button of Object.keys(p1)) this.pressed.delete(`Touch${button}`);
    return controls;
  }
}

export type TouchButton = Button;
