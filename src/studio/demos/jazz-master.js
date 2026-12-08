import { withBass } from "../../project/bass.js";
import { newComposition } from "../../project/composition-model.js";
import { withGuitar } from "../../project/guitar.js";
import { harmonyCredits } from "../../project/studio-harmony.js";
import { emptyPattern } from "../../project/studio-model.js";
import { jazzKit } from "../../project/studio-registry.js";

// Rootless guitar voicings leave the chord roots to the bass.
const chords = {
  cMaj9: ["e3", "g3", "b3", "d4"],
  aMin9: ["c3", "e3", "g3", "b3"],
  dMin9: ["e3", "f3", "a3", "c4"],
  g13: ["b2", "e3", "f3", "a3"],
  eMin7: ["d3", "g3", "b3"],
  fMaj9: ["a2", "e3", "g3", "c4"],
  cSixNine: ["e3", "a3", "d4"],
};

// Steps are zero-based sixteenths. On the ride, the taps near the ends of
// beats two and four are lighter than the downbeat strokes.
const drums = {
  intro: {
    "open-hat": { 4: 0.49, 12: 0.57 },
    "closed-hat": { 4: 0.44, 12: 0.52 },
    rim: { 7: 0.32, 15: 0.43 },
  },
  swing: {
    kick: { 0: 0.42, 8: 0.31 },
    "open-hat": { 0: 0.65, 4: 0.79, 7: 0.45, 8: 0.67, 12: 0.83, 15: 0.46 },
    "closed-hat": { 4: 0.65, 12: 0.72 },
    snare: { 6: 0.38, 11: 0.54 },
  },
  answer: {
    kick: { 0: 0.37, 7: 0.32, 12: 0.39 },
    "open-hat": { 0: 0.7, 4: 0.81, 7: 0.47, 8: 0.62, 12: 0.78 },
    "closed-hat": { 4: 0.59, 12: 0.7 },
    shaker: { 15: 0.48 },
    snare: { 3: 0.34, 10: 0.53, 14: 0.34 },
  },
  bridge: {
    "open-hat": { 0: 0.49, 8: 0.54, 12: 0.63 },
    "closed-hat": { 4: 0.61, 12: 0.64 },
    rim: { 2: 0.36, 7: 0.48, 10: 0.36, 15: 0.49 },
  },
  bass: {
    "open-hat": { 0: 0.47, 12: 0.55 },
    "closed-hat": { 4: 0.56, 12: 0.67 },
    rim: { 7: 0.37, 14: 0.5 },
  },
  ending: { kick: { 0: 0.63 }, clap: { 0: 0.62 }, snare: { 0: 0.52 } },
};

