import type { AbilityId } from "./abilities";
import type { FighterId } from "./combat";

type Element = "fire" | "water" | "lightning" | "earth" | "wind" | "echo";
type Filter = "lowpass" | "bandpass" | "highpass";

type Envelope = { delay: number; duration: number; volume: number };
type Tone = Envelope & { kind: "tone"; start: number; end: number; wave: OscillatorType };
type Noise = Envelope & { kind: "noise"; start: number; end: number; filter: Filter };
type Cue = readonly (Tone | Noise)[];

export const fighterSound: Record<FighterId, Element> = {
  raka: "fire", nala: "water", sari: "lightning", bima: "earth", fatih: "wind",
};
export const stageSound: readonly Element[] = ["wind", "water", "lightning", "earth", "echo"];

const tone = (start: number, end: number, duration: number, volume: number, wave: OscillatorType = "sine", delay = 0): Tone =>
  ({ kind: "tone", start, end, duration, volume, wave, delay });
const noise = (filter: Filter, start: number, end: number, duration: number, volume: number, delay = 0): Noise =>
  ({ kind: "noise", filter, start, end, duration, volume, delay });

const crackle = (delays: readonly number[], volume: number) => delays.map((delay, index) =>
  noise("bandpass", 2400 + (index % 3) * 950, 800, 0.036, volume, delay));
const droplets = (delays: readonly number[], base: number) => delays.map((delay, index) =>
  tone(base + (index % 3) * 110, base * 1.7, 0.095, 0.049, "sine", delay));
const sparks = (delays: readonly number[], base: number) => delays.map((delay, index) =>
  tone(base + (index % 3) * 390, base * 0.45, 0.043, 0.033, "square", delay));
const echoes = (delays: readonly number[], base: number, end: number, length: number) =>
  delays.map((delay, index) => tone(base, end, length, 0.092 * 0.62 ** index, "triangle", delay));

export const elementalCues: Record<Element, Record<AbilityId, Cue>> = {
  fire: {
    special1: [noise("bandpass", 720, 2300, 0.23, 0.29), tone(137, 53, 0.19, 0.08, "triangle"), ...crackle([0.018, 0.063, 0.11, 0.16], 0.19)],
    special2: [noise("bandpass", 480, 2300, 0.31, 0.24), noise("bandpass", 1550, 470, 0.24, 0.18, 0.13), ...crackle([0.065, 0.14, 0.19, 0.24, 0.31], 0.14)],
    special3: [noise("bandpass", 2600, 540, 0.48, 0.32), tone(95, 29, 0.43, 0.09, "triangle"), ...crackle([0.015, 0.037, 0.09, 0.16, 0.24, 0.32, 0.41], 0.18)],
    ultimate: [noise("lowpass", 1800, 280, 0.79, 0.29), noise("bandpass", 390, 1950, 0.45, 0.22, 0.19), tone(64, 31, 0.56, 0.115, "triangle"), ...crackle([0.02, 0.061, 0.12, 0.19, 0.25, 0.33, 0.46, 0.57, 0.66], 0.16)],
  },
  water: {
    special1: [noise("bandpass", 4000, 1200, 0.3, 0.22), tone(690, 255, 0.19, 0.05), ...droplets([0.055, 0.12, 0.195], 430)],
    special2: [noise("bandpass", 1050, 3400, 0.39, 0.17), ...droplets([0, 0.055, 0.115, 0.175, 0.246], 520)],
    special3: [noise("bandpass", 1600, 520, 0.49, 0.26), tone(380, 96, 0.37, 0.065), ...droplets([0.086, 0.15, 0.21, 0.285, 0.37], 320)],
    ultimate: [noise("lowpass", 3700, 660, 0.65, 0.25), noise("bandpass", 2900, 1200, 0.47, 0.18, 0.21), tone(290, 55, 0.56, 0.086), ...droplets([0.12, 0.166, 0.22, 0.29, 0.345, 0.41, 0.48], 410)],
  },
  lightning: {
    special1: [noise("highpass", 4900, 2000, 0.12, 0.18), ...sparks([0, 0.037, 0.079], 960)],
    special2: [noise("bandpass", 720, 5200, 0.16, 0.24), ...sparks([0.01, 0.064, 0.125], 630), tone(430, 1280, 0.14, 0.05, "triangle")],
    special3: [noise("highpass", 6500, 1600, 0.12, 0.25), tone(157, 37, 0.34, 0.09, "triangle", 0.036), ...sparks([0, 0.018, 0.094, 0.161], 1290)],
    ultimate: [noise("highpass", 5600, 870, 0.55, 0.2), tone(130, 38, 0.42, 0.08, "triangle"), ...sparks([0.01, 0.048, 0.098, 0.136, 0.205, 0.27, 0.327, 0.415, 0.51], 820)],
  },
  earth: {
    special1: [tone(122, 38, 0.29, 0.14, "triangle"), noise("lowpass", 1200, 270, 0.29, 0.28), noise("bandpass", 1930, 600, 0.08, 0.13, 0.07)],
    special2: [tone(82, 58, 0.31, 0.105, "triangle"), noise("bandpass", 600, 210, 0.14, 0.24), noise("bandpass", 950, 260, 0.16, 0.18, 0.095)],
    special3: [noise("bandpass", 1050, 350, 0.37, 0.25), tone(108, 42, 0.22, 0.13, "triangle", 0.11), noise("lowpass", 1500, 280, 0.2, 0.2, 0.14)],
    ultimate: [tone(67, 29, 0.8, 0.16, "triangle"), noise("lowpass", 1700, 260, 0.63, 0.32), ...[0.15, 0.31, 0.48].map((delay) => noise("bandpass", 1100, 360, 0.18, 0.23, delay))],
  },
  wind: {
    special1: [noise("bandpass", 700, 2850, 0.25, 0.26), tone(415, 670, 0.22, 0.032)],
    special2: [noise("bandpass", 510, 1980, 0.24, 0.22), noise("bandpass", 2100, 660, 0.29, 0.23, 0.12), tone(580, 213, 0.36, 0.044)],
    special3: [noise("bandpass", 3500, 590, 0.44, 0.26), tone(750, 169, 0.37, 0.062), noise("bandpass", 1350, 820, 0.2, 0.18, 0.22)],
    ultimate: [noise("bandpass", 420, 2700, 0.59, 0.29), noise("bandpass", 1930, 530, 0.55, 0.21, 0.22), tone(332, 78, 0.62, 0.065), tone(113, 42, 0.66, 0.081, "triangle", 0.07)],
  },
  echo: {
    special1: echoes([0, 0.11, 0.23, 0.35], 360, 226, 0.15),
    special2: [...echoes([0, 0.18, 0.37], 480, 152, 0.22), tone(720, 200, 0.25, 0.038, "sine", 0.035)],
    special3: [...echoes([0, 0.15, 0.34, 0.53], 178, 73, 0.28), noise("bandpass", 850, 230, 0.27, 0.14)],
    ultimate: [...echoes([0, 0.15, 0.34, 0.51, 0.69], 275, 55, 0.36), ...echoes([0.08, 0.28, 0.48], 412, 168, 0.29), tone(76, 31, 0.62, 0.11, "triangle")],
  },
};
