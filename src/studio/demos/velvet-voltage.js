import { withBass } from "../../project/bass.js";
import { newComposition } from "../../project/composition-model.js";
import { withGuitar } from "../../project/guitar.js";
import { harmonyCredits } from "../../project/studio-harmony.js";
import { emptyPattern } from "../../project/studio-model.js";
import { jazzKit } from "../../project/studio-registry.js";

const chords = {
  am9: ["g3", "b3", "c4"],
  d9: ["e3", "a3", "c4"],
  fmaj7: ["e3", "a3", "c4"],
  g13: ["e3", "f3", "b3"],
};

const drums = {
  entrance: {
    kick: { 8: 0.66, 14: 0.52 },
    rim: { 4: 0.45, 12: 0.62 },
    "closed-hat": { 6: 0.38, 10: 0.55, 14: 0.58 },
  },
  pocket: {
    kick: { 0: 0.81, 7: 0.55, 8: 0.69, 14: 0.57 },
    snare: { 4: 0.78, 11: 0.26, 12: 0.81 },
    "closed-hat": {
      0: 0.52,
      2: 0.37,
      4: 0.59,
      6: 0.39,
      8: 0.55,
      10: 0.42,
      12: 0.59,
      14: 0.46,
    },
  },
  shuffle: {
    kick: { 0: 0.76, 6: 0.58, 9: 0.68, 14: 0.64 },
    snare: { 4: 0.79, 10: 0.33, 12: 0.86 },
    "closed-hat": {
      0: 0.48,
      2: 0.4,
      4: 0.55,
      6: 0.48,
      8: 0.46,
      11: 0.35,
      12: 0.57,
      15: 0.43,
    },
  },
  ride: {
    kick: { 0: 0.81, 6: 0.68, 8: 0.76, 11: 0.54, 14: 0.64 },
    snare: { 4: 0.82, 9: 0.32, 12: 0.86 },
    "open-hat": { 0: 0.56, 4: 0.63, 8: 0.54, 12: 0.68 },
    "closed-hat": { 2: 0.41, 6: 0.4, 10: 0.36, 14: 0.49 },
  },
  turnaround: {
    kick: { 0: 0.81, 7: 0.64, 8: 0.74 },
    snare: { 4: 0.79, 12: 0.82, 15: 0.51 },
    "open-hat": { 0: 0.53, 4: 0.59, 8: 0.54 },
    tom: { 10: 0.48, 13: 0.69, 14: 0.64 },
  },
  break: {
    kick: { 0: 0.64 },
    rim: { 6: 0.57, 12: 0.63 },
  },
  return: {
    kick: { 0: 0.88, 6: 0.77, 8: 0.78, 14: 0.65 },
    snare: { 4: 0.81, 10: 0.37, 12: 0.86 },
    clap: { 0: 0.63 },
    "open-hat": { 4: 0.55, 8: 0.66, 12: 0.72 },
    shaker: { 6: 0.52, 14: 0.56 },
  },
  ending: { kick: { 0: 0.76 }, rim: { 0: 0.59 }, "open-hat": { 0: 0.51 } },
};

// Each event gives the step, note or voicing, gate in sixteenths, and velocity.
const bass = {
  a: [
    [0, "a1", 4, 0.87],
    [6, "e2", 2, 0.75],
    [8, "a1", 3, 0.89],
    [12, "g2", 1, 0.74],
    [14, "e2", 2, 0.72],
  ],
  d: [
    [0, "d2", 4, 0.89],
    [6, "a1", 2, 0.78],
    [9, "d2", 3, 0.87],
    [13, "e2", 2, 0.78],
  ],
  f: [
    [0, "f1", 4, 0.88],
    [6, "c2", 2, 0.77],
    [8, "a1", 3, 0.82],
    [12, "c2", 2, 0.76],
    [15, "f1", 1, 0.68],
  ],
  g: [
    [0, "g1", 4, 0.89],
    [6, "d2", 2, 0.8],
    [8, "g1", 3, 0.86],
    [12, "b1", 1, 0.76],
    [14, "e2", 2, 0.76],
  ],
  pedal: [
    [0, "a1", 7, 0.7],
    [8, "e2", 5, 0.71],
  ],
  peak: [
    [0, "a1", 3, 0.94],
    [5, "e2", 2, 0.8],
    [8, "a1", 3, 0.92],
    [11, "a2", 2, 0.81],
    [14, "g2", 2, 0.78],
  ],
  end: [[0, "a1", 11, 0.88]],
};

