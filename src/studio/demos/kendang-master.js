import { withBass } from "../../project/bass.js";
import { newComposition } from "../../project/composition-model.js";
import { withGuitar } from "../../project/guitar.js";
import { withKendhang } from "../../project/kendhang.js";
import { harmonyCredits } from "../../project/studio-harmony.js";
import { emptyPattern } from "../../project/studio-model.js";

// Each key is a zero-based sixteenth note. Percussion values are velocities.
// Bass and guitar entries specify pitch(es), gate in sixteenths, and velocity.
const score = [
  {
    id: "intro-call",
    name: "Panggilan",
    thung: { 0: 0.91, 6: 0.72, 10: 0.8 },
    tak: { 3: 0.6, 7: 0.72, 12: 0.85, 14: 0.45, 15: 0.67 },
    bass: { 8: ["e1", 2, 0.89], 13: ["b1", 2, 0.71] },
  },
  {
    id: "intro-answer",
    name: "Jawaban",
    thung: { 0: 0.91, 7: 0.76, 11: 0.84, 14: 0.76 },
    tak: { 4: 0.81, 6: 0.48, 9: 0.58, 12: 0.84, 15: 0.79 },
    bass: {
      0: ["e1", 3, 0.94],
      6: ["g1", 1, 0.69],
      8: ["b1", 2, 0.82],
      13: ["d2", 1, 0.7],
      15: ["b1", 1, 0.67],
    },
  },
  {
    id: "pocket-e",
    name: "Groove Em",
    thung: { 0: 0.9, 6: 0.72, 9: 0.84, 14: 0.74 },
    tak: { 3: 0.47, 4: 0.86, 7: 0.67, 11: 0.53, 12: 0.88, 15: 0.48 },
    bass: {
      0: ["e1", 3, 0.96],
      5: ["e1", 2, 0.79],
      8: ["g1", 2, 0.84],
      11: ["b1", 1, 0.74],
      13: ["e1", 2, 0.91],
    },
    guitar: { 6: [["e3", "g3", "b3"], 2, 0.53] },
  },
  {
    id: "pocket-g",
    name: "Groove G",
    thung: { 0: 0.89, 5: 0.67, 10: 0.88, 14: 0.78 },
    tak: { 3: 0.54, 4: 0.8, 7: 0.6, 12: 0.93, 15: 0.68 },
    bass: {
      0: ["g1", 3, 0.94],
      6: ["d2", 2, 0.78],
      9: ["g1", 2, 0.87],
      13: ["b1", 1, 0.74],
      15: ["g1", 1, 0.7],
    },
    guitar: { 6: [["b2", "d3", "g3"], 2, 0.56] },
    bilah: { 10: ["d4", 0.56], 14: ["g4", 0.68] },
  },
  {
    id: "pocket-a",
    name: "Groove Am",
    thung: { 0: 0.9, 6: 0.75, 9: 0.84, 14: 0.72 },
    tak: { 2: 0.46, 4: 0.86, 7: 0.62, 11: 0.58, 12: 0.9, 15: 0.53 },
    bass: {
      0: ["a1", 3, 0.96],
      5: ["e1", 2, 0.79],
      8: ["a1", 1, 0.82],
      10: ["c2", 2, 0.85],
      13: ["e1", 2, 0.83],
    },
    guitar: { 6: [["a2", "c3", "e3"], 2, 0.55] },
  },
  {
    id: "pocket-turn",
    name: "Isian Kendang",
    thung: { 0: 0.91, 6: 0.74, 8: 0.95, 13: 0.87 },
    tak: { 3: 0.51, 4: 0.83, 10: 0.65, 11: 0.48, 12: 0.9, 14: 0.63, 15: 0.83 },
    bass: {
      0: ["b1", 3, 0.93],
      5: ["d2", 2, 0.78],
      8: ["b1", 3, 0.91],
    },
    guitar: { 6: [["b2", "d3", "a3"], 2, 0.59] },
  },
  {
    id: "hook-e",
    name: "Tema Em",
    thung: { 0: 0.98, 5: 0.75, 8: 0.91, 11: 0.76, 14: 0.85 },
    tak: { 2: 0.48, 4: 0.94, 7: 0.73, 10: 0.56, 12: 0.95, 15: 0.57 },
    bass: {
      0: ["e1", 3, 1],
      4: ["e1", 1, 0.78],
      6: ["g1", 2, 0.88],
      9: ["b1", 2, 0.9],
      12: ["d2", 1, 0.78],
      14: ["b1", 2, 0.88],
    },
    guitar: {
      2: [["e3", "g3", "b3"], 1, 0.67],
      10: [["e3", "g3", "d4"], 2, 0.58],
    },
    bilah: { 5: ["g4", 0.7], 8: ["a4", 0.76], 13: ["d4", 0.64] },
    shaker: { 2: 0.54, 6: 0.69, 10: 0.53, 14: 0.72 },
  },
  {
    id: "hook-g",
    name: "Tema G",
    thung: { 0: 0.95, 6: 0.81, 9: 0.9, 14: 0.87 },
    tak: { 3: 0.66, 4: 0.91, 7: 0.51, 11: 0.62, 12: 0.98, 15: 0.58 },
    bass: {
      0: ["g1", 3, 0.98],
      4: ["g1", 1, 0.76],
      6: ["b1", 2, 0.86],
      9: ["d2", 2, 0.91],
      13: ["b1", 1, 0.8],
      15: ["g1", 1, 0.75],
    },
    guitar: {
      2: [["b2", "d3", "g3"], 1, 0.67],
      10: [["d3", "g3", "b3"], 2, 0.62],
    },
    bilah: { 2: ["g4", 0.74], 7: ["d4", 0.65], 10: ["g4", 0.76] },
    shaker: { 2: 0.52, 6: 0.68, 10: 0.57, 14: 0.73 },
  },
  {
    id: "hook-a",
    name: "Tema Am",
    thung: { 0: 0.96, 5: 0.79, 8: 0.9, 11: 0.75, 14: 0.81 },
    tak: { 2: 0.52, 4: 0.94, 7: 0.72, 10: 0.55, 12: 0.97, 15: 0.67 },
    bass: {
      0: ["a1", 3, 0.98],
      4: ["a1", 1, 0.78],
      6: ["c2", 2, 0.87],
      9: ["e1", 2, 0.9],
      12: ["g1", 1, 0.78],
      14: ["a1", 2, 0.89],
    },
    guitar: {
      2: [["a2", "c3", "e3"], 1, 0.68],
      10: [["c3", "e3", "g3"], 2, 0.62],
    },
    bilah: { 5: ["a4", 0.7], 8: ["c5", 0.8], 13: ["g4", 0.65] },
    shaker: { 2: 0.53, 6: 0.71, 10: 0.55, 14: 0.74 },
  },
  {
    id: "hook-b",
    name: "Tema Bm",
    thung: { 0: 0.98, 6: 0.77, 8: 0.91, 13: 0.9, 15: 0.82 },
    tak: { 3: 0.55, 4: 0.94, 7: 0.67, 10: 0.51, 11: 0.62, 12: 0.98, 14: 0.76 },
    bass: {
      0: ["b1", 3, 0.99],
      5: ["d2", 2, 0.85],
      8: ["b1", 2, 0.95],
      11: ["d2", 1, 0.79],
      14: ["b1", 1, 0.84],
    },
    guitar: {
      2: [["b2", "d3", "a3"], 1, 0.67],
      10: [["b2", "d3", "a3"], 2, 0.6],
    },
    bilah: { 2: ["a4", 0.72], 6: ["g4", 0.64], 9: ["d4", 0.72] },
    shaker: { 2: 0.52, 6: 0.71, 10: 0.56 },
  },
  {
    id: "break-call",
    name: "Solo Kendang",
    thung: { 0: 0.98, 3: 0.77, 5: 0.87, 8: 0.96, 11: 0.86, 14: 0.91 },
    tak: {
      2: 0.59,
      4: 0.91,
      6: 0.64,
      7: 0.76,
      10: 0.68,
      12: 0.9,
      13: 0.51,
      15: 0.82,
    },
  },
  {
    id: "break-answer",
    name: "Balasan Bass",
    thung: { 0: 0.87, 7: 0.74, 11: 0.91, 13: 0.85 },
    tak: { 4: 0.86, 9: 0.58, 12: 0.92, 14: 0.62, 15: 0.8 },
    bass: {
      0: ["e1", 3, 1],
      4: ["g1", 1, 0.83],
      6: ["a1", 2, 0.88],
      9: ["b1", 1, 0.94],
      11: ["d2", 2, 0.87],
      15: ["b1", 1, 0.79],
    },
  },
  {
    id: "outro-tag",
    name: "Isyarat Tutup",
    thung: { 0: 0.94, 6: 0.8, 9: 0.91, 14: 0.86 },
    tak: { 3: 0.61, 4: 0.9, 7: 0.64, 12: 0.92, 13: 0.59, 15: 0.8 },
    bass: {
      0: ["e1", 3, 0.96],
      5: ["g1", 2, 0.82],
      8: ["b1", 2, 0.91],
      11: ["d2", 1, 0.78],
      14: ["b1", 1, 0.87],
    },
    guitar: { 6: [["e3", "g3", "b3"], 2, 0.55] },
  },
  {
    id: "outro-hit",
    name: "Pukulan Akhir",
    thung: { 0: 1, 4: 0.68 },
    tak: { 2: 0.65, 6: 0.74, 7: 0.46 },
    bass: { 0: ["e1", 7, 0.98] },
    guitar: { 0: [["e3", "g3", "b3"], 6, 0.58] },
    bilah: { 4: ["g4", 0.7] },
  },
];

