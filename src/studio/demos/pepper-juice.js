import { withBass } from "../../project/bass.js";
import { newComposition } from "../../project/composition-model.js";
import { withGuitar } from "../../project/guitar.js";
import { harmonyCredits } from "../../project/studio-harmony.js";
import { emptyPattern } from "../../project/studio-model.js";

const groove = {
  intro: {
    kick: { 8: 0.62, 14: 0.51 },
    snare: { 12: 0.65 },
    "closed-hat": { 4: 0.41, 6: 0.44, 8: 0.57, 10: 0.45, 12: 0.63, 14: 0.54 },
  },
  pocket: {
    kick: { 0: 0.75, 6: 0.58, 8: 0.7, 11: 0.51 },
    snare: { 4: 0.82, 12: 0.88 },
    "closed-hat": {
      0: 0.59,
      2: 0.46,
      4: 0.64,
      6: 0.47,
      8: 0.58,
      10: 0.42,
      12: 0.67,
      15: 0.45,
    },
  },
  answer: {
    kick: { 0: 0.76, 3: 0.55, 8: 0.66, 10: 0.59, 14: 0.62 },
    snare: { 4: 0.84, 9: 0.27, 12: 0.9 },
    "closed-hat": {
      0: 0.56,
      2: 0.44,
      4: 0.64,
      6: 0.53,
      8: 0.61,
      11: 0.46,
      12: 0.66,
      14: 0.45,
    },
  },
  hook: {
    kick: { 0: 0.87, 3: 0.57, 7: 0.72, 8: 0.84, 11: 0.65, 14: 0.74 },
    snare: { 4: 0.92, 10: 0.35, 12: 0.96 },
    "closed-hat": {
      0: 0.55,
      2: 0.52,
      4: 0.71,
      6: 0.47,
      8: 0.6,
      10: 0.48,
      12: 0.72,
    },
    "open-hat": { 14: 0.67 },
  },
  space: {
    kick: { 0: 0.72, 8: 0.6 },
    rim: { 4: 0.51, 12: 0.62 },
  },
  ending: { kick: { 0: 0.9 }, snare: { 0: 0.73 }, "open-hat": { 0: 0.71 } },
};

