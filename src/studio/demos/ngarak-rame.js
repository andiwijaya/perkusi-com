import { withBass } from "../../project/bass.js";
import { newComposition } from "../../project/composition-model.js";
import { withGuitar } from "../../project/guitar.js";
import { harmonyCredits } from "../../project/studio-harmony.js";
import { emptyPattern } from "../../project/studio-model.js";
import { rebanaOudKit } from "../../project/studio-registry.js";

const rhythmRoles = {
  dasar: "kick",
  tepi: "snare",
  sela: "closed-hat",
  kerincing: "open-hat",
};
const notes = { d: "clap", e: "tom", f: "rim", a: "shaker" };
const strokes = { X: 0.97, x: 0.7, g: 0.38, "-": 0 };

// Four printable groups mirror the Studio grid. Alternating low and edge
// strokes keep the 3–3–2 accents clear as the other hands fill the gaps.
const drums = {
  approach: {
    dasar: "X--- ---- x--- ---x",
    tepi: "---- --x- ---- --X-",
    sela: "---- -x-- --g- ----",
  },
  reply: {
    dasar: "X--- ---- X--- ----",
    tepi: "---X --x- ---X --X-",
    sela: "-g-- x--g -x-- x--g",
    kerincing: "---- --x- ---- --x-",
  },
  ngarak: {
    dasar: "X--- ---- X--- ----",
    tepi: "---X --X- ---X --X-",
    sela: "-g-- x--g -g-- x--x",
    kerincing: "---- --x- ---- --x-",
  },
  alternate: {
    dasar: "X--- ---x X--- ----",
    tepi: "---X --x- ---- -XX-",
    sela: "-x-- x--- -g-X x--g",
    kerincing: "---x ---- ---- --x-",
  },
  pickup: {
    dasar: "X--- ---- X--- ---x",
    tepi: "---x --X- --X- xXX-",
    sela: "-g-- x--- -x-x ---x",
    kerincing: "---- --x- ---- --X-",
  },
  reff: {
    dasar: "X--- ---- X--- ---x",
    tepi: "---X --X- ---X --X-",
    sela: "-g-- x--x -g-- x-x-",
    kerincing: "x--- --X- x--- --X-",
  },
  reffReply: {
    dasar: "X--- ---- X--- ----",
    tepi: "---X --X- ---X x-X-",
    sela: "-x-- x--g -x-- -x-x",
    kerincing: "---- --X- ---- --X-",
  },
  turn: {
    dasar: "X--- ---- X--x ---X",
    tepi: "---X --X- --x- XxX-",
    sela: "-g-- x--x -g-- ---x",
    kerincing: "x--- --x- ---- X---",
  },
  lowCall: {
    dasar: "X--x --x- X--x ----",
    tepi: "---- ---- ---- --x-",
    sela: "---- -g-- --x- x---",
  },
  edgeAnswer: {
    dasar: "X--- ---- ---- X---",
    tepi: "---X x-X- x-XX -X--",
    sela: "-x-- -x-x -x-- --x-",
    kerincing: "---- --x- ---- X---",
  },
  peak: {
    dasar: "X--- ---x X--- ---x",
    tepi: "---X --X- ---X --X-",
    sela: "-x-x x--x -x-x xx-x",
    kerincing: "X--- --X- x--- --X-",
  },
  breaks: {
    dasar: "X--X --X- ---- X---",
    tepi: "---X --X- ---- X---",
    sela: "---- ---- ---- -xxx",
    kerincing: "X--- --X- ---- X---",
  },
  close: {
    dasar: "X--- ---- ---- ----",
    tepi: "X--- ---- ---- ----",
    kerincing: "X--- ---- ---- ----",
  },
};

// The low string notes are short so the centre of the rebana stays audible.
const bass = {
  d: [
    [0, "d2", 3, 0.85],
    [6, "a1", 2, 0.73],
    [8, "d2", 3, 0.86],
    [13, "a1", 2, 0.68],
  ],
  g: [
    [0, "g1", 4, 0.82],
    [6, "d2", 2, 0.75],
    [8, "g1", 3, 0.79],
    [14, "a1", 2, 0.69],
  ],
  a: [
    [0, "a1", 3, 0.77],
    [6, "e2", 2, 0.72],
    [8, "a1", 3, 0.78],
    [14, "c2", 2, 0.65],
  ],
  lift: [
    [0, "d2", 3, 0.89],
    [6, "a1", 2, 0.76],
    [8, "d2", 3, 0.91],
    [11, "a2", 1, 0.74],
    [14, "a1", 2, 0.71],
  ],
  stops: [
    [0, "d2", 2, 0.88],
    [3, "a1", 2, 0.77],
    [6, "c2", 2, 0.8],
    [12, "d2", 2, 0.87],
  ],
  final: [[0, "d2", 9, 0.81]],
};

