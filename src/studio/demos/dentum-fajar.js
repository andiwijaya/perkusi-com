import { withBass } from "../../project/bass.js";
import { newComposition } from "../../project/composition-model.js";
import { withGuitar } from "../../project/guitar.js";
import { emptyKendhang, withKendhang } from "../../project/kendhang.js";
import { harmonyCredits } from "../../project/studio-harmony.js";
import { emptyPattern } from "../../project/studio-model.js";
import { drumGamelanKit } from "../../project/studio-registry.js";

const chords = {
  dm: ["d3", "f3", "a3"],
  f: ["f3", "a3", "c4"],
  c: ["e3", "g3", "c4"],
  g: ["g3", "b3", "d4"],
};

// Drum and kendang rows use sixteenth notes. Spaces divide the four beats.
// Accents (X), ordinary hits (x) and ghost notes (g) share the same grid.
const velocities = { X: 0.99, x: 0.72, g: 0.31, "-": 0 };
const drums = {
  signal: { kick: "x--- ---- ---- ----", tom: "---- ---- ---- --g-" },
  opening: {
    kick: "x--- ---- x--- ----",
    snare: "---- g--- ---- --x-",
    clap: "---- ---- --x- x---",
    tom: "---- ---- ---- -x-X",
  },
  verse: {
    kick: "X--- --x- X--x ----",
    snare: "---- X--- ---g X---",
    "closed-hat": "x-g- x-x- x-g- x-g-",
  },
  verseAnswer: {
    kick: "X--- ---x --X- ----",
    snare: "---- X--g ---- X---",
    "closed-hat": "x-g- x--- x-x- x---",
    tom: "---- ---- ---- --x-",
  },
  lift: {
    kick: "X--- --x- ---- ---X",
    snare: "---- X--- -gX- ----",
    "closed-hat": "x-g- x--- ---- ----",
    clap: "---- ---- x--X --x-",
    tom: "---- ---- ---- X--X",
  },
  chorus: {
    kick: "X--x --x- X--- --x-",
    snare: "---- X--- --g- X---",
    "closed-hat": "--x- x-g- x-x- x-g-",
    "open-hat": "X--- ---- ---- ----",
  },
  chorusAnswer: {
    kick: "X--- --x- X--x ---x",
    snare: "---- X--- ---- X---",
    "closed-hat": "x-g- x-x- x-g- x---",
    clap: "---- ---- ---- --x-",
    tom: "---- ---- ---- ---x",
  },
  chorusTurn: {
    kick: "X--- --x- X--- --X-",
    snare: "---- X--- ---g ---X",
    "closed-hat": "x-g- x-x- ---- ----",
    clap: "---- ---- x--- x-x-",
    tom: "---- ---- --X- -xX-",
  },
  tomBreak: {
    kick: "x--- ---- ---- --x-",
    snare: "---- ---- --g- ----",
    clap: "---- ---- x-x- ----",
    tom: "---- ---- ---x x---",
  },
  returnFill: {
    kick: "X--- ---x ---- ---X",
    snare: "---- ---- g-X- ----",
    clap: "--x- ---- x--X --x-",
    tom: "---- x--- -x-- X--X",
  },
  punches: {
    kick: "X--x --X- ---- X---",
    snare: "---- --X- ---- X---",
    "open-hat": "X--- ---- ---- ----",
    clap: "---- ---- x--- ----",
    tom: "---- ---- --X- X---",
  },
  lastHit: {
    kick: "X--- ---- ---- ----",
    snare: "X--- ---- ---- ----",
    "open-hat": "X--- ---- ---- ----",
    tom: "X--- ---- ---- ----",
  },
};

const kendang = {
  sparse: { tak: "---- --x- ---- -x--", thung: "---- ---- -x-- ----" },
  verse: { tak: "--g- ---x ---- ---x", thung: "---- --x- -x-- ----" },
  chorus: { tak: "--g- ---x --x- -x--", thung: "---- --x- ---x --x-" },
  break: { tak: "---x -x-x ---- X--x", thung: "X--- --x- --x- --x-" },
  answer: { tak: "--x- ---x ---- ----", thung: "---- x--- ---- ---x" },
  punches: { tak: "---- ---- ---x ----", thung: "X--- --x- ---- X---" },
  lastHit: { thung: "X--- ---- ---- ----" },
};