// Bass and guitar events list step, pitch or voicing, gate, and velocity.
// Short quiet bass notes keep the accents clear when the riff gets dense.
const chart = [
  {
    id: "bass-intro",
    name: "Bass Pembuka",
    bass: [
      [0, "e1", 2, 1],
      [3, "e1", 1, 0.47],
      [5, "g1", 2, 0.84],
      [7, "e2", 1, 0.93],
      [9, "e1", 3, 0.99],
      [13, "d2", 1, 0.79],
      [15, "b1", 1, 0.76],
    ],
  },
  {
    id: "intro-answer",
    name: "Drum Masuk",
    drums: "intro",
    bass: [
      [0, "e1", 3, 0.98],
      [4, "e1", 1, 0.45],
      [6, "b1", 2, 0.86],
      [8, "g2", 2, 0.94],
      [11, "e2", 1, 0.81],
      [13, "d2", 1, 0.73],
      [15, "e1", 1, 0.7],
    ],
    guitar: [
      [7, ["g3", "b3"], 1, 0.61],
      [12, ["g3", "d4"], 2, 0.73],
    ],
  },
  {
    id: "riff-a",
    name: "Riff E",
    drums: "pocket",
    bass: [
      [0, "e1", 2, 1],
      [3, "e1", 1, 0.47],
      [5, "g1", 2, 0.89],
      [7, "e2", 1, 0.98],
      [8, "e1", 2, 0.96],
      [11, "b1", 1, 0.83],
      [13, "d2", 1, 0.83],
      [15, "b1", 1, 0.68],
    ],
    guitar: [
      [2, ["g3", "b3"], 1, 0.73],
      [6, ["g3", "d4"], 1, 0.76],
      [12, ["e3", "b3"], 2, 0.7],
    ],
  },
  {
    id: "riff-b",
    name: "Jawaban Riff",
    drums: "answer",
    bass: [
      [0, "e1", 2, 0.98],
      [3, "b1", 1, 0.82],
      [5, "e1", 1, 0.51],
      [6, "g1", 2, 0.88],
      [8, "g2", 2, 0.97],
      [10, "e2", 1, 0.84],
      [12, "e1", 2, 0.97],
      [15, "g1", 1, 0.78],
    ],
    guitar: [
      [3, ["e3", "b3"], 1, 0.73],
      [8, ["g3", "b3", "d4"], 2, 0.76],
      [13, ["b3", "d4"], 1, 0.65],
    ],
  },
  {
    id: "riff-fill",
    name: "Isian Oktaf",
    drums: "answer",
    bass: [
      [0, "e1", 3, 1],
      [4, "e1", 1, 0.48],
      [6, "b1", 2, 0.84],
      [8, "d2", 1, 0.86],
      [9, "e2", 2, 0.97],
      [12, "g2", 1, 0.95],
      [13, "e2", 1, 0.87],
      [14, "d2", 1, 0.83],
      [15, "b1", 1, 0.74],
    ],
    guitar: [
      [4, ["g3", "d4"], 1, 0.71],
      [9, ["e3", "b3"], 1, 0.68],
    ],
    fill: { tom: { 13: 0.57, 15: 0.68 } },
  },
  {
    id: "hook-e",
    name: "Reff E",
    drums: "hook",
    bass: [
      [0, "e1", 3, 1],
      [3, "e1", 1, 0.83],
      [6, "b1", 1, 0.8],
      [7, "e2", 2, 1],
      [10, "d2", 1, 0.83],
      [12, "e1", 2, 0.97],
      [14, "e2", 1, 0.95],
      [15, "d2", 1, 0.79],
    ],
    guitar: [
      [0, ["e3", "g3", "b3"], 3, 0.86],
      [6, ["g3", "b3", "d4"], 2, 0.78],
      [12, ["e3", "g3", "b3"], 2, 0.82],
    ],
  },
  {
    id: "hook-g",
    name: "Reff G",
    drums: "hook",
    bass: [
      [0, "g1", 3, 0.98],
      [3, "g1", 1, 0.66],
      [5, "d2", 1, 0.85],
      [7, "g2", 2, 1],
      [10, "e2", 1, 0.82],
      [12, "g1", 2, 0.97],
      [14, "b1", 1, 0.81],
      [15, "g1", 1, 0.71],
    ],
    guitar: [
      [0, ["d3", "g3", "b3"], 3, 0.84],
      [7, ["g3", "b3", "d4"], 2, 0.79],
      [12, ["g3", "b3"], 2, 0.68],
    ],
  },
  {
    id: "hook-a",
    name: "Reff A",
    drums: "hook",
    bass: [
      [0, "a1", 3, 1],
      [3, "a1", 1, 0.61],
      [5, "c2", 1, 0.84],
      [7, "a2", 2, 0.99],
      [10, "g2", 1, 0.88],
      [12, "a1", 2, 0.96],
      [14, "e2", 1, 0.88],
      [15, "c2", 1, 0.75],
    ],
    guitar: [
      [0, ["a2", "c3", "e3"], 3, 0.82],
      [6, ["e3", "g3", "c4"], 2, 0.82],
      [12, ["a3", "c4"], 2, 0.74],
    ],
  },
  {
    id: "hook-d",
    name: "Reff D",
    drums: "hook",
    bass: [
      [0, "d2", 2, 0.97],
      [3, "a1", 1, 0.79],
      [6, "d2", 1, 0.92],
      [8, "g2", 2, 0.96],
      [11, "e2", 1, 0.86],
      [12, "d2", 1, 0.87],
      [14, "b1", 1, 0.84],
      [15, "d2", 1, 0.76],
    ],
    guitar: [
      [0, ["d3", "a3", "d4"], 3, 0.83],
      [7, ["g3", "a3", "d4"], 2, 0.74],
      [12, ["a3", "d4"], 1, 0.72],
    ],
    fill: { tom: { 10: 0.47, 13: 0.56, 15: 0.73 } },
  },
  {
    id: "bass-break",
    name: "Bass Sendiri",
    bass: [
      [0, "e1", 3, 1],
      [4, "e1", 1, 0.47],
      [6, "g1", 1, 0.8],
      [7, "b1", 1, 0.84],
      [8, "e2", 2, 0.98],
      [11, "g2", 1, 0.91],
      [12, "e2", 2, 0.93],
      [15, "d2", 1, 0.81],
    ],
  },
  {
    id: "break-answer",
    name: "Bass dan Rim",
    drums: "space",
    bass: [
      [0, "e1", 2, 1],
      [3, "g1", 1, 0.8],
      [4, "e1", 1, 0.44],
      [6, "e2", 2, 0.99],
      [9, "b1", 2, 0.85],
      [12, "d2", 1, 0.87],
      [13, "e2", 1, 0.9],
      [14, "g2", 1, 0.96],
      [15, "e2", 1, 0.9],
    ],
  },
  {
    id: "outro-stop",
    name: "Riff Patah",
    drums: "space",
    bass: [
      [0, "e1", 2, 1],
      [3, "e2", 1, 0.93],
      [6, "g1", 2, 0.87],
      [8, "d2", 1, 0.85],
      [11, "b1", 1, 0.77],
    ],
    guitar: [
      [0, ["e3", "b3"], 2, 0.81],
      [6, ["g3", "d4"], 2, 0.79],
    ],
  },
  {
    id: "outro-hit",
    name: "Pukulan Akhir E",
    drums: "ending",
    bass: [[0, "e1", 12, 1]],
    guitar: [[0, ["e3", "g3", "b3"], 9, 0.8]],
  },
];

