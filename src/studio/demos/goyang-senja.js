import { withBass } from "../../project/bass.js";
import { newComposition } from "../../project/composition-model.js";
import { withGuitar } from "../../project/guitar.js";
import { emptyKendhang, withKendhang } from "../../project/kendhang.js";
import { harmonyCredits } from "../../project/studio-harmony.js";
import { emptyPattern } from "../../project/studio-model.js";
import { sulingKit } from "../../project/studio-registry.js";

const fluteRoles = {
  A4: "kick",
  D5: "snare",
  E5: "closed-hat",
  F5: "open-hat",
  G5: "clap",
  A5: "tom",
  C6: "rim",
};
const chords = {
  dm: ["d3", "f3", "a3"],
  f: ["f3", "a3", "c4"],
  c: ["c3", "e3", "g3"],
  am: ["a2", "c3", "e3"],
};

// Step zero is beat one. Thung supplies the low pulse and short answers
// after the accented tak on beats two and four.
const rhythms = {
  opening: {
    tak: { 12: 0.55, 15: 0.52 },
    thung: { 8: 0.68, 14: 0.58 },
  },
  verse: {
    tak: { 4: 0.86, 7: 0.43, 12: 0.9, 15: 0.48 },
    thung: { 0: 0.93, 6: 0.72, 8: 0.86, 14: 0.76 },
    tamb: { 2: 0.52, 6: 0.61, 10: 0.47, 14: 0.65 },
  },
  chorus: {
    tak: { 3: 0.47, 4: 0.96, 7: 0.55, 11: 0.48, 12: 0.97, 15: 0.63 },
    thung: { 0: 0.98, 6: 0.77, 8: 0.91, 14: 0.83 },
    tamb: { 0: 0.48, 2: 0.58, 6: 0.68, 8: 0.51, 10: 0.58, 14: 0.72 },
  },
  ending: { thung: { 0: 0.9 }, tak: { 4: 0.59 } },
};

