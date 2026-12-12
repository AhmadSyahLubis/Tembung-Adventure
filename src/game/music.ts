type Chord = readonly [root: number, third: 3 | 4];
type Pitch = number | null;

export type MusicTrack = {
  bpm: number;
  root: number;
  lead: OscillatorType;
  harmony: readonly Chord[];
  phrases: readonly [readonly Pitch[], readonly Pitch[]];
  bass: readonly number[];
  kick: readonly number[];
  snare: readonly number[];
  hats: readonly number[];
};

export const lobbyMusic: MusicTrack = {
  bpm: 92, root: 57, lead: "triangle",
  harmony: [[0, 3], [5, 3], [8, 4], [7, 4]],
  phrases: [
    [7, null, null, 3, null, 7, null, null, 12, null, 10, null, 7, null, null, null],
    [7, null, 12, null, null, 10, null, 7, null, null, 5, null, 2, null, null, null],
  ],
  bass: [0, 6, 10], kick: [0, 10], snare: [8], hats: [2, 6, 10, 14],
};

// The arrangements follow the stage order in data.ts.
export const stageMusic: readonly MusicTrack[] = [
  {
    bpm: 124, root: 50, lead: "triangle",
    harmony: [[0, 3], [0, 3], [5, 3], [7, 4]],
    phrases: [
      [12, null, 15, 17, null, 15, null, 12, 10, null, 12, null, 7, null, null, null],
      [17, null, 15, null, 12, null, 15, 17, 19, null, null, 15, 12, null, 10, null],
    ],
    bass: [0, 3, 6, 8, 11, 14], kick: [0, 6, 8, 11], snare: [4, 12], hats: [2, 6, 10, 14, 15],
  },
  {
    bpm: 104, root: 52, lead: "sine",
    harmony: [[0, 3], [10, 4], [5, 3], [7, 3]],
    phrases: [
      [7, null, null, 9, null, 12, null, null, 14, null, 12, null, 9, null, 7, null],
      [12, null, 14, null, null, 16, null, 12, null, 9, null, 7, null, null, 4, null],
    ],
    bass: [0, 5, 8, 13], kick: [0, 8, 13], snare: [6, 12], hats: [2, 5, 10, 15],
  },
  {
    bpm: 144, root: 47, lead: "square",
    harmony: [[0, 3], [3, 4], [8, 4], [7, 4]],
    phrases: [
      [12, 12, null, 15, 19, null, null, 17, 15, null, 12, 10, null, 7, null, 10],
      [12, null, 19, null, 22, 19, null, 17, 15, null, 17, null, 12, 10, 7, null],
    ],
    bass: [0, 2, 4, 6, 8, 10, 12, 14], kick: [0, 3, 8, 10], snare: [4, 12], hats: [2, 5, 6, 9, 11, 14, 15],
  },
  {
    bpm: 116, root: 48, lead: "triangle",
    harmony: [[0, 4], [5, 4], [0, 4], [7, 4]],
    phrases: [
      [4, null, 7, null, 9, 7, null, 4, 7, null, null, 9, 12, null, 9, null],
      [12, null, 9, 7, null, 4, null, 7, null, 9, null, null, 7, 4, 2, null],
    ],
    bass: [0, 3, 7, 8, 11, 14], kick: [0, 7, 10], snare: [4, 12, 15], hats: [2, 6, 9, 13],
  },
  {
    bpm: 132, root: 45, lead: "sawtooth",
    harmony: [[0, 3], [8, 4], [5, 3], [7, 4]],
    phrases: [
      [12, null, null, 19, null, 15, 12, null, 10, null, 15, null, 19, null, null, 10],
      [24, null, 19, null, 15, 17, null, 19, 22, null, null, 15, 12, null, 7, null],
    ],
    bass: [0, 4, 6, 8, 12, 14], kick: [0, 4, 8, 12], snare: [4, 12], hats: [2, 6, 7, 10, 14, 15],
  },
  {
    bpm: 110, root: 50, lead: "triangle",
    harmony: [[0, 3], [5, 3], [8, 4], [7, 4]],
    phrases: [
      [12, null, 15, null, 17, 15, null, 12, 10, null, 7, null, 10, 12, null, null],
      [17, null, 19, null, 15, 12, null, 15, 17, null, 15, null, 12, null, 10, null],
    ],
    bass: [0, 3, 6, 8, 11, 14], kick: [0, 7, 8, 11], snare: [4, 12], hats: [2, 6, 10, 14],
  },
  {
    bpm: 122, root: 53, lead: "sine",
    harmony: [[0, 4], [5, 4], [9, 3], [7, 4]],
    phrases: [
      [7, 9, null, 12, null, 9, 7, null, 4, 7, null, 9, null, 7, 4, null],
      [12, null, 16, 14, null, 12, 9, null, 7, 9, null, 12, 9, null, 7, null],
    ],
    bass: [0, 3, 5, 8, 11, 13], kick: [0, 5, 8, 13], snare: [4, 12, 15], hats: [2, 6, 9, 13, 15],
  },
  {
    bpm: 147, root: 46, lead: "square",
    harmony: [[0, 3], [10, 4], [6, 4], [7, 4]],
    phrases: [
      [12, null, 12, 15, 18, null, 17, 15, 12, null, 10, null, 12, 15, null, 7],
      [24, null, 22, 19, 18, 19, null, 15, 17, 15, null, 12, 10, null, 7, null],
    ],
    bass: [0, 2, 4, 7, 8, 10, 12, 14], kick: [0, 3, 7, 8, 11], snare: [4, 12], hats: [2, 5, 6, 9, 13, 15],
  },
  {
    bpm: 106, root: 48, lead: "triangle",
    harmony: [[0, 3], [5, 3], [8, 4], [10, 4]],
    phrases: [
      [7, null, 10, 12, null, 10, null, 7, 5, null, 7, null, 10, 12, null, null],
      [15, null, 12, 10, null, 7, 10, null, 12, null, 10, 7, null, 5, 3, null],
    ],
    bass: [0, 4, 7, 8, 13], kick: [0, 7, 10], snare: [5, 12], hats: [2, 6, 9, 11, 14],
  },
  {
    bpm: 139, root: 42, lead: "sawtooth",
    harmony: [[0, 3], [8, 4], [6, 4], [7, 4]],
    phrases: [
      [12, null, 15, 18, null, 19, 18, null, 15, 12, null, 10, null, 12, null, 7],
      [24, null, 22, 19, 18, null, 19, 22, 24, null, 18, 15, 17, null, 12, null],
    ],
    bass: [0, 2, 4, 6, 8, 10, 12, 14], kick: [0, 3, 6, 8, 11, 14], snare: [4, 12, 15], hats: [2, 5, 7, 10, 13, 15],
  },
];