export function pepperJuiceDemo() {
  const project = withGuitar(withBass(newComposition("Pepper Juice")));
  project.pack.id = "arus";
  project.timing.bpm = 114;
  project.timing.swing = 0.08;
  project.master.volume = 0.64;
  Object.assign(project.bass, { volume: 1, credits: harmonyCredits.bass });
  Object.assign(project.guitar, {
    volume: 0.29,
    pan: 0.32,
    credits: harmonyCredits.guitar,
  });
  const mix = {
    kick: [0.58, 0],
    snare: [0.54, -0.05],
    "closed-hat": [0.34, -0.34],
    "open-hat": [0.28, -0.28],
    tom: [0.34, 0.22],
    rim: [0.32, -0.15],
  };
  for (const track of project.tracks) {
    if (mix[track.role]) [track.volume, track.pan] = mix[track.role];
  }

  project.patterns = chart.map((bar) => {
    const pattern = {
      ...emptyPattern(bar.id, bar.name),
      notes: Array(16).fill(null),
      bassNotes: Array(16).fill(null),
      guitarNotes: Array(16).fill(null),
    };
    for (const [role, hits] of Object.entries({
      ...groove[bar.drums],
      ...bar.fill,
    })) {
      Object.assign(pattern.steps[role], hits);
    }
    for (const [step, pitch, duration, velocity] of bar.bass) {
      pattern.bassNotes[step] = { pitch, duration, velocity };
    }
    for (const [step, pitches, duration, velocity] of bar.guitar ?? []) {
      pattern.guitarNotes[step] = { pitches: [...pitches], duration, velocity };
    }
    return pattern;
  });

  const hook = ["hook-e", "hook-g", "hook-a", "hook-d"];
  project.activePattern = "bass-intro";
  project.chain = ["riff-a", "riff-b", "riff-a", "riff-fill", ...hook];
  project.song = {
    version: 1,
    loop: false,
    sections: [
      {
        name: "Pembuka",
        patterns: ["bass-intro", "intro-answer", "riff-a", "riff-fill"],
        repeat: 1,
      },
      {
        name: "Groove",
        patterns: ["riff-a", "riff-b", "riff-a", "riff-fill"],
        repeat: 2,
      },
      { name: "Reff", patterns: hook, repeat: 2 },
      {
        name: "Giliran Bass",
        patterns: ["bass-break", "break-answer"],
        repeat: 2,
      },
      { name: "Reff Kembali", patterns: hook, repeat: 2 },
      {
        name: "Penutup",
        patterns: ["riff-a", "riff-fill", "outro-stop", "outro-hit"],
        repeat: 1,
      },
    ],
  };
  return project;
}
