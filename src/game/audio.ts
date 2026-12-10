import type { FighterId } from "./combat";
import type { BrawlEvent } from "./brawl";
import { isAbility } from "./abilities";
import { lobbyMusic, musicNotes, noteFrequency, stageMusic } from "./music";

export class GameAudio {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private music: GainNode | null = null;
  private phrase: GainNode | null = null;
  private musicTimer: number | null = null;
  private nextNote = 0;
  private step = 0;
  private stage: number | null = null;
  private subdued = false;
  private muted = false;

  start() {
    if (typeof AudioContext === "undefined") return;
    if (!this.context) {
      const context = new AudioContext();
      this.context = context;
      this.master = context.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;
      this.master.connect(context.destination);
      this.music = context.createGain();
      this.music.gain.value = this.subdued ? 0.35 : 1;
      this.music.connect(this.master);
      this.restartMusic();
      this.musicTimer = window.setInterval(() => this.scheduleMusic(), 25);
    }
    if (this.context.state === "suspended") void this.context.resume().catch(() => {});
  }

  setScene(stage: number | null, subdued: boolean) {
    if (stage !== this.stage) {
      this.stage = stage;
      this.restartMusic();
    }
    if (subdued !== this.subdued) {
      this.subdued = subdued;
      this.fade(this.music, subdued ? 0.35 : 1);
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.fade(this.master, muted ? 0 : 0.85, 0.015);
  }

  private fade(node: GainNode | null, value: number, seconds = 0.07) {
    const context = this.context;
    if (!context || !node) return;
    node.gain.cancelScheduledValues(context.currentTime);
    node.gain.setTargetAtTime(value, context.currentTime, seconds);
  }

  private restartMusic() {
    const context = this.context;
    if (!context || !this.music) return;
    const previous = this.phrase;
    if (previous) {
      this.fade(previous, 0);
      window.setTimeout(() => previous.disconnect(), 420);
    }
    this.phrase = context.createGain();
    this.phrase.gain.value = 0;
    this.phrase.connect(this.music);
    this.fade(this.phrase, 1);
    this.nextNote = context.currentTime + 0.04;
    this.step = 0;
  }

  stop() {
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
    void this.context?.close();
    this.context = null;
    this.master = null;
    this.music = null;
    this.phrase = null;
  }

  private tone(frequency: number, duration: number, volume: number, wave: OscillatorType = "sine", endFrequency?: number, at?: number, output = this.master) {
    const context = this.context;
    if (!context || !output) return;
    const now = at ?? context.currentTime;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(frequency, now);
    if (endFrequency) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(output);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private noise(duration: number, volume: number, cutoff: number, at?: number, output = this.master) {
    const context = this.context;
    if (!context || !output) return;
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
    source.connect(filter).connect(gain).connect(output);
    source.start(at ?? context.currentTime);
  }

  private scheduleMusic() {
    const context = this.context;
    const output = this.phrase;
    if (context?.state !== "running" || !output) return;
    const track = this.stage === null ? lobbyMusic : stageMusic[this.stage];
    const interval = 60 / track.bpm / 4;
    if (this.nextNote < context.currentTime) {
      const missed = Math.ceil((context.currentTime - this.nextNote) / interval);
      this.step += missed;
      this.nextNote += missed * interval;
    }

    while (this.nextNote < context.currentTime + 0.12) {
      const at = this.nextNote;
      const notes = musicNotes(track, this.step);
      for (const pitch of notes.chord) {
        this.tone(noteFrequency(pitch), interval * 14, 0.013, "sine", undefined, at, output);
      }
      if (notes.bass !== null) this.tone(noteFrequency(notes.bass), interval * 1.8, 0.045, "triangle", undefined, at, output);
      if (notes.lead !== null) {
        const volume = track.lead === "square" || track.lead === "sawtooth" ? 0.02 : 0.032;
        this.tone(noteFrequency(notes.lead), interval * 0.96, volume, track.lead, undefined, at, output);
      }
      if (notes.kick) this.tone(105, 0.14, 0.065, "sine", 38, at, output);
      if (notes.snare) this.noise(0.13, 0.035, 2800, at, output);
      if (notes.hat) this.noise(0.038, 0.015, 6500, at, output);
      this.step = (this.step + 1) % 128;
      this.nextNote += interval;
    }
  }

  play(event: BrawlEvent, fighter: FighterId) {
    if (this.muted) return;
    if (event.type === "jump") this.tone(190, 0.1, 0.035, "triangle", 290);
    if (event.type === "land") {
      if (event.kind === "boss") {
        this.noise(0.15, 0.043, 520);
        this.tone(91, 0.2, 0.065, "triangle", 37);
      } else if (event.kind === "preman") this.noise(0.1, 0.026, 580);
      else this.noise(0.08, 0.025, 700);
    }
    if (event.type === "step") this.noise(0.035, 0.008, 420);
    if (event.type === "guard") { this.tone(520, 0.12, 0.035, "triangle", 270); this.noise(0.07, 0.012, 2400); }
    if (event.type === "hit") { this.tone(125, 0.13, 0.065, "sawtooth", 52); this.noise(0.08, 0.03, 2100); }
    if (event.type === "ko") this.tone(105, 0.5, 0.07, "sawtooth", 34);
    if (event.type === "flee") this.tone(470, 0.22, 0.025, "triangle", 740);
    if (event.type === "wave") { this.tone(120, 0.35, 0.045, "triangle", 230); this.tone(240, 0.3, 0.02, "sine", 410); }
    if (event.type === "charge") {
      const ultimate = event.move === "ultimate";
      this.tone(ultimate ? 98 : 207, ultimate ? 0.55 : 0.2, ultimate ? 0.055 : 0.023, "triangle", ultimate ? 245 : 306);
      if (ultimate) this.tone(147, 0.48, 0.026, "sine", 392);
    }
    if (event.type !== "attack") return;
    if (event.source === "enemy") {
      if (event.attackKind === "punch") { this.noise(0.08, event.kind === "boss" ? 0.032 : 0.02, 1100); this.tone(170, 0.1, 0.023, "triangle", 80); }
      else if (event.attackKind === "kick") { this.noise(0.13, event.kind === "boss" ? 0.038 : 0.025, 850); this.tone(125, 0.16, 0.028, "sawtooth", 52); }
      else {
        const stage = this.stage ?? 0;
        const frequencies = [410, 310, 760, 95, 240];
        const waves: OscillatorType[] = ["triangle", "sine", "square", "sawtooth", "triangle"];
        const strength = event.kind === "boss" ? 1 : event.kind === "bocil" ? 0.3 : 0.55;
        const pitch = event.move === "special2" ? 1.32 : event.move === "special3" ? 0.71 : 1;
        const duration = event.move === "ultimate" ? 0.64 : event.move === "special2" ? 0.23 : 0.38;
        this.tone(frequencies[stage] * pitch, duration * strength, 0.055 * strength, waves[stage], [180, 130, 270, 42, 75][stage] * pitch);
        if (event.move === "ultimate") {
          this.tone(92, 0.55, 0.065, "triangle", 32);
          this.noise(0.29, 0.035, 3200);
        }
        if (stage === 2 || stage === 4) this.tone(frequencies[stage] * 1.5, 0.2, 0.025 * strength, "square", 150);
        this.noise(0.18, 0.016 * strength, [1200, 2300, 3200, 500, 1500][stage]);
      }
      return;
    }
    if (event.move === "punch") { this.noise(0.07, 0.028, 1200); this.tone(230, 0.1, 0.025, "triangle", 75); }
    if (event.move === "kick") { this.noise(0.12, 0.035, 900); this.tone(175, 0.14, 0.024, "triangle", 75); }
    if (!isAbility(event.move)) return;
    if (fighter === "fatih") {
      const wind = { special1: [1550, 0.21, 310, 520], special2: [1250, 0.33, 420, 270], special3: [950, 0.4, 540, 190], ultimate: [780, 0.68, 385, 92] }[event.move];
      this.noise(wind[1], 0.035, wind[0]);
      this.tone(wind[2], wind[1], 0.028, "sine", wind[3]);
      if (event.move === "ultimate") this.tone(118, 0.52, 0.045, "triangle", 43);
      return;
    }
    if (event.move === "special2") {
      const pitch = { raka: 280, nala: 350, bima: 155, sari: 740 }[fighter];
      this.tone(pitch, 0.32, 0.046, "triangle", pitch * 1.45);
      this.noise(0.13, 0.021, fighter === "bima" ? 630 : 2100);
      return;
    }
    if (event.move === "special3") {
      const pitch = { raka: 170, nala: 530, bima: 95, sari: 630 }[fighter];
      this.tone(pitch, 0.46, 0.059, fighter === "nala" ? "sine" : "sawtooth", pitch * 0.43);
      this.tone(pitch * 1.9, 0.19, 0.027, "triangle", pitch * 1.1);
      return;
    }
    const large = event.move === "ultimate";
    if (fighter === "raka") { this.tone(190, large ? 0.65 : 0.28, large ? 0.08 : 0.055, "sawtooth", large ? 58 : 75); this.noise(0.22, 0.018, 1100); }
    if (fighter === "nala") { this.tone(370, large ? 0.7 : 0.38, 0.055, "sine", large ? 135 : 220); this.noise(0.28, 0.015, 2300); }
    if (fighter === "bima") { this.tone(105, large ? 0.8 : 0.4, 0.075, "triangle", 38); this.noise(0.2, 0.025, 650); }
    if (fighter === "sari") { this.tone(740, large ? 0.55 : 0.22, 0.045, "square", 165); this.tone(490, 0.13, 0.025, "square", 790); }
  }
}