export function kendangMasterDemo() {
  const composition = newComposition("Kendang Master");
  composition.timing.bpm = 100;
  composition.timing.swing = 0.12;
  composition.tracks.find((track) => track.role === "shaker").volume = 0.18;
  composition.instrument.volume = 0.23;
  composition.instrument.pan = -0.22;
  composition.patterns = score.map(({ id, name }) => ({
    ...emptyPattern(id, name),
    notes: Array(16).fill(null),
  }));
  composition.activePattern = "intro-call";
  composition.chain = [
    "intro-call",
    "intro-answer",
    "pocket-e",
    "pocket-g",
    "pocket-a",
    "pocket-turn",
    "outro-tag",
    "outro-hit",
  ];
  const theme = ["hook-e", "hook-g", "hook-a", "hook-b"];
  composition.song = {
    version: 1,
    loop: false,
    sections: [
      { name: "Pembuka", patterns: ["intro-call", "intro-answer"], repeat: 1 },
      {
        name: "Groove",
        patterns: ["pocket-e", "pocket-g", "pocket-a", "pocket-turn"],
        repeat: 2,
      },
      { name: "Tema", patterns: theme, repeat: 2 },
      {
        name: "Duel Kendang dan Bass",
        patterns: ["break-call", "break-answer"],
        repeat: 2,
      },
      { name: "Tema Kembali", patterns: theme, repeat: 2 },
      { name: "Penutup", patterns: ["outro-tag", "outro-hit"], repeat: 1 },
    ],
  };

  const project = withGuitar(withBass(withKendhang(composition)));
  project.kendhang.volume = 0.98;
  Object.assign(project.bass, { volume: 0.96, credits: harmonyCredits.bass });
  Object.assign(project.guitar, {
    volume: 0.19,
    pan: 0.34,
    credits: harmonyCredits.guitar,
  });

  for (const [index, bar] of score.entries()) {
    const pattern = project.patterns[index];
    Object.assign(pattern.kendhang.tak, bar.tak);
    Object.assign(pattern.kendhang.thung, bar.thung);
    Object.assign(pattern.steps.shaker, bar.shaker);
    for (const [step, [pitch, duration, velocity]] of Object.entries(
      bar.bass ?? {},
    )) {
      pattern.bassNotes[step] = { pitch, duration, velocity };
    }
    for (const [step, [pitches, duration, velocity]] of Object.entries(
      bar.guitar ?? {},
    )) {
      pattern.guitarNotes[step] = { pitches, duration, velocity };
    }
    for (const [step, [pitch, velocity]] of Object.entries(bar.bilah ?? {})) {
      pattern.notes[step] = { pitch, velocity };
    }
  }
  return project;
}
