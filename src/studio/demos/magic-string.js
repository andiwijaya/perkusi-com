import { newComposition } from "../../project/composition-model.js";
import { withGuitar } from "../../project/guitar.js";
import {
  extendedNylonPitches,
  harmonyCredits,
} from "../../project/studio-harmony.js";
import { emptyPattern } from "../../project/studio-model.js";

// Each entry is a step, the strings plucked together, their gate and strength.
// Thumb notes ring under the following finger plucks until retriggered.
const score = [
  {
    id: "theme-am",
    name: "Tema Am(add9)",
    notes: [
      [0, "a2 e3 b3", 8, 0.63],
      [2, "e4", 3, 0.73],
      [5, "g4", 2, 0.69],
      [7, "a4", 3, 0.78],
      [8, "e3", 6, 0.54],
      [10, "c5", 2, 0.74],
      [12, "b4", 2, 0.68],
      [14, "e4", 2, 0.69],
    ],
  },
  {
    id: "theme-g",
    name: "Tema G6",
    notes: [
      [0, "g2 d3 b3", 8, 0.65],
      [2, "d4", 2, 0.72],
      [4, "e4", 3, 0.74],
      [7, "g4", 4, 0.76],
      [8, "d3", 5, 0.52],
      [11, "a4", 2, 0.66],
      [13, "g4", 3, 0.73],
    ],
  },
  {
    id: "theme-f",
    name: "Tema Fmaj7",
    notes: [
      [0, "f2 c3 a3", 8, 0.64],
      [2, "e4", 3, 0.75],
      [6, "a4", 2, 0.73],
      [8, "c3", 5, 0.54],
      [9, "b4", 2, 0.7],
      [11, "a4", 3, 0.77],
      [14, "g4", 2, 0.67],
    ],
  },
  {
    id: "theme-e",
    name: "Tema E7(b9)",
    notes: [
      [0, "e2 b2 g#4", 5, 0.65],
      [3, "f4", 2, 0.71],
      [5, "e4", 3, 0.74],
      [8, "d3 b3", 5, 0.55],
      [10, "d4", 2, 0.69],
      [12, "f4", 2, 0.73],
      [14, "e4", 2, 0.71],
    ],
  },
  {
    id: "variation-am",
    name: "Variasi Am9",
    notes: [
      [0, "a2 c4 e4", 5, 0.71],
      [3, "b3", 4, 0.57],
      [5, "g4", 2, 0.72],
      [7, "a4", 2, 0.79],
      [8, "e3", 7, 0.59],
      [9, "b4", 1, 0.65],
      [10, "c5", 2, 0.85],
      [12, "d5", 1, 0.74],
      [13, "e5", 3, 0.8],
    ],
  },
  {
    id: "variation-g",
    name: "Turun di G6",
    notes: [
      [0, "g2", 7, 0.67],
      [1, "d5", 3, 0.77],
      [4, "b4", 2, 0.7],
      [6, "a4", 2, 0.68],
      [8, "d3 g4", 4, 0.7],
      [12, "e4", 2, 0.69],
      [14, "d4", 2, 0.65],
    ],
  },
  {
    id: "variation-f",
    name: "Warna Fmaj7(♯11)",
    notes: [
      [0, "f2 c3", 8, 0.7],
      [2, "a3", 4, 0.59],
      [4, "e4", 3, 0.76],
      [7, "g4", 2, 0.72],
      [9, "b4", 3, 0.79],
      [12, "a4", 2, 0.77],
      [14, "c4 e4", 2, 0.68],
    ],
  },
  {
    id: "variation-e",
    name: "Jawaban Kromatis",
    notes: [
      [0, "e2 d4", 5, 0.66],
      [3, "d#4", 1, 0.6],
      [4, "e4", 3, 0.79],
      [7, "g#4", 1, 0.73],
      [8, "b2 b4", 4, 0.69],
      [12, "a4", 1, 0.72],
      [13, "g#4", 2, 0.75],
      [15, "f4", 1, 0.67],
    ],
  },
  {
    id: "bridge-d",
    name: "Jembatan Dm9",
    notes: [
      [0, "d3 a3 c4", 8, 0.64],
      [2, "e4", 2, 0.73],
      [4, "f4", 3, 0.78],
      [7, "a4", 2, 0.76],
      [8, "d3", 6, 0.55],
      [10, "c5", 3, 0.82],
      [13, "a4", 3, 0.73],
    ],
  },
  {
    id: "bridge-g",
    name: "Jembatan G13",
    notes: [
      [0, "g2 b3 f4", 7, 0.69],
      [3, "e4", 2, 0.76],
      [5, "a4", 3, 0.79],
      [8, "d3", 5, 0.58],
      [10, "b4", 2, 0.76],
      [12, "d5", 3, 0.86],
      [15, "b4", 1, 0.7],
    ],
  },
  {
    id: "bridge-c",
    name: "Jembatan Cmaj9",
    notes: [
      [0, "c3 e3 b3", 9, 0.65],
      [2, "d4", 2, 0.67],
      [5, "e4", 2, 0.75],
      [7, "g4", 2, 0.76],
      [9, "c5", 3, 0.87],
      [12, "b4", 2, 0.71],
      [14, "g4", 2, 0.7],
    ],
  },
  {
    id: "bridge-e",
    name: "E7sus ke E7(b9)",
    notes: [
      [0, "e2 a3 d4", 6, 0.66],
      [3, "e4", 2, 0.72],
      [5, "a4", 2, 0.74],
      [7, "g#4", 2, 0.77],
      [8, "b2 f4", 4, 0.68],
      [12, "d4", 2, 0.72],
      [14, "e4", 2, 0.74],
    ],
  },
  {
    id: "peak-a",
    name: "Melodi di Senar Atas",
    notes: [
      [0, "a2 e3", 7, 0.72],
      [2, "a4", 2, 0.84],
      [4, "c5", 1, 0.81],
      [5, "d5", 1, 0.77],
      [6, "e5", 3, 0.95],
      [8, "a2", 6, 0.61],
      [10, "d5", 2, 0.81],
      [12, "c5", 2, 0.79],
      [14, "b4", 1, 0.74],
      [15, "a4", 1, 0.8],
    ],
  },
  {
    id: "peak-f",
    name: "Puncak Melodi",
    notes: [
      [0, "f2 c3 a3", 6, 0.74],
      [2, "e4", 2, 0.8],
      [4, "a4", 2, 0.82],
      [6, "c5", 2, 0.88],
      [8, "e5", 2, 0.93],
      [10, "f5", 3, 0.96],
      [13, "e5", 1, 0.83],
      [14, "c5", 2, 0.81],
    ],
  },
  {
    id: "outro",
    name: "Kembali ke Senar Rendah",
    notes: [
      [0, "e2 b2", 8, 0.56],
      [2, "b4", 3, 0.68],
      [6, "g#4", 2, 0.63],
      [8, "d3", 6, 0.48],
      [10, "f4", 2, 0.66],
      [13, "e4", 3, 0.63],
    ],
  },
  {
    id: "end",
    name: "Am(add9) Penutup",
    notes: [
      [0, "a2 e3", 11, 0.62],
      [1, "a3", 10, 0.52],
      [2, "b3", 1, 0.49],
      [3, "c4", 9, 0.55],
      [4, "e4", 11, 0.66],
    ],
  },
];