// Flute tuples are [step, note, velocity]. Bass tuples also specify a gate.
// The two duet bars deliberately leave guitar, tambourine and flute empty.
const chart = [
  {
    id: "intro-dm",
    name: "Panggilan Suling",
    rhythm: "opening",
    flute: [
      [0, "A4", 0.64],
      [3, "D5", 0.82],
      [8, "F5", 0.72],
      [11, "E5", 0.64],
      [13, "D5", 0.76],
    ],
    bass: [
      [0, "d2", 5, 0.68],
      [8, "a1", 4, 0.7],
      [14, "c2", 2, 0.68],
    ],
    guitar: [
      [0, "dm", 6, 0.55],
      [9, "dm", 4, 0.62],
    ],
  },
  {
    id: "intro-f",
    name: "Jawaban Suling",
    rhythm: "opening",
    flute: [
      [0, "F5", 0.76],
      [3, "G5", 0.73],
      [6, "A5", 0.83],
      [10, "G5", 0.74],
      [14, "F5", 0.77],
    ],
    bass: [
      [0, "f1", 5, 0.75],
      [7, "a1", 2, 0.69],
      [10, "c2", 3, 0.73],
      [14, "a1", 2, 0.75],
    ],
    guitar: [
      [0, "f", 6, 0.59],
      [7, "f", 4, 0.64],
    ],
  },
  {
    id: "verse-dm",
    name: "Bait Dm",
    rhythm: "verse",
    flute: [
      [2, "A4", 0.66],
      [5, "D5", 0.78],
      [10, "E5", 0.65],
      [12, "F5", 0.76],
    ],
    bass: [
      [0, "d2", 3, 0.87],
      [4, "a1", 2, 0.75],
      [7, "c2", 1, 0.69],
      [8, "d2", 4, 0.85],
      [13, "a1", 2, 0.78],
    ],
    guitar: [
      [2, "dm", 2, 0.65],
      [6, "dm", 2, 0.57],
      [10, "dm", 2, 0.65],
      [14, "dm", 2, 0.57],
    ],
  },
  {
    id: "verse-f",
    name: "Bait F",
    rhythm: "verse",
    flute: [
      [0, "F5", 0.75],
      [4, "G5", 0.69],
      [7, "A5", 0.84],
      [11, "G5", 0.71],
      [14, "F5", 0.77],
    ],
    bass: [
      [0, "f1", 3, 0.88],
      [4, "a1", 2, 0.7],
      [7, "c2", 1, 0.73],
      [8, "f1", 3, 0.87],
      [12, "g1", 2, 0.74],
      [14, "a1", 2, 0.78],
    ],
    guitar: [
      [2, "f", 2, 0.66],
      [6, "f", 2, 0.59],
      [10, "f", 2, 0.67],
      [14, "f", 2, 0.56],
    ],
  },
  {
    id: "verse-c",
    name: "Bait C",
    rhythm: "verse",
    flute: [
      [3, "G5", 0.72],
      [7, "E5", 0.66],
      [10, "G5", 0.75],
      [14, "E5", 0.67],
    ],
    bass: [
      [0, "c2", 3, 0.86],
      [4, "g1", 2, 0.76],
      [7, "b1", 1, 0.67],
      [8, "c2", 3, 0.83],
      [12, "e1", 2, 0.74],
      [14, "g1", 2, 0.8],
    ],
    guitar: [
      [2, "c", 2, 0.66],
      [6, "c", 2, 0.57],
      [10, "c", 2, 0.67],
      [14, "c", 2, 0.59],
    ],
  },
  {
    id: "verse-am",
    name: "Bait Am",
    rhythm: "verse",
    flute: [
      [0, "A4", 0.68],
      [3, "E5", 0.78],
      [7, "G5", 0.74],
      [10, "E5", 0.69],
      [13, "A4", 0.69],
    ],
    bass: [
      [0, "a1", 3, 0.87],
      [4, "e1", 2, 0.76],
      [7, "g1", 1, 0.74],
      [8, "a1", 4, 0.87],
      [13, "c2", 1, 0.78],
      [15, "e1", 1, 0.67],
    ],
    guitar: [
      [2, "am", 2, 0.63],
      [6, "am", 2, 0.58],
      [10, "am", 2, 0.65],
      [14, "am", 2, 0.58],
    ],
  },
  {
    id: "duet-dm",
    name: "Kendang dan Bass I",
    bass: [
      [0, "d2", 3, 0.99],
      [4, "a1", 2, 0.8],
      [6, "c2", 1, 0.74],
      [8, "d2", 2, 0.94],
      [11, "f1", 1, 0.84],
      [13, "g1", 1, 0.85],
      [15, "a1", 1, 0.91],
    ],
    tak: { 3: 0.54, 4: 0.99, 7: 0.65, 11: 0.52, 12: 0.94, 15: 0.65 },
    thung: { 0: 0.99, 6: 0.79, 8: 0.92, 10: 0.68, 14: 0.89 },
  },
  {
    id: "duet-am",
    name: "Kendang dan Bass II",
    bass: [
      [0, "a1", 3, 0.96],
      [4, "e1", 2, 0.85],
      [7, "g1", 1, 0.8],
      [8, "a1", 2, 0.92],
      [12, "c2", 1, 0.91],
      [14, "a1", 1, 0.82],
      [15, "c2", 1, 0.83],
    ],
    tak: {
      3: 0.52,
      4: 0.91,
      7: 0.58,
      10: 0.61,
      11: 0.69,
      12: 0.95,
      13: 0.53,
      15: 0.8,
    },
    thung: { 0: 0.96, 6: 0.79, 8: 0.93, 14: 0.94 },
  },
  {
    id: "hook-dm",
    name: "Reff Dm",
    rhythm: "chorus",
    flute: [
      [0, "D5", 0.89],
      [4, "F5", 0.87],
      [7, "G5", 0.83],
      [10, "A5", 0.95],
      [14, "G5", 0.79],
    ],
    bass: [
      [0, "d2", 3, 0.96],
      [4, "a1", 2, 0.79],
      [7, "c2", 1, 0.75],
      [8, "d2", 3, 0.91],
      [12, "a1", 2, 0.84],
      [15, "e2", 1, 0.78],
    ],
    guitar: [
      [0, "dm", 3, 0.72],
      [6, "dm", 2, 0.65],
      [10, "dm", 3, 0.72],
      [14, "dm", 2, 0.67],
    ],
  },
  {
    id: "hook-f",
    name: "Reff F",
    rhythm: "chorus",
    flute: [
      [0, "F5", 0.88],
      [3, "A5", 0.88],
      [6, "C6", 0.94],
      [9, "A5", 0.85],
      [12, "G5", 0.78],
      [14, "F5", 0.84],
    ],
    bass: [
      [0, "f1", 3, 0.95],
      [4, "a1", 2, 0.77],
      [7, "c2", 1, 0.74],
      [8, "f1", 3, 0.9],
      [12, "g1", 2, 0.81],
      [14, "a1", 2, 0.87],
    ],
    guitar: [
      [0, "f", 3, 0.73],
      [6, "f", 2, 0.67],
      [10, "f", 3, 0.72],
      [14, "f", 2, 0.67],
    ],
  },
  {
    id: "hook-c",
    name: "Reff C",
    rhythm: "chorus",
    flute: [
      [0, "G5", 0.89],
      [3, "E5", 0.8],
      [6, "G5", 0.87],
      [9, "C6", 0.94],
      [12, "G5", 0.85],
      [14, "E5", 0.79],
    ],
    bass: [
      [0, "c2", 3, 0.94],
      [4, "g1", 2, 0.8],
      [7, "b1", 1, 0.72],
      [8, "c2", 3, 0.92],
      [12, "e1", 2, 0.81],
      [14, "g1", 2, 0.85],
    ],
    guitar: [
      [0, "c", 3, 0.73],
      [6, "c", 2, 0.65],
      [10, "c", 3, 0.71],
      [14, "c", 2, 0.68],
    ],
  },
  {
    id: "hook-am",
    name: "Reff Am",
    rhythm: "chorus",
    flute: [
      [0, "A5", 0.91],
      [3, "G5", 0.84],
      [6, "E5", 0.79],
      [9, "G5", 0.8],
      [12, "E5", 0.79],
      [14, "A4", 0.76],
    ],
    bass: [
      [0, "a1", 3, 0.94],
      [4, "e1", 2, 0.82],
      [7, "g1", 1, 0.76],
      [8, "a1", 3, 0.94],
      [12, "c2", 1, 0.87],
      [14, "a1", 1, 0.76],
      [15, "c2", 1, 0.81],
    ],
    guitar: [
      [0, "am", 3, 0.71],
      [6, "am", 2, 0.67],
      [10, "am", 3, 0.72],
      [14, "am", 2, 0.68],
    ],
    tak: { 3: 0.48, 4: 0.95, 7: 0.54, 11: 0.55, 12: 0.98, 13: 0.67, 15: 0.71 },
  },
  {
    id: "solo-dm",
    name: "Isian Suling Dm",
    rhythm: "verse",
    flute: [
      [0, "A4", 0.73],
      [3, "D5", 0.88],
      [7, "F5", 0.85],
      [9, "G5", 0.87],
      [11, "A5", 0.95],
      [14, "F5", 0.81],
    ],
    bass: [
      [0, "d2", 4, 0.88],
      [5, "a1", 2, 0.72],
      [8, "d2", 4, 0.86],
      [14, "a1", 2, 0.79],
    ],
    guitar: [
      [2, "dm", 2, 0.57],
      [10, "dm", 2, 0.61],
    ],
  },
  {
    id: "solo-f",
    name: "Isian Suling F",
    rhythm: "verse",
    flute: [
      [0, "A5", 0.86],
      [3, "C6", 0.94],
      [6, "A5", 0.88],
      [9, "G5", 0.83],
      [12, "F5", 0.85],
      [14, "E5", 0.73],
    ],
    bass: [
      [0, "f1", 4, 0.89],
      [5, "c2", 2, 0.78],
      [8, "f1", 4, 0.84],
      [14, "a1", 2, 0.79],
    ],
    guitar: [
      [2, "f", 2, 0.57],
      [10, "f", 2, 0.62],
    ],
  },
  {
    id: "outro-call",
    name: "Isyarat Tutup",
    rhythm: "verse",
    flute: [
      [0, "F5", 0.81],
      [3, "G5", 0.83],
      [6, "A5", 0.89],
      [9, "F5", 0.8],
      [12, "E5", 0.72],
      [14, "A4", 0.7],
    ],
    bass: [
      [0, "f1", 3, 0.88],
      [4, "a1", 2, 0.8],
      [8, "c2", 3, 0.85],
      [12, "a1", 2, 0.78],
      [15, "c2", 1, 0.72],
    ],
    guitar: [
      [2, "f", 2, 0.63],
      [6, "f", 2, 0.59],
      [10, "f", 2, 0.65],
    ],
  },
  {
    id: "outro-dm",
    name: "Nada Akhir Dm",
    rhythm: "ending",
    flute: [[0, "D5", 0.92]],
    bass: [[0, "d2", 10, 0.9]],
    guitar: [[0, "dm", 8, 0.73]],
  },
];