export function musicNotes(track: MusicTrack, step: number) {
  const bar = Math.floor(step / 16) % 8;
  const beat = step % 16;
  const [offset, third] = track.harmony[bar % track.harmony.length];
  const root = track.root + offset;
  const phrase = track.phrases[Math.floor(bar / 4)];
  const turnaround = bar === 3 || bar === 7;
  const melody = turnaround && beat >= 12
    ? ([third + offset + 12, null, offset + 7, bar === 7 ? 11 : null] as const)[beat - 12]
    : phrase[beat];
  const nextNote = phrase.findIndex((note, index) => index > beat && note !== null);
  const chord = [root, root + third, root + 7, root + 12];
  const chordVoice = [0, 2, 1, 3][(Math.floor(beat / 2) + bar) % 4];
  const arpeggio = beat % 2 === 0 && (bar >= 4 || melody === null) ? chord[chordVoice] + 12 : null;
  return {
    lead: melody === null ? null : track.root + melody,
    leadLength: Math.max(0.82, Math.min(2.65, (nextNote === -1 ? 16 : nextNote) - beat - 0.13)),
    bass: track.bass.includes(beat) ? root - (beat === 0 || beat === 8 || (bar % 2 === 0 && beat < 8) ? 12 : beat === 14 ? 0 : 5) : null,
    chord: beat === 0 ? chord.slice(0, 3) : [],
    arpeggio,
    kick: track.kick.includes(beat),
    snare: track.snare.includes(beat),
    hat: track.hats.includes(beat),
    hatAccent: beat % 4 === 2 ? 1 : 0.56,
    fill: turnaround && (beat === 13 || beat === 15) ? (beat === 13 ? 165 : 118) : null,
  };
}

export const noteFrequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