const chart = [
  {
    id: "rebana-call",
    name: "Panggilan Rebana",
    drums: "approach",
    oud: "---- ---- ---- D-e-",
  },
  {
    id: "parade-answer",
    name: "Sahutan Pembuka",
    drums: "reply",
    oud: "D-e- F--- a-f- E-d-",
    guitar: [
      [5, "nylon-a4", 2, 0.61],
      [13, "nylon-d4", 2, 0.56],
    ],
  },
  {
    id: "walk-d",
    name: "Langkah Ngarak",
    drums: "ngarak",
    bass: "d",
    oud: "D--e F--a --f- E-d-",
    guitar: [
      [4, "nylon-f#4", 2, 0.54],
      [12, "nylon-d#4", 1, 0.44],
      [14, "nylon-d4", 2, 0.63],
    ],
  },
  {
    id: "walk-g",
    name: "Sahut di G",
    drums: "alternate",
    bass: "g",
    oud: "a--f --a- f--- d-e-",
    guitar: [
      [0, "nylon-g4", 3, 0.6],
      [5, "nylon-a4", 2, 0.63],
      [11, "nylon-g4", 2, 0.58],
    ],
  },
  {
    id: "walk-a",
    name: "Putar ke A",
    drums: "reply",
    bass: "a",
    oud: "A--a f--- A--f E---",
    guitar: [
      [2, "nylon-e4", 2, 0.54],
      [6, "nylon-a4", 2, 0.61],
      [14, "nylon-d4", 2, 0.51],
    ],
  },
  {
    id: "pickup",
    name: "Isyarat Reff",
    drums: "pickup",
    bass: "d",
    oud: "d-e- f-a- f--- ----",
    guitar: [
      [6, "nylon-a4", 2, 0.63],
      [9, "nylon-f#4", 2, 0.59],
    ],
  },
  {
    id: "hook-d",
    name: "Tema Ngarak",
    drums: "reff",
    bass: "lift",
    oud: "D-ed F-A- f-Af E-D-",
    guitar: [
      [4, "nylon-f#4", 2, 0.59],
      [6, "nylon-a4", 2, 0.66],
      [10, "nylon-a4", 2, 0.63],
      [14, "nylon-d4", 2, 0.68],
    ],
  },
  {
    id: "hook-a",
    name: "Jawab Tema",
    drums: "reffReply",
    bass: "a",
    oud: "A-a- f--a A--- f-e-",
    guitar: [
      [0, "nylon-a4", 3, 0.63],
      [6, "nylon-c5", 2, 0.66],
      [10, "nylon-a4", 2, 0.61],
      [13, "nylon-e4", 1, 0.58],
    ],
  },
  {
    id: "hook-g",
    name: "Sahut di Senar Atas",
    drums: "reff",
    bass: "g",
    oud: "f-A- f--a d-fa f---",
    guitar: [
      [0, "nylon-g4", 2, 0.68],
      [5, "nylon-a4", 2, 0.64],
      [8, "nylon-d5", 3, 0.73],
      [12, "nylon-g4", 2, 0.66],
    ],
  },
  {
    id: "hook-end",
    name: "Reff Turun ke D",
    drums: "turn",
    bass: "d",
    oud: "A--f E-F- e-D- ----",
    guitar: [
      [4, "nylon-d#4", 1, 0.56],
      [6, "nylon-f#4", 2, 0.64],
      [10, "nylon-d4", 3, 0.68],
    ],
  },
  { id: "solo-low", name: "Rebana Dasar Menyapa", drums: "lowCall" },
  { id: "solo-edge", name: "Rebana Tepi Menjawab", drums: "edgeAnswer" },
  {
    id: "return-fill",
    name: "Isyarat Masuk Lagi",
    drums: "pickup",
    oud: "---- ---- E-fA ----",
    guitar: [
      [10, "nylon-f#4", 2, 0.63],
      [11, "nylon-a4", 2, 0.65],
    ],
  },
  {
    id: "peak",
    name: "Rame Bareng",
    drums: "peak",
    bass: "lift",
    oud: "D-ef A-a- faAf E-D-",
    guitar: [
      [0, "nylon-d4", 2, 0.65],
      [4, "nylon-a4", 2, 0.73],
      [10, "nylon-d5", 2, 0.76],
      [14, "nylon-d4", 2, 0.72],
    ],
  },
  {
    id: "outro-stops",
    name: "Aksen Bersama",
    drums: "breaks",
    bass: "stops",
    oud: "D--F --A- ---- D---",
    guitar: [
      [0, "nylon-d4", 2, 0.69],
      [6, "nylon-a4", 2, 0.67],
      [12, "nylon-d4", 2, 0.71],
    ],
  },
  {
    id: "last-hit",
    name: "Pukulan Terakhir",
    drums: "close",
    bass: "final",
    oud: "D--- ---- ---- ----",
    guitar: [[0, "nylon-d4", 8, 0.71]],
  },
];