const score = [
  {
    id: "opening",
    name: "Nada Pertama",
    lead: [
      [0, "e4", 3, 0.78],
      [4, "g4", 2, 0.72],
      [7, "a4-bend", 5, 0.87],
      [13, "b4", 1, 0.69],
      [14, "c5", 2, 0.77],
    ],
  },
  {
    id: "answer",
    name: "Band Masuk",
    drums: "entrance",
    bass: "pedal",
    chords: [[0, "am9", 7, 0.49]],
    lead: [
      [3, "b4", 2, 0.77],
      [6, "g4", 2, 0.73],
      [9, "e4", 3, 0.8],
      [14, "g#4", 1, 0.63],
      [15, "a4", 1, 0.81],
    ],
  },
  {
    id: "theme-a",
    name: "Tema Am9",
    drums: "pocket",
    bass: "a",
    chords: [
      [0, "am9", 5, 0.48],
      [10, "am9", 4, 0.43],
    ],
    lead: [
      [2, "e4", 2, 0.87],
      [5, "g4", 1, 0.7],
      [6, "a4", 3, 0.94],
      [9, "c5", 1, 0.81],
      [11, "b4", 2, 0.77],
      [14, "g4", 2, 0.7],
    ],
  },
  {
    id: "theme-d",
    name: "Tema D9",
    drums: "shuffle",
    bass: "d",
    chords: [
      [0, "d9", 3, 0.47],
      [8, "d9", 5, 0.4],
    ],
    lead: [
      [2, "f#4", 2, 0.81],
      [5, "a4", 2, 0.9],
      [8, "c5", 3, 0.87],
      [11, "b4", 1, 0.74],
      [13, "a4", 2, 0.79],
    ],
  },
  {
    id: "theme-f",
    name: "Tema Fmaj7",
    drums: "pocket",
    bass: "f",
    chords: [[0, "fmaj7", 6, 0.47]],
    lead: [
      [2, "a4", 2, 0.81],
      [5, "c5", 3, 0.9],
      [9, "e5", 3, 0.95],
      [12, "d5", 1, 0.72],
      [14, "c5", 2, 0.85],
    ],
  },
  {
    id: "theme-g",
    name: "Tema G13",
    drums: "turnaround",
    bass: "g",
    chords: [
      [0, "g13", 5, 0.5],
      [8, "g13", 3, 0.45],
    ],
    lead: [
      [3, "b4", 3, 0.89],
      [7, "g4", 1, 0.7],
      [8, "f4", 2, 0.76],
      [11, "e4", 3, 0.78],
      [15, "g#4", 1, 0.76],
    ],
  },
  {
    id: "solo-a",
    name: "Lari Am9",
    drums: "ride",
    bass: "a",
    chords: [[0, "am9", 4, 0.42]],
    lead: [
      [1, "a4", 2, 0.93],
      [3, "b4", 1, 0.73],
      [4, "c5", 1, 0.87],
      [5, "d5", 1, 0.74],
      [6, "e5", 3, 0.95],
      [10, "d#5", 1, 0.72],
      [11, "e5", 1, 0.92],
      [12, "g5", 2, 0.96],
      [15, "e5", 1, 0.87],
    ],
  },
  {
    id: "solo-d",
    name: "Jawab di D9",
    drums: "ride",
    bass: "d",
    chords: [[7, "d9", 5, 0.43]],
    lead: [
      [0, "f#5", 3, 0.92],
      [4, "e5", 1, 0.79],
      [5, "d5", 2, 0.86],
      [8, "c5", 1, 0.79],
      [9, "a4", 2, 0.88],
      [12, "f#4", 1, 0.78],
      [13, "g4", 1, 0.73],
      [14, "a4", 2, 0.91],
    ],
  },
  {
    id: "solo-f",
    name: "Bend di Fmaj7",
    drums: "shuffle",
    bass: "f",
    chords: [
      [0, "fmaj7", 5, 0.42],
      [12, "fmaj7", 3, 0.43],
    ],
    lead: [
      [1, "a4-bend", 5, 0.98],
      [7, "c5", 2, 0.86],
      [10, "e5", 2, 0.92],
      [13, "f5", 2, 0.89],
      [15, "e5", 1, 0.7],
    ],
  },
  {
    id: "solo-g",
    name: "Lari Kromatis",
    drums: "turnaround",
    bass: "g",
    chords: [[0, "g13", 5, 0.45]],
    lead: [
      [0, "d5", 2, 0.88],
      [3, "c5", 1, 0.78],
      [4, "b4", 1, 0.88],
      [5, "a#4", 1, 0.68],
      [6, "a4", 1, 0.82],
      [7, "g#4", 1, 0.73],
      [8, "g4", 2, 0.9],
      [11, "f4", 1, 0.69],
      [12, "d#4", 1, 0.72],
      [13, "e4", 3, 0.91],
    ],
  },
  {
    id: "air",
    name: "Gitar Sendiri",
    lead: [
      [0, "a4-bend", 7, 0.96],
      [9, "c5", 2, 0.78],
      [12, "b4", 3, 0.75],
    ],
  },
  {
    id: "small-answer",
    name: "Sahutan Rim",
    drums: "break",
    bass: "pedal",
    lead: [
      [0, "g4", 2, 0.82],
      [3, "e4", 2, 0.79],
      [6, "d#4", 1, 0.72],
      [7, "e4", 2, 0.89],
      [11, "g4", 1, 0.75],
      [13, "b4", 1, 0.78],
      [14, "c5", 2, 0.88],
    ],
  },
  {
    id: "peak-a",
    name: "Bend Puncak",
    drums: "return",
    bass: "peak",
    chords: [[8, "am9", 6, 0.53]],
    lead: [
      [0, "e5-bend", 7, 0.99],
      [8, "g5", 3, 0.97],
      [12, "e5", 2, 0.86],
      [14, "d5", 1, 0.76],
      [15, "c5", 1, 0.82],
    ],
  },
  {
    id: "peak-g",
    name: "Lari Penutup Solo",
    drums: "turnaround",
    bass: "g",
    chords: [[0, "g13", 4, 0.45]],
    lead: [
      [0, "b4", 2, 0.89],
      [2, "d5", 1, 0.87],
      [3, "e5", 1, 0.77],
      [4, "f5", 1, 0.86],
      [5, "g5", 3, 0.98],
      [9, "f5", 1, 0.81],
      [10, "e5", 1, 0.85],
      [11, "d5", 1, 0.78],
      [12, "c5", 1, 0.81],
      [13, "b4", 1, 0.79],
      [14, "g#4", 1, 0.72],
      [15, "a4", 1, 0.96],
    ],
  },
  {
    id: "outro-run",
    name: "Turun ke Am9",
    drums: "ride",
    bass: "a",
    chords: [[0, "am9", 6, 0.43]],
    lead: [
      [0, "c5", 2, 0.88],
      [3, "b4", 1, 0.72],
      [5, "a4", 2, 0.85],
      [8, "g4", 2, 0.78],
      [11, "e4", 3, 0.81],
      [15, "g#4", 1, 0.71],
    ],
  },
  {
    id: "last-note",
    name: "Akor Terakhir",
    drums: "ending",
    bass: "end",
    lead: [[0, ["a4", "e5"], 10, 0.87]],
    chords: [[3, "am9", 8, 0.37]],
  },
];

