import type { FighterId } from "./combat";
import type { BrawlEvent } from "./brawl";

const scales = [
  [0, 3, 5, 7, 10, 7, 5, 3],
  [0, 2, 5, 7, 9, 7, 5, 2],
  [0, 3, 7, 10, 7, 5, 3, 2],
  [0, 5, 7, 12, 10, 7, 5, 3],
  [0, 2, 7, 9, 12, 9, 7, 5],
];
const roots = [146.83, 164.81, 130.81, 174.61, 196];

export class GameAudio {
  private context: AudioContext | null = null;
  private musicTimer: number | null = null;
  private step = 0;
  private stage = 0;
  private muted = false;

  start() {
    if (typeof window === "undefined") return;
    this.context ??= new AudioContext();
    void this.context.resume();
    if (this.musicTimer === null) this.musicTimer = window.setInterval(() => this.musicStep(), 240);
  }

  setStage(stage: number) {
    this.stage = Math.max(0, Math.min(4, stage));
    this.step = 0;
  }

  setMuted(muted: boolean) { this.muted = muted; }

  stop() {
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
    void this.context?.close();
    this.context = null;
  }

  private tone(frequency: number, duration: number, volume: number, wave: OscillatorType = "sine", endFrequency?: number) {
    const context = this.context;
    if (!context || this.muted) return;
    const now = context.currentTime;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(frequency, now);
    if (endFrequency) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(context.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private noise(duration: number, volume: number, cutoff: number) {
    const context = this.context;
    if (!context || this.muted) return;
    const length = Math.ceil(context.sampleRate * duration);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    filter.type = "lowpass";
    filter.frequency.value = cutoff;
    gain.gain.value = volume;
    source.buffer = buffer;
    source.connect(filter).connect(gain).connect(context.destination);
    source.start();
  }

  private musicStep() {
    const note = scales[this.stage][this.step % 8];
    const root = roots[this.stage];
    if (this.step % 2 === 0) this.tone(root / 2, 0.35, 0.022, "triangle");
    this.tone(root * Math.pow(2, note / 12), 0.19, 0.018, this.stage === 4 ? "triangle" : "sine");
    if (this.step % 4 === 0) this.tone(75, 0.12, 0.042, "sine", 34);
    if (this.step % 4 === 2) this.noise(0.07, 0.008, 1500);
    this.step++;
  }

  play(event: BrawlEvent, fighter: FighterId) {
    if (event.type === "jump") this.tone(190, 0.1, 0.035, "triangle", 290);
    if (event.type === "land") this.noise(0.08, 0.025, 700);
    if (event.type === "step") this.noise(0.035, 0.008, 420);
    if (event.type === "guard") { this.tone(520, 0.12, 0.035, "triangle", 270); this.noise(0.07, 0.012, 2400); }
    if (event.type === "hit") { this.tone(125, 0.13, 0.065, "sawtooth", 52); this.noise(0.08, 0.03, 2100); }
    if (event.type === "ko") this.tone(105, 0.5, 0.07, "sawtooth", 34);
    if (event.type === "flee") this.tone(470, 0.22, 0.025, "triangle", 740);
    if (event.type === "drop") { this.tone(260, 0.14, 0.025, "triangle", 110); this.noise(0.08, 0.01, 1200); }
    if (event.type === "pickup") { this.tone(420, 0.13, 0.035, "triangle", 690); this.tone(680, 0.17, 0.018, "sine", 840); }
    if (event.type === "weapon_break") { this.noise(0.17, 0.024, 2800); this.tone(310, 0.18, 0.023, "sawtooth", 95); }
    if (event.type === "wave") { this.tone(120, 0.35, 0.045, "triangle", 230); this.tone(240, 0.3, 0.02, "sine", 410); }
    if (event.type !== "attack") return;
    if (event.source === "enemy") {
      if (event.attackKind === "punch") { this.noise(0.08, event.kind === "boss" ? 0.032 : 0.02, 1100); this.tone(170, 0.1, 0.023, "triangle", 80); }
      else if (event.attackKind === "kick") { this.noise(0.13, event.kind === "boss" ? 0.038 : 0.025, 850); this.tone(125, 0.16, 0.028, "sawtooth", 52); }
      else {
        const frequencies = [410, 310, 760, 95, 240];
        const waves: OscillatorType[] = ["triangle", "sine", "square", "sawtooth", "triangle"];
        const strength = event.kind === "boss" ? 1 : event.kind === "bocil" ? 0.3 : 0.55;
        this.tone(frequencies[this.stage], 0.38 * strength, 0.055 * strength, waves[this.stage], [180, 130, 270, 42, 75][this.stage]);
        if (this.stage === 2 || this.stage === 4) this.tone(frequencies[this.stage] * 1.5, 0.2, 0.025 * strength, "square", 150);
        this.noise(0.18, 0.016 * strength, [1200, 2300, 3200, 500, 1500][this.stage]);
      }
      return;
    }
    if (event.move === "punch") { this.noise(event.weapon ? 0.11 : 0.07, event.weapon ? 0.04 : 0.028, event.weapon === "golok" ? 3100 : 1200); this.tone(event.weapon === "pentungan" ? 105 : 230, 0.1, 0.025, "triangle", 75); }
    if (event.move === "kick") { this.noise(0.12, 0.035, 900); this.tone(175, 0.14, 0.024, "triangle", 75); }
    if (!event.move?.startsWith("special") && event.move !== "ultimate") return;
    const large = event.move === "ultimate";
    if (fighter === "raka") { this.tone(190, large ? 0.65 : 0.28, large ? 0.08 : 0.055, "sawtooth", large ? 58 : 75); this.noise(0.22, 0.018, 1100); }
    if (fighter === "nala") { this.tone(370, large ? 0.7 : 0.38, 0.055, "sine", large ? 135 : 220); this.noise(0.28, 0.015, 2300); }
    if (fighter === "bima") { this.tone(105, large ? 0.8 : 0.4, 0.075, "triangle", 38); this.noise(0.2, 0.025, 650); }
    if (fighter === "sari") { this.tone(740, large ? 0.55 : 0.22, 0.045, "square", 165); this.tone(490, 0.13, 0.025, "square", 790); }
  }
}