function writeHits(row, phrase) {
  for (const [step, hit] of [...phrase.replaceAll(" ", "")].entries()) {
    row[step] = strokes[hit];
  }
}

export function ngarakRameDemo() {
  const project = withGuitar(withBass(newComposition("Ngarak Rame")));
  project.pack.id = rebanaOudKit.id;
  project.timing.bpm = 150;
  project.timing.swing = 0.035;
  project.master.volume = 0.71;
  Object.assign(project.bass, { volume: 0.44, credits: harmonyCredits.bass });
  Object.assign(project.guitar, {
    volume: 0.36,
    pan: 0.32,
    credits: harmonyCredits.classicalGuitar,
  });
  const mix = {
    kick: [0.99, 0],
    snare: [0.93, -0.24],
    "closed-hat": [0.96, 0.23],
    "open-hat": [0.75, 0.41],
    clap: [0.76, -0.18],
    tom: [0.72, -0.18],
    rim: [0.74, -0.18],
    shaker: [0.71, -0.18],
  };
  for (const track of project.tracks) {
    [track.volume, track.pan] = mix[track.role];
  }

  project.patterns = chart.map((bar) => {
    const pattern = {
      ...emptyPattern(bar.id, bar.name),
      notes: Array(16).fill(null),
      bassNotes: Array(16).fill(null),
      guitarNotes: Array(16).fill(null),
    };
    for (const [part, rhythm] of Object.entries(drums[bar.drums])) {
      writeHits(pattern.steps[rhythmRoles[part]], rhythm);
    }
    for (const [step, note] of [
      ...(bar.oud ?? "").replaceAll(" ", ""),
    ].entries()) {
      if (note === "-") continue;
      pattern.steps[notes[note.toLowerCase()]][step] =
        note === note.toUpperCase() ? 0.94 : 0.63;
    }
    for (const [step, pitch, duration, velocity] of bass[bar.bass] ?? []) {
      pattern.bassNotes[step] = { pitch, duration, velocity };
    }
    for (const [step, pitch, duration, velocity] of bar.guitar ?? []) {
      pattern.guitarNotes[step] = { pitch, duration, velocity };
    }
    return pattern;
  });

  const procession = ["walk-d", "walk-g", "walk-a", "pickup"];
  const hook = ["hook-d", "hook-a", "hook-g", "hook-end"];
  project.activePattern = "rebana-call";
  project.chain = [...procession, ...hook];
  project.song = {
    version: 1,
    loop: false,
    sections: [
      {
        name: "Buka Jalan",
        patterns: ["rebana-call", "parade-answer", "walk-d", "pickup"],
        repeat: 1,
      },
      { name: "Ngarak", patterns: procession, repeat: 2 },
      { name: "Reff", patterns: hook, repeat: 2 },
      {
        name: "Sahut-sahutan Rebana",
        patterns: ["solo-low", "solo-edge", "solo-low", "return-fill"],
        repeat: 1,
      },
      { name: "Reff Kembali", patterns: hook, repeat: 2 },
      {
        name: "Rame Bareng",
        patterns: ["peak", "hook-a", "hook-g", "hook-end"],
        repeat: 2,
      },
      {
        name: "Aksen Penutup",
        patterns: ["peak", "pickup", "outro-stops", "last-hit"],
        repeat: 1,
      },
    ],
  };
  return project;
}