// Melodic events give step and pitch, then the gate (bass/guitar) and velocity.
const score = [
  {
    id: "gong-call",
    name: "Gong Pembuka",
    drums: "signal",
    gong: "X--- ---- ---- ----",
    bilah: [
      [0, "d4", 0.86],
      [3, "a4", 0.65],
      [6, "c5", 0.83],
      [12, "f4", 0.74],
    ],
  },
  {
    id: "intro-answer",
    name: "Sahutan Kendang",
    drums: "opening",
    kendang: "sparse",
    gangsa: "---- x--- ---- ----",
    bilah: [
      [0, "g4", 0.76],
      [3, "a4", 0.69],
      [6, "d4", 0.81],
    ],
    bass: [
      [0, "d2", 7, 0.73],
      [8, "a1", 4, 0.68],
      [15, "c2", 1, 0.62],
    ],
    guitar: [[0, "dm", 10, 0.59]],
  },
  {
    id: "verse-d",
    name: "Langkah di Dm",
    drums: "verse",
    kendang: "verse",
    gangsa: "---- ---- ---- --x-",
    bilah: [
      [2, "d4", 0.68],
      [7, "f4", 0.74],
      [13, "a4", 0.76],
    ],
    bass: [
      [0, "d2", 4, 0.86],
      [6, "a1", 2, 0.74],
      [8, "d2", 3, 0.87],
      [11, "c2", 2, 0.68],
      [14, "a1", 2, 0.7],
    ],
    guitar: [
      [0, "dm", 5, 0.61],
      [10, "dm", 4, 0.48],
    ],
  },
  {
    id: "verse-c",
    name: "Langkah di C",
    drums: "verseAnswer",
    kendang: "sparse",
    bilah: [
      [0, "g4", 0.7],
      [6, "c5", 0.77],
      [10, "g4", 0.65],
      [14, "f4", 0.63],
    ],
    bass: [
      [0, "c2", 5, 0.87],
      [7, "g1", 2, 0.72],
      [10, "e2", 4, 0.83],
      [15, "e1", 1, 0.69],
    ],
    guitar: [
      [0, "c", 6, 0.56],
      [10, "c", 4, 0.53],
    ],
  },
  {
    id: "verse-g",
    name: "Langkah di G",
    drums: "verse",
    kendang: "verse",
    bilah: [
      [2, "g4", 0.76],
      [6, "d4", 0.68],
      [11, "a4", 0.76],
      [14, "g4", 0.64],
    ],
    bass: [
      [0, "g1", 4, 0.88],
      [6, "d2", 2, 0.79],
      [8, "g2", 3, 0.83],
      [11, "d2", 2, 0.77],
      [14, "a1", 2, 0.74],
    ],
    guitar: [
      [0, "g", 5, 0.62],
      [10, "g", 3, 0.49],
    ],
  },
  {
    id: "lift",
    name: "Fill Menuju Reff",
    drums: "lift",
    kendang: "answer",
    bilah: [
      [0, "a4", 0.83],
      [3, "c5", 0.86],
      [6, "a4", 0.71],
    ],
    bass: [
      [0, "d2", 4, 0.85],
      [6, "c2", 2, 0.8],
      [8, "a1", 3, 0.78],
      [15, "e1", 1, 0.79],
    ],
    guitar: [[0, "dm", 7, 0.65]],
  },
  {
    id: "chorus-f",
    name: "Reff di F",
    drums: "chorus",
    kendang: "chorus",
    gangsa: "-x-- ---- -x-- ----",
    bilah: [
      [0, "f4", 0.92],
      [3, "a4", 0.93],
      [6, "c5", 0.98],
      [11, "a4", 0.81],
      [14, "g4", 0.76],
    ],
    bass: [
      [0, "f1", 3, 0.94],
      [3, "c2", 2, 0.83],
      [6, "a1", 2, 0.82],
      [8, "f1", 4, 0.94],
      [14, "g1", 2, 0.8],
    ],
    guitar: [
      [0, "f", 8, 0.77],
      [8, "f", 6, 0.72],
    ],
  },
  {
    id: "chorus-c",
    name: "Reff di C",
    drums: "chorusAnswer",
    kendang: "chorus",
    gangsa: "---- -x-- ---- --x-",
    bilah: [
      [0, "g4", 0.86],
      [3, "c5", 0.96],
      [7, "g4", 0.79],
      [10, "a4", 0.76],
      [13, "c5", 0.83],
    ],
    bass: [
      [0, "c2", 4, 0.96],
      [6, "e2", 2, 0.8],
      [8, "g1", 3, 0.86],
      [11, "c2", 3, 0.82],
      [15, "f1", 1, 0.75],
    ],
    guitar: [
      [0, "c", 7, 0.76],
      [8, "c", 6, 0.7],
    ],
  },
  {
    id: "chorus-g",
    name: "Reff di G",
    drums: "chorus",
    kendang: "chorus",
    gangsa: "---- ---- -x-- ----",
    bilah: [
      [0, "g4", 0.92],
      [3, "a4", 0.9],
      [6, "c5", 0.94],
      [10, "g4", 0.86],
      [13, "d4", 0.75],
    ],
    bass: [
      [0, "g1", 3, 0.95],
      [3, "d2", 2, 0.86],
      [6, "g2", 2, 0.88],
      [8, "g1", 3, 0.95],
      [12, "a1", 2, 0.79],
      [14, "c2", 2, 0.8],
    ],
    guitar: [
      [0, "g", 7, 0.72],
      [8, "g", 5, 0.7],
    ],
  },
  {
    id: "chorus-d",
    name: "Reff di Dm",
    drums: "chorusTurn",
    kendang: "answer",
    gong: "x--- ---- ---- ----",
    bilah: [
      [0, "a4", 0.88],
      [3, "f4", 0.83],
      [6, "d4", 0.91],
    ],
    bass: [
      [0, "d2", 5, 0.95],
      [6, "a1", 2, 0.82],
      [8, "d2", 3, 0.94],
      [14, "e1", 2, 0.79],
    ],
    guitar: [[0, "dm", 8, 0.78]],
  },
  {
    id: "kendang-break",
    name: "Giliran Kendang",
    kendang: "break",
    gangsa: "---- ---- x--- ----",
    bilah: [
      [0, "d4", 0.78],
      [7, "f4", 0.74],
      [11, "a4", 0.8],
    ],
    bass: [
      [0, "d2", 4, 0.71],
      [8, "a1", 3, 0.64],
    ],
  },
  {
    id: "tom-break",
    name: "Tom Menjawab",
    drums: "tomBreak",
    kendang: "answer",
    gong: "---- ---- ---- x---",
    bilah: [
      [3, "c5", 0.84],
      [6, "a4", 0.74],
    ],
  },
  {
    id: "reprise-fill",
    name: "Panggilan Drum",
    drums: "returnFill",
    gong: "x--- ---- ---- ----",
  },
  {
    id: "chorus-finale",
    name: "Reff Puncak",
    drums: "chorusTurn",
    kendang: "chorus",
    gangsa: "-x-- -x-- -x-- ----",
    gong: "X--- ---- ---- ----",
    bilah: [
      [0, "c5", 0.99],
      [3, "a4", 0.94],
      [6, "c5", 0.99],
      [9, "f4", 0.86],
    ],
    bass: [
      [0, "f1", 3, 0.97],
      [3, "c2", 2, 0.88],
      [6, "a1", 2, 0.86],
      [8, "f1", 3, 0.96],
      [14, "a1", 2, 0.84],
    ],
    guitar: [
      [0, "f", 8, 0.83],
      [8, "f", 5, 0.76],
    ],
  },
  {
    id: "outro-punches",
    name: "Aksen Bersama",
    drums: "punches",
    kendang: "punches",
    gangsa: "---- --X- ---- ----",
    bilah: [
      [0, "f4", 0.91],
      [3, "g4", 0.8],
      [6, "a4", 0.93],
      [12, "c5", 0.9],
    ],
    bass: [
      [0, "f1", 2, 0.93],
      [3, "g1", 2, 0.86],
      [6, "a1", 3, 0.92],
      [12, "c2", 2, 0.94],
    ],
    guitar: [
      [0, "f", 2, 0.74],
      [6, "g", 3, 0.74],
      [12, "c", 2, 0.77],
    ],
  },
  {
    id: "outro-hit",
    name: "Gong Penutup",
    drums: "lastHit",
    kendang: "lastHit",
    gong: "X--- ---- ---- ----",
    bilah: [
      [0, "d4", 0.9],
      [4, "a4", 0.56],
    ],
    bass: [[0, "d2", 12, 0.96]],
    guitar: [[0, "dm", 12, 0.81]],
  },
];

