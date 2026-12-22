import type { FighterId } from "./combat";
import { isBossKind, type BrawlEvent } from "./brawl";
import { isAbility } from "./abilities";
import { elementalCues, fighterSound, stageSound } from "./elementSound";
import { lobbyMusic, musicNotes, noteFrequency, stageMusic } from "./music";

const musicLevel = (subdued: boolean) => subdued ? 0.25 : 0.68;
const lobbySongUrl = "/game/audio/maju-lagi.mp3";
const musicFadeTime = 0.42;
export type LobbyPlayback = "idle" | "loading" | "playing" | "unavailable";

export function fightSoundNames(event: BrawlEvent, fighter: FighterId, stage: number): string[] {
  if (event.type === "shield" || event.type === "dash") return [];
  if (event.type === "land") return [`land_${isBossKind(event.kind) ? "boss" : event.kind === "preman" ? "preman" : "hero"}`];
  if (event.type === "charge") return [event.move === "ultimate" ? "charge_ultimate" : "charge_skill"];
  if (event.type !== "attack") return [event.type];

  const cues = event.finisher ? [`finisher_${event.finisher}`] : [];
  const role = isBossKind(event.kind) ? "boss" : "hero";
  if (isAbility(event.move)) {
    const variant = event.source === "hero" ? fighterSound[fighter] : `boss_${stageSound[stage]}`;
    cues.push(`elem_${variant}_${event.move}`);
  } else if (event.move === "punch" || event.attackKind === "punch") cues.push(`punch_${role}`);
  else if (event.move === "kick" || event.attackKind === "kick") cues.push(`kick_${event.kickStyle ?? "front"}_${role}`);
  else cues.push(event.kind === "bocil" ? "attack_bocil" : "attack_preman_special");
  return cues;
}

export class GameAudio {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private music: GainNode | null = null;
  private phrase: GainNode | null = null;
  private musicTimer: number | null = null;
  private nextNote = 0;
  private step = 0;
  private stage: number | null = null;
  private playLobbySong = true;
  private subdued = false;
  private muted = false;
  private noiseBuffer: AudioBuffer | null = null;
  private lobbyBuffer: AudioBuffer | null = null;
  private lobbyLoad: AbortController | null = null;
  private musicSource: AudioBufferSourceNode | null = null;
  private lobbyFailed = false;
  private loadingStageTrack = false;
  private samplesAbort = new AbortController();
  private readonly samples = new Map<string, Promise<AudioBuffer | null>>();

  constructor(private readonly onLobbyPlayback: (status: LobbyPlayback) => void) {}

  start() {
    if (typeof AudioContext === "undefined") return;
    if (!this.context) {
      const context = new AudioContext();
      this.context = context;
      context.onstatechange = () => this.reportLobbyPlayback();
      this.master = context.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;
      const compressor = context.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 3;
      compressor.attack.value = 0.006;
      compressor.release.value = 0.19;
      this.master.connect(compressor).connect(context.destination);
      this.noiseBuffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
      const noise = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1;
      this.music = context.createGain();
      this.music.gain.value = musicLevel(this.subdued);
      this.music.connect(this.master);
      this.restartMusic();
      this.musicTimer = window.setInterval(() => this.scheduleMusic(), 25);
    }
    if (this.context.state !== "running" && this.context.state !== "closed") void this.context.resume().catch(() => {});
  }