// Guitar events use [pitches or chord name, gate in steps, velocity].
// Bass entries without an explicit gate use one quarter note per hit.
const chart = [
  {
    id: "intro-c",
    name: "Pembuka Cmaj9",
    drums: "intro",
    bass: { 0: ["c2", 6, 0.77], 8: ["g1", 6, 0.66], 15: ["b1", 1, 0.57] },
    guitar: {
      0: ["cMaj9", 6, 0.73],
      9: [["b3"], 2, 0.66],
      12: [["d4"], 3, 0.73],
    },
  },
  {
    id: "intro-g",
    name: "Jawaban G13",
    drums: "intro",
    bass: { 0: ["g1", 6, 0.77], 8: ["d2", 4, 0.7], 12: ["b1", 4, 0.74] },
    guitar: { 3: ["g13", 4, 0.66], 10: ["g13", 3, 0.75] },
    lead: { 12: ["g4", 0.65], 15: ["a4", 0.69] },
  },
  {
    id: "head-c",
    name: "Tema Cmaj9",
    drums: "swing",
    walk: ["c2", "g1", "a1", "b1"],
    guitar: { 3: ["cMaj9", 3, 0.66], 10: ["cMaj9", 4, 0.77] },
    lead: {
      0: ["c5", 0.83],
      4: ["a4", 0.7],
      7: ["g4", 0.71],
      12: ["a4", 0.77],
    },
  },
  {
    id: "head-am",
    name: "Tema Am9",
    drums: "answer",
    walk: ["a1", "e1", "f1", "c2"],
    guitar: { 2: ["aMin9", 5, 0.72], 12: ["aMin9", 3, 0.66] },
    lead: { 2: ["c5", 0.81], 9: ["a4", 0.75], 15: ["g4", 0.58] },
  },
  {
    id: "head-dm",
    name: "Tema Dm9",
    drums: "swing",
    walk: ["d2", "c2", "a1", "f1"],
    guitar: { 0: ["dMin9", 4, 0.7], 11: ["dMin9", 3, 0.73] },
    lead: {
      0: ["f4", 0.73],
      4: ["a4", 0.8],
      7: ["c5", 0.74],
      12: ["d4", 0.63],
    },
  },
  {
    id: "head-g",
    name: "Tema G13",
    drums: "answer",
    walk: ["g1", "b1", "d2", "f1"],
    guitar: { 3: ["g13", 3, 0.68], 8: ["g13", 5, 0.74] },
    lead: {
      2: ["d4", 0.68],
      6: ["g4", 0.8],
      10: ["a4", 0.7],
      15: ["d4", 0.59],
    },
  },
  {
    id: "head-em",
    name: "Tema Em7",
    drums: "swing",
    walk: ["e1", "g1", "b1", "g1"],
    guitar: { 2: ["eMin7", 5, 0.74], 12: ["eMin7", 3, 0.63] },
    lead: { 0: ["g4", 0.76], 4: ["a4", 0.7], 8: ["d4", 0.7], 11: ["g4", 0.76] },
  },
  {
    id: "answer-am",
    name: "Jawaban Am9",
    drums: "answer",
    walk: ["a1", "c2", "b1", "c2"],
    guitar: { 3: ["aMin9", 3, 0.7], 9: ["aMin9", 4, 0.69] },
    lead: { 2: ["a4", 0.78], 7: ["c5", 0.83], 11: ["g4", 0.64] },
  },
  {
    id: "answer-dm",
    name: "Jawaban Dm9",
    drums: "swing",
    walk: ["d2", "a1", "f1", "e1"],
    guitar: { 0: ["dMin9", 4, 0.73], 10: ["dMin9", 3, 0.66] },
    lead: {
      3: ["f4", 0.69],
      7: ["a4", 0.75],
      10: ["f4", 0.64],
      14: ["d4", 0.71],
    },
  },
  {
    id: "turnaround",
    name: "Turnaround G13",
    drums: "answer",
    walk: ["g1", "d2", "g1", "b1"],
    guitar: { 2: ["g13", 4, 0.72], 11: ["g13", 3, 0.62] },
    lead: { 6: ["d4", 0.64], 10: ["g4", 0.75], 15: ["a4", 0.63] },
    fill: { tom: { 11: 0.5, 14: 0.44 } },
  },
  {
    id: "bridge-f",
    name: "Gitar Fmaj9",
    drums: "bridge",
    walk: ["f1", "a1", "c2", "f1"],
    guitar: {
      0: ["fMaj9", 5, 0.78],
      6: [["a3"], 2, 0.79],
      9: [["c4"], 2, 0.82],
      12: [["g3"], 3, 0.75],
    },
  },
  {
    id: "bridge-em",
    name: "Gitar Em7",
    drums: "bridge",
    walk: ["e1", "g1", "b1", "e1"],
    guitar: {
      0: ["eMin7", 5, 0.76],
      6: [["b3"], 2, 0.79],
      9: [["g3"], 2, 0.76],
      12: [["d4"], 3, 0.83],
    },
  },
  {
    id: "bass-dm",
    name: "Jalan Bass Dm9",
    drums: "bass",
    bass: {
      0: ["d2", 4, 0.9],
      4: ["c2", 3, 0.78],
      7: ["a1", 1, 0.68],
      8: ["f1", 4, 0.85],
      12: ["e1", 2, 0.79],
      14: ["f1", 2, 0.71],
    },
    guitar: { 0: ["dMin9", 3, 0.53], 11: ["dMin9", 3, 0.59] },
  },
  {
    id: "bass-g",
    name: "Jalan Bass G13",
    drums: "bass",
    bass: {
      0: ["g1", 4, 0.94],
      4: ["b1", 3, 0.87],
      7: ["c2", 1, 0.71],
      8: ["d2", 3, 0.89],
      11: ["c2", 1, 0.73],
      12: ["b1", 4, 0.85],
    },
    guitar: { 4: ["g13", 3, 0.58], 11: ["g13", 3, 0.62] },
  },
  {
    id: "coda-c",
    name: "Isyarat Cmaj9",
    drums: "intro",
    bass: {
      0: ["c2", 4, 0.86],
      4: ["g1", 3, 0.78],
      8: ["a1", 3, 0.72],
      12: ["b1", 4, 0.81],
    },
    guitar: {
      0: ["cMaj9", 3, 0.7],
      6: ["cMaj9", 3, 0.77],
      12: [["d4"], 3, 0.75],
    },
    lead: { 0: ["c5", 0.82], 6: ["a4", 0.72], 12: ["g4", 0.71] },
  },
  {
    id: "last",
    name: "Akor Terakhir C6/9",
    drums: "ending",
    bass: { 0: ["c2", 12, 0.88] },
    guitar: { 0: ["cSixNine", 14, 0.83] },
    lead: { 0: ["c5", 0.85] },
  },
];