export function velvetVoltageDemo() {
  const project = withGuitar(withBass(newComposition("Velvet Voltage")));
  project.pack.id = jazzKit.id;
  project.timing.bpm = 112;
  project.timing.swing = 0.05;
  project.master.volume = 0.68;
  Object.assign(project.bass, { volume: 0.56, credits: harmonyCredits.bass });
  Object.assign(project.guitar, {
    volume: 0.93,
    pan: -0.06,
    credits: harmonyCredits.electricGuitar,
  });
  const mix = {
    kick: [0.59, 0],
    snare: [0.55, -0.05],
    "closed-hat": [0.36, -0.36],
    "open-hat": [0.44, 0.35],
    clap: [0.43, 0.39],
    tom: [0.44, 0.21],
    rim: [0.48, -0.13],
    shaker: [0.4, 0.33],
  };
  for (const track of project.tracks) {
    [track.volume, track.pan] = mix[track.role];
  }

  project.patterns = score.map((bar) => {
    const pattern = {
      ...emptyPattern(bar.id, bar.name),
      notes: Array(16).fill(null),
      bassNotes: Array(16).fill(null),
      guitarNotes: Array(16).fill(null),
    };
    for (const [role, hits] of Object.entries(drums[bar.drums] ?? {})) {
      Object.assign(pattern.steps[role], hits);
    }
    for (const [step, pitch, duration, velocity] of bass[bar.bass] ?? []) {
      pattern.bassNotes[step] = { pitch, duration, velocity };
    }
    for (const [step, chord, duration, velocity] of bar.chords ?? []) {
      pattern.guitarNotes[step] = {
        pitches: [...chords[chord]],
        duration,
        velocity,
      };
    }
    for (const [step, pitch, duration, velocity] of bar.lead) {
      pattern.guitarNotes[step] = Array.isArray(pitch)
        ? { pitches: [...pitch], duration, velocity }
        : { pitch, duration, velocity };
    }
    return pattern;
  });

  const theme = ["theme-a", "theme-d", "theme-f", "theme-g"];
  const solo = ["solo-a", "solo-d", "solo-f", "solo-g"];
  const peak = ["peak-a", "solo-d", "solo-f", "peak-g"];
  project.activePattern = "opening";
  project.chain = [...theme, ...solo];
  project.song = {
    version: 1,
    loop: false,
    sections: [
      {
        name: "Pembuka",
        patterns: ["opening", "answer", "theme-a", "theme-g"],
        repeat: 1,
      },
      { name: "Tema", patterns: theme, repeat: 2 },
      { name: "Solo Putaran Pertama", patterns: solo, repeat: 2 },
      {
        name: "Gitar dan Rim",
        patterns: ["air", "small-answer", "solo-f", "solo-g"],
        repeat: 1,
      },
      {
        name: "Puncak Solo",
        patterns: [...peak, "solo-a", "solo-d", "solo-f", "peak-g"],
        repeat: 1,
      },
      {
        name: "Penutup",
        patterns: ["theme-f", "theme-g", "outro-run", "last-note"],
        repeat: 1,
      },
    ],
  };
  return project;
}