  setScene(stage: number | null, subdued: boolean, playLobbySong: boolean) {
    if (stage !== this.stage || playLobbySong !== this.playLobbySong) {
      this.stage = stage;
      this.playLobbySong = playLobbySong;
      this.restartMusic();
    }
    if (subdued !== this.subdued) {
      this.subdued = subdued;
      this.fade(this.music, musicLevel(subdued));
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.fade(this.master, muted ? 0 : 0.85, 0.015);
    this.reportLobbyPlayback();
  }

  playLobby() {
    this.start();
    if (this.context && this.playLobbySong) void this.loadLobbySong(this.context);
  }

  private reportLobbyPlayback() {
    let status: LobbyPlayback = "idle";
    if (this.playLobbySong && !this.muted) {
      if (this.musicSource && this.context?.state === "running") status = "playing";
      else if (this.lobbyLoad) status = "loading";
      else if (this.lobbyFailed) status = "unavailable";
    }
    this.onLobbyPlayback(status);
  }

  private fade(node: GainNode | null, value: number, seconds = 0.07) {
    const context = this.context;
    if (!context || !node) return;
    node.gain.cancelScheduledValues(context.currentTime);
    node.gain.setTargetAtTime(value, context.currentTime, seconds);
  }

  private async loadLobbySong(context: AudioContext) {
    if (this.lobbyLoad || this.lobbyBuffer) return;
    const load = new AbortController();
    this.lobbyLoad = load;
    this.lobbyFailed = false;
    this.reportLobbyPlayback();
    try {
      const response = await fetch(lobbySongUrl, { signal: load.signal });
      if (!response.ok) throw new Error(`Lobby music returned ${response.status}`);
      const buffer = await context.decodeAudioData(await response.arrayBuffer());
      if (this.context !== context) return;
      this.lobbyBuffer = buffer;
      if (this.playLobbySong) this.restartMusic();
    } catch {
      if (!load.signal.aborted) this.lobbyFailed = true;
    } finally {
      if (this.lobbyLoad === load) {
        this.lobbyLoad = null;
        this.reportLobbyPlayback();
      }
    }
  }

  private restartMusic() {
    const context = this.context;
    if (!context || !this.music) return;
    const previous = this.phrase;
    if (previous) {
      this.fade(previous, 0);
      window.setTimeout(() => previous.disconnect(), musicFadeTime * 1000);
    }
    this.musicSource?.stop(context.currentTime + musicFadeTime);
    this.musicSource = null;
    this.loadingStageTrack = false;
    this.phrase = context.createGain();
    this.phrase.gain.value = 0;
    this.phrase.connect(this.music);
    this.fade(this.phrase, 1);
    if (this.playLobbySong) {
      if (this.lobbyBuffer) {
        this.playTrack(context, this.lobbyBuffer, this.phrase);
        this.reportLobbyPlayback();
        return;
      }
      void this.loadLobbySong(context);
    } else if (this.stage !== null) {
      this.loadingStageTrack = true;
      void this.loadStageTrack(context, this.phrase, this.stage);
    }
    this.nextNote = context.currentTime + 0.04;
    this.step = 0;
    this.reportLobbyPlayback();
  }

  private loadSample(context: AudioContext, path: string) {
    const existing = this.samples.get(path);
    if (existing) return existing;
    const load = fetch(`/game/audio/${path}.wav`, { signal: this.samplesAbort.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Audio returned ${response.status}`);
        return response.arrayBuffer();
      })
      .then((bytes) => context.decodeAudioData(bytes))
      .catch(() => {
        if (this.samples.get(path) === load) this.samples.delete(path);
        return null;
      });
    this.samples.set(path, load);
    return load;
  }

  private playTrack(context: AudioContext, buffer: AudioBuffer, output: GainNode) {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(output);
    source.start();
    this.musicSource = source;
  }

  private async loadStageTrack(context: AudioContext, output: GainNode, stage: number) {
    const buffer = await this.loadSample(context, `bgm/stage_${stage}`);
    if (this.context !== context || this.phrase !== output) return;
    this.loadingStageTrack = false;
    if (buffer) this.playTrack(context, buffer, output);
  }

  stop() {
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
    this.lobbyLoad?.abort();
    this.lobbyLoad = null;
    this.lobbyBuffer = null;
    this.musicSource = null;
    this.loadingStageTrack = false;
    this.samplesAbort.abort();
    this.samplesAbort = new AbortController();
    this.samples.clear();
    this.lobbyFailed = false;
    if (this.context) {
      this.context.onstatechange = null;
      void this.context.close();
    }
    this.context = null;
    this.master = null;
    this.music = null;
    this.phrase = null;
    this.noiseBuffer = null;
  }

  private tone(frequency: number, duration: number, volume: number, wave: OscillatorType = "sine", endFrequency?: number, at?: number, output = this.master, attack = 0.012) {
    const context = this.context;
    if (!context || !output) return;
    const now = at ?? context.currentTime;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(frequency, now);
    if (endFrequency) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), now + Math.min(attack, duration * 0.35));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(output);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private noise(duration: number, volume: number, cutoff: number, at?: number, output = this.master, type: BiquadFilterType = "lowpass", endCutoff = cutoff) {
    const context = this.context;
    const buffer = this.noiseBuffer;
    if (!context || !output || !buffer) return;
    const start = at ?? context.currentTime;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    filter.type = type;
    if (type === "bandpass") filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(cutoff, start);
    filter.frequency.exponentialRampToValueAtTime(endCutoff, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + Math.min(0.014, duration * 0.22));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.buffer = buffer;
    source.connect(filter).connect(gain).connect(output);
    source.start(start, Math.random() * (buffer.duration - duration), duration);
  }

  private scheduleMusic() {
    const context = this.context;
    const output = this.phrase;
    if (context?.state !== "running" || !output || this.musicSource || this.loadingStageTrack || (this.stage === null && !this.playLobbySong)) return;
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
        this.tone(noteFrequency(pitch), interval * 18, 0.024, "sine", undefined, at, output, interval * 2.5);
      }
      if (notes.bass !== null) {
        const hz = noteFrequency(notes.bass);
        this.tone(hz, interval * 2.6, 0.09, "sine", undefined, at, output);
        this.tone(hz * 2, interval * 1.4, 0.027, "triangle", undefined, at, output);
      }
      if (notes.lead !== null) {
        const hz = noteFrequency(notes.lead);
        const length = interval * notes.leadLength;
        const bright = track.lead === "square" || track.lead === "sawtooth";
        this.tone(hz, length, 0.055, "triangle", undefined, at, output);
        this.tone(hz * (bright ? 1 : 2), length * 0.65, bright ? 0.012 : 0.024, track.lead, undefined, at, output);
        this.tone(hz, length, 0.013, "sine", undefined, at + interval * 2.95, output);
      }
      if (notes.arpeggio !== null) this.tone(noteFrequency(notes.arpeggio), interval * 1.7, 0.025, "sine", undefined, at, output, 0.004);
      if (notes.kick) this.tone(135, 0.16, 0.132, "sine", 37, at, output, 0.004);
      if (notes.snare) {
        this.noise(0.15, 0.105, 2100, at, output, "bandpass", 2800);
        this.tone(180, 0.09, 0.034, "triangle", 103, at, output, 0.004);
      }
      if (notes.hat) this.noise(0.055, 0.036 * notes.hatAccent, 5800, at + interval * 0.07, output, "highpass");
      if (notes.fill !== null) this.tone(notes.fill, 0.13, 0.082, "triangle", notes.fill / 2, at, output, 0.005);
      this.step = (this.step + 1) % 128;
      this.nextNote += interval;
    }
  }

  play(event: BrawlEvent, fighter: FighterId) {
    const context = this.context;
    const output = this.master;
    const stage = this.stage;
    if (!context || !output || this.muted) return;
    const cues = fightSoundNames(event, fighter, stage ?? 0);
    if (!cues.length) return;
    void Promise.all(cues.map((cue) => this.loadSample(context, `sfx/${cue}`))).then((buffers) => {
      if (this.context !== context || this.stage !== stage || this.muted) return;
      if (buffers.some((buffer) => !buffer)) {
        this.playSynthesized(event, fighter);
        return;
      }
      for (const buffer of buffers) {
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.connect(output);
        source.onended = () => source.disconnect();
        source.start();
      }
    });
  }

  private playSynthesized(event: BrawlEvent, fighter: FighterId) {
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
    const move = event.move;
    const boss = event.kind === "boss";
    if (event.finisher) {
      const sweep = event.finisher === "sweep";
      this.noise(sweep ? 0.22 : 0.12, 0.18, sweep ? 2350 : 1500, undefined, this.master, "bandpass", 520);
      this.tone(event.finisher === "stagger" ? 148 : 103, 0.19, 0.076, "triangle", 43);
    }
    if (isAbility(move)) {
      const element = event.source === "hero" ? fighterSound[fighter] : stageSound[this.stage ?? 0];
      const start = this.context?.currentTime;
      if (start === undefined) return;
      const pitch = boss ? 0.84 : 1;
      const stretch = boss ? 1.15 : 1;
      for (const layer of elementalCues[element][move]) {
        const at = start + layer.delay * stretch;
        const duration = layer.duration * stretch;
        if (layer.kind === "tone") this.tone(layer.start * pitch, duration, layer.volume, layer.wave, layer.end * pitch, at, this.master, 0.005);
        else this.noise(duration, layer.volume, layer.start * pitch, at, this.master, layer.filter, layer.end * pitch);
      }
      return;
    }
    if (move === "punch" || event.attackKind === "punch") {
      this.noise(0.08, boss ? 0.1 : 0.076, 1800, undefined, this.master, "bandpass", 640);
      this.tone(boss ? 148 : 230, 0.1, 0.035, "triangle", 75);
    } else if (move === "kick" || event.attackKind === "kick") {
      const spin = event.kickStyle === "spin";
      const high = event.kickStyle === "high";
      this.noise(spin ? 0.21 : 0.14, spin ? 0.19 : 0.14, high ? 2800 : 1550, undefined, this.master, "bandpass", spin ? 470 : 790);
      this.tone(boss ? 118 : 175, 0.15, 0.042, "triangle", 62);
    } else {
      this.noise(0.12, 0.09, 1960, undefined, this.master, "bandpass", 790);
      this.tone(event.kind === "bocil" ? 425 : 170, 0.17, 0.04, "triangle", 105);
    }
  }
}