export function jazzMasterDemo() {
  const project = withGuitar(withBass(newComposition("Jazz Master")));
  project.pack.id = jazzKit.id;
  project.timing.bpm = 136;
  project.timing.swing = 0.08;
  project.master.volume = 0.65;
  Object.assign(project.instrument, { volume: 0.26, pan: -0.3 });
  Object.assign(project.bass, { volume: 0.84, credits: harmonyCredits.bass });
  Object.assign(project.guitar, {
    volume: 0.57,
    pan: 0.26,
    credits: harmonyCredits.guitar,
  });

  const mix = {
    kick: [0.34, 0],
    snare: [0.43, -0.12],
    "closed-hat": [0.34, -0.35],
    "open-hat": [0.58, 0.37],
    clap: [0.26, 0.29],
    tom: [0.31, 0.17],
    rim: [0.41, -0.13],
    shaker: [0.29, 0.37],
  };
  for (const track of project.tracks)
    [track.volume, track.pan] = mix[track.role];
  project.patterns = chart.map((bar) => {
    const pattern = {
      ...emptyPattern(bar.id, bar.name),
      notes: Array(16).fill(null),
      bassNotes: Array(16).fill(null),
      guitarNotes: Array(16).fill(null),
    };
    for (const [role, hits] of Object.entries({
      ...drums[bar.drums],
      ...bar.fill,
    })) {
      Object.assign(pattern.steps[role], hits);
    }
    bar.walk?.forEach((pitch, beat) => {
      pattern.bassNotes[beat * 4] = {
        pitch,
        duration: 4,
        velocity: [0.9, 0.75, 0.84, 0.77][beat],
      };
    });
    for (const [step, [pitch, duration, velocity]] of Object.entries(
      bar.bass ?? {},
    )) {
      pattern.bassNotes[step] = { pitch, duration, velocity };
    }
    for (const [step, [harmony, duration, velocity]] of Object.entries(
      bar.guitar,
    )) {
      const pitches = Array.isArray(harmony) ? harmony : chords[harmony];
      pattern.guitarNotes[step] = { pitches: [...pitches], duration, velocity };
    }
    for (const [step, [pitch, velocity]] of Object.entries(bar.lead ?? {})) {
      pattern.notes[step] = { pitch, velocity };
    }
    return pattern;
  });
  const theme = [
    "head-c",
    "head-am",
    "head-dm",
    "head-g",
    "head-em",
    "answer-am",
    "answer-dm",
    "turnaround",
  ];
  project.activePattern = "intro-c";
  project.chain = [...theme];
  project.song = {
    version: 1,
    loop: false,
    sections: [
      { name: "Pembuka", patterns: ["intro-c", "intro-g"], repeat: 2 },
      { name: "Tema Utama", patterns: theme, repeat: 2 },
      {
        name: "Giliran Gitar",
        patterns: ["bridge-f", "bridge-em", "head-dm", "head-g"],
        repeat: 2,
      },
      {
        name: "Giliran Bass",
        patterns: ["bass-dm", "bass-g", "head-c", "answer-am"],
        repeat: 2,
      },
      { name: "Tema Kembali", patterns: theme, repeat: 1 },
      {
        name: "Penutup",
        patterns: ["answer-dm", "turnaround", "coda-c", "last"],
        repeat: 1,
      },
    ],
  };
  return project;
}