function setHits(row, beat) {
  row.splice(
    0,
    row.length,
    ...beat
      .replaceAll(" ", "")
      .split("")
      .map((hit) => velocities[hit]),
  );
}

export function dentumFajarDemo() {
  const project = withGuitar(
    withBass(withKendhang(newComposition("Dentum Fajar"))),
  );
  project.pack.id = drumGamelanKit.id;
  project.timing.bpm = 118;
  project.master.volume = 0.73;
  project.instrument.volume = 0.68;
  project.instrument.pan = -0.29;
  Object.assign(project.bass, { volume: 0.79, credits: harmonyCredits.bass });
  Object.assign(project.kendhang, { volume: 0.69, pan: 0.19 });
  Object.assign(project.guitar, {
    volume: 0.37,
    pan: 0.4,
    credits: harmonyCredits.guitar,
  });

  const mix = {
    kick: [0.94, 0],
    snare: [0.98, 0],
    "closed-hat": [0.45, -0.32],
    "open-hat": [0.63, 0.35],
    clap: [0.94, -0.23],
    tom: [0.96, 0.26],
    rim: [0.71, 0.36],
    shaker: [0.62, 0],
  };
  for (const track of project.tracks) {
    [track.volume, track.pan] = mix[track.role];
  }

  project.patterns = score.map((bar) => {
    const pattern = {
      ...emptyPattern(bar.id, bar.name),
      notes: Array(16).fill(null),
      kendhang: emptyKendhang(),
      bassNotes: Array(16).fill(null),
      guitarNotes: Array(16).fill(null),
    };
    for (const [role, rhythm] of Object.entries(drums[bar.drums] ?? {})) {
      setHits(pattern.steps[role], rhythm);
    }
    for (const [stroke, rhythm] of Object.entries(kendang[bar.kendang] ?? {})) {
      setHits(pattern.kendhang[stroke], rhythm);
    }
    if (bar.gangsa) setHits(pattern.steps.rim, bar.gangsa);
    if (bar.gong) setHits(pattern.steps.shaker, bar.gong);
    for (const [step, pitch, velocity] of bar.bilah ?? []) {
      pattern.notes[step] = { pitch, velocity };
    }
    for (const [step, pitch, duration, velocity] of bar.bass ?? []) {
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

  const verse = ["verse-d", "verse-c", "verse-g", "lift"];
  const chorus = ["chorus-f", "chorus-c", "chorus-g", "chorus-d"];
  project.activePattern = "gong-call";
  project.chain = [...verse, ...chorus];
  project.song = {
    version: 1,
    loop: false,
    sections: [
      {
        name: "Panggilan Fajar",
        patterns: ["gong-call", "intro-answer", "verse-d", "lift"],
        repeat: 1,
      },
      { name: "Langkah Maju", patterns: verse, repeat: 2 },
      { name: "Reff", patterns: chorus, repeat: 2 },
      {
        name: "Kendang dan Tom",
        patterns: [
          "kendang-break",
          "tom-break",
          "kendang-break",
          "reprise-fill",
        ],
        repeat: 1,
      },
      { name: "Reff Kembali", patterns: chorus, repeat: 2 },
      {
        name: "Puncak",
        patterns: ["chorus-finale", "chorus-c", "chorus-g", "chorus-d"],
        repeat: 1,
      },
      {
        name: "Penutup",
        patterns: ["chorus-finale", "lift", "outro-punches", "outro-hit"],
        repeat: 1,
      },
    ],
  };
  return project;
}