export function magicStringDemo() {
  const project = withGuitar(newComposition("Magic String"));
  project.timing.bpm = 92;
  project.timing.swing = 0.08;
  project.master.volume = 0.67;
  Object.assign(project.guitar, {
    volume: 0.86,
    credits: harmonyCredits.classicalGuitar,
  });

  project.patterns = score.map(({ id, name, notes }) => {
    const pattern = {
      ...emptyPattern(id, name),
      notes: Array(16).fill(null),
      guitarNotes: Array(16).fill(null),
    };
    for (const [step, voicing, duration, velocity] of notes) {
      const pitches = voicing.split(" ").map((pitch) => {
        const nylon = "nylon-" + pitch;
        return extendedNylonPitches.includes(nylon) ? nylon : pitch;
      });
      pattern.guitarNotes[step] =
        pitches.length === 1
          ? { pitch: pitches[0], duration, velocity }
          : { pitches, duration, velocity };
    }
    return pattern;
  });

  const theme = ["theme-am", "theme-g", "theme-f", "theme-e"];
  const variation = [
    "variation-am",
    "variation-g",
    "variation-f",
    "variation-e",
  ];
  const bridge = ["bridge-d", "bridge-g", "bridge-c", "bridge-e"];
  project.activePattern = "theme-am";
  project.chain = [...theme, ...variation];
  project.song = {
    version: 1,
    loop: false,
    sections: [
      { name: "Tema Awal", patterns: theme, repeat: 1 },
      {
        name: "Tema dan Variasi",
        patterns: [...theme, ...variation],
        repeat: 1,
      },
      { name: "Jembatan", patterns: bridge, repeat: 2 },
      {
        name: "Puncak dan Kembali",
        patterns: ["peak-a", "variation-g", "peak-f", "variation-e", ...theme],
        repeat: 1,
      },
      {
        name: "Penutup",
        patterns: ["variation-am", "peak-f", "outro", "end"],
        repeat: 1,
      },
    ],
  };
  return project;
}