export function goyangSenjaDemo() {
  const project = withGuitar(
    withBass(withKendhang(newComposition("Goyang Senja"))),
  );
  project.pack.id = sulingKit.id;
  project.timing.bpm = 102;
  project.master.volume = 0.63;
  project.kendhang.volume = 0.94;
  Object.assign(project.bass, { volume: 0.86, credits: harmonyCredits.bass });
  Object.assign(project.guitar, {
    volume: 0.38,
    pan: -0.31,
    credits: harmonyCredits.guitar,
  });
  for (const track of project.tracks) {
    track.volume = track.role === "shaker" ? 0.3 : 0.7;
    track.pan = track.role === "shaker" ? -0.38 : 0.12;
  }

  project.patterns = chart.map((bar) => {
    const pattern = {
      ...emptyPattern(bar.id, bar.name),
      notes: Array(16).fill(null),
      bassNotes: Array(16).fill(null),
      guitarNotes: Array(16).fill(null),
      kendhang: emptyKendhang(),
    };
    const rhythm = rhythms[bar.rhythm];
    Object.assign(pattern.kendhang.tak, bar.tak ?? rhythm?.tak);
    Object.assign(pattern.kendhang.thung, bar.thung ?? rhythm?.thung);
    Object.assign(pattern.steps.shaker, rhythm?.tamb);
    for (const [step, note, velocity] of bar.flute ?? []) {
      pattern.steps[fluteRoles[note]][step] = velocity;
    }
    for (const [step, pitch, duration, velocity] of bar.bass) {
      pattern.bassNotes[step] = { pitch, duration, velocity };
    }
    for (const [step, chord, duration, velocity] of bar.guitar ?? []) {
      pattern.guitarNotes[step] = {
        pitches: [...chords[chord]],
        duration,
        velocity,
      };
    }
    return pattern;
  });

  const verse = ["verse-dm", "verse-f", "verse-c", "verse-am"];
  const hook = ["hook-dm", "hook-f", "hook-c", "hook-am"];
  project.activePattern = "intro-dm";
  project.chain = [...verse, ...hook];
  project.song = {
    version: 1,
    loop: false,
    sections: [
      {
        name: "Pembuka",
        patterns: ["intro-dm", "intro-f", "verse-dm", "verse-am"],
        repeat: 1,
      },
      { name: "Bait", patterns: verse, repeat: 2 },
      {
        name: "Duet Kendang dan Bass",
        patterns: ["duet-dm", "duet-am"],
        repeat: 1,
      },
      { name: "Reff", patterns: hook, repeat: 2 },
      {
        name: "Isian Suling",
        patterns: ["solo-dm", "solo-f", "verse-c", "verse-am"],
        repeat: 1,
      },
      { name: "Reff Kembali", patterns: hook, repeat: 2 },
      { name: "Penutup", patterns: ["outro-call", "outro-dm"], repeat: 1 },
    ],
  };
  return project;
}
