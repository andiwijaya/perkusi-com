import { withBass } from "../../project/bass.js";
import { newComposition } from "../../project/composition-model.js";
import { withGuitar } from "../../project/guitar.js";
import {
  harmonyCredits,
  withBansuriCredits,
} from "../../project/studio-harmony.js";
import { emptyPattern } from "../../project/studio-model.js";
import { dholakSitarKit } from "../../project/studio-registry.js";

const drumRoles = ["kick", "snare", "closed-hat", "open-hat"];
const sitarRoles = { d: "clap", e: "tom", f: "rim", a: "shaker" };
const strokes = { X: 0.99, x: 0.72, g: 0.42, p: 0.24, "-": 0 };
const bass = {
  d: [
    [0, "d2", 8],
    [10, "a1", 3],
    [14, "a2", 2],
  ],
  b: [
    [0, "b1", 8],
    [10, "d2", 3],
    [14, "a1", 2],
  ],
  e: [
    [0, "e2", 8],
    [10, "b1", 3],
    [14, "g2", 2],
  ],
  g: [
    [0, "g1", 8],
    [10, "d2", 3],
    [14, "g2", 2],
  ],
  a: [
    [0, "a1", 8],
    [10, "e2", 3],
    [14, "a2", 2],
  ],
  softB: [[0, "b1", 12, 0.32]],
  softG: [[0, "g1", 13, 0.33]],
  softE: [[0, "e2", 12, 0.3]],
  softA: [[0, "a1", 12, 0.3]],
  softD: [[0, "d2", 13, 0.32]],
  last: [[0, "d2", 12]],
};

// Each group is one beat. The dholak marks a half-time backbeat on beat
// three, with room for sustained bass notes and short mridangam replies.
const chart = [
  {
    id: "opening-call",
    name: "Petikan Pembuka",
    drums: [
      "---- ---- x--- ----",
      "---- ---- ---- ----",
      "---- ---- ---- --g-",
    ],
    bass: "d",
    sitar: "D--- --fa ---- -efA",
    flute: [
      [1, "f#4", 2, 0.83],
      [3, "e4", 2, 0.78],
      [5, "f#4", 2, 0.88],
      [7, "a4", 3, 0.91],
      [11, "b4", 3, 0.89],
    ],
    guitar: [[0, "nylon-d4", 3]],
  },
  {
    id: "verse-b",
    name: "Bait Pertama",
    drums: [
      "X--- ---- --x- ----",
      "---- ---- X--- ----",
      "---- --g- ---- ----",
      "---- ---- ---- x---",
    ],
    bass: "b",
    sitar: "---- -f-- Ad-- --f-",
    flute: [
      [0, "f#4", 3, 0.9],
      [3, "a4", 2, 0.8],
      [5, "b4", 3, 0.87],
      [10, "d4", 2, 0.82],
      [12, "e4", 2, 0.83],
      [14, "f#4", 2, 0.88],
    ],
    guitar: [
      [7, "nylon-b4", 3],
      [13, "nylon-d4", 2],
    ],
  },
  {
    id: "verse-e",
    name: "Jawaban Bait",
    drums: [
      "X--- ---- ---- --x-",
      "---- ---- X--- ----",
      "---- ---- --x- ----",
      "---- x--- ---- x---",
    ],
    bass: "e",
    sitar: "E--- ---a -ed- --e-",
    flute: [
      [0, "g4", 3, 0.87],
      [3, "a4", 2, 0.8],
      [5, "b4", 2, 0.88],
      [8, "e4", 3, 0.9],
      [11, "g4", 2, 0.84],
      [13, "b4", 3, 0.89],
    ],
    guitar: [
      [7, "nylon-g4", 2],
      [15, "nylon-e4", 2],
    ],
  },
  {
    id: "verse-g",
    name: "Bait Naik",
    drums: [
      "X--- --x- ---- ----",
      "---- ---- X--- ----",
      "---- ---- ---- --x-",
      "---- ---- ---- x---",
    ],
    bass: "g",
    sitar: "D--- --ad --e- --D-",
    flute: [
      [0, "b4", 2, 0.88],
      [2, "a4", 2, 0.82],
      [4, "b4", 2, 0.89],
      [6, "d5", 3, 0.92],
      [10, "b4", 2, 0.85],
      [12, "a4", 2, 0.82],
      [14, "g4", 2, 0.84],
    ],
    guitar: [[9, "nylon-g4", 2]],
  },
  {
    id: "verse-a",
    name: "Jelang Reff",
    drums: [
      "X--- ---- --x- ----",
      "---- ---- X--- --g-",
      "---- --x- ---- ----",
      "---- x--- ---- x---",
    ],
    bass: "a",
    sitar: "E--- ---e A--- e-a-",
    flute: [
      [0, "e4", 3, 0.83],
      [3, "f#4", 2, 0.83],
      [5, "g4", 2, 0.81],
      [7, "a4", 3, 0.9],
      [11, "b4", 2, 0.84],
      [14, "c#5", 2, 0.9],
    ],
    guitar: [
      [4, "nylon-e4", 2],
      [13, "nylon-a4", 2],
    ],
  },
  {
    id: "hook-d",
    name: "Tema Chennai Ceria",
    drums: [
      "X--- ---- --x- --g-",
      "---- ---- X--- ----",
      "---- --x- ---- --x-",
      "---- x--- ---- x---",
    ],
    bass: "d",
    sitar: "--a- f--- -D-- -efA",
    flute: [
      [0, "f#4", 2, 0.92],
      [2, "a4", 2, 0.88],
      [4, "b4", 2, 0.9],
      [6, "a4", 3, 0.93],
      [10, "e4", 2, 0.82],
      [12, "f#4", 2, 0.86],
      [14, "a4", 2, 0.9],
    ],
    guitar: [[9, "nylon-f#4", 2]],
  },
  {
    id: "hook-g",
    name: "Sahutan di G",
    drums: [
      "X--- --x- ---- ----",
      "---- ---- X--- ----",
      "---- ---- --x- --g-",
      "---- x--- ---- x---",
    ],
    bass: "g",
    sitar: "--D- --ad ---- deD-",
    flute: [
      [0, "b4", 2, 0.88],
      [2, "d5", 3, 0.94],
      [6, "b4", 2, 0.88],
      [8, "a4", 2, 0.82],
      [10, "g4", 3, 0.9],
      [14, "b4", 2, 0.85],
    ],
    guitar: [[11, "nylon-d5", 2]],
  },
  {
    id: "hook-e",
    name: "Lompatan Melodi",
    drums: [
      "X--- ---- --x- ----",
      "---- ---- X--- ----",
      "---- --x- ---- --x-",
      "---- x--- ---- x---",
    ],
    bass: "e",
    sitar: "E--- ---- -Ea- --ed",
    flute: [
      [0, "g4", 2, 0.86],
      [2, "b4", 2, 0.89],
      [4, "d5", 2, 0.88],
      [6, "e5", 3, 0.94],
      [10, "d5", 2, 0.86],
      [12, "b4", 2, 0.88],
      [14, "g4", 2, 0.82],
    ],
    guitar: [
      [5, "nylon-e4", 3],
      [9, "nylon-g4", 2],
    ],
  },
  {
    id: "hook-a",
    name: "Putaran Reff",
    drums: [
      "X--- --x- --x- ----",
      "---- ---- X--- --g-",
      "---- ---- ---- x---",
      "---- x--- ---- ----",
    ],
    bass: "a",
    sitar: "---- A--- Ea-- -fA-",
    flute: [
      [0, "c#5", 3, 0.93],
      [3, "b4", 2, 0.85],
      [5, "a4", 3, 0.9],
      [9, "e4", 2, 0.84],
      [11, "g4", 2, 0.83],
      [13, "a4", 3, 0.92],
    ],
    guitar: [[14, "nylon-c#5", 2]],
  },
  {
    id: "solo-b",
    name: "Suling Naik ke B",
    drums: ["p--- ---- ---- ----", "---- ---- p--- ----"],
    bass: "softB",
    sitar: "---- ---A F-d- ---f",
    flute: [
      [0, "f#4", 2, 0.92],
      [2, "a4", 2, 0.86],
      [4, "b4", 3, 0.94],
      [11, "d4", 2, 0.85],
      [13, "f#4", 3, 0.91],
    ],
  },
  {
    id: "solo-g",
    name: "Sahutan Sitar di G",
    drums: [
      "p--- ---- ---- ----",
      "---- ---- ---- ----",
      "---- ---- ---- p---",
    ],
    bass: "softG",
    sitar: "--a- ---- -d-a D---",
    flute: [
      [0, "b4", 2, 0.88],
      [2, "a4", 2, 0.81],
      [4, "b4", 2, 0.9],
      [6, "d5", 3, 0.96],
      [13, "b4", 3, 0.91],
    ],
  },
  {
    id: "solo-e",
    name: "Lari ke Nada Tinggi",
    drums: [
      "p--- ---- ---- ----",
      "---- ---- ---- ----",
      "---- ---- p--- ----",
    ],
    bass: "softE",
    sitar: "---- ---- -E-a e---",
    flute: [
      [0, "g4", 2, 0.89],
      [2, "b4", 2, 0.91],
      [4, "d5", 2, 0.89],
      [6, "e5", 3, 0.96],
      [12, "d5", 2, 0.87],
      [14, "b4", 2, 0.88],
    ],
  },
  {
    id: "solo-a",
    name: "Balasan di A",
    drums: ["p--- ---- ---- ----", "---- ---- p--- ----"],
    bass: "softA",
    sitar: "---- ---e A-e- --a-",
    flute: [
      [0, "c#5", 2, 0.94],
      [2, "b4", 2, 0.87],
      [4, "a4", 3, 0.92],
      [10, "e4", 2, 0.83],
      [12, "g4", 2, 0.85],
      [14, "a4", 2, 0.91],
    ],
  },
  {
    id: "solo-d",
    name: "Sahutan di D",
    drums: ["p--- ---- ---- ----"],
    bass: "softD",
    sitar: "---- ---- -A-f D---",
    flute: [
      [0, "a4", 2, 0.92],
      [2, "f#4", 2, 0.84],
      [4, "e4", 2, 0.83],
      [6, "f#4", 3, 0.9],
      [13, "a4", 3, 0.93],
    ],
  },
  {
    id: "solo-resolve",
    name: "Sitar Mengantar Reff",
    drums: ["p--- ---- ---- ----"],
    bass: "softD",
    sitar: "---- ---- --De f-D-",
    flute: [
      [0, "a4", 2, 0.91],
      [2, "f#4", 2, 0.87],
      [4, "e4", 2, 0.85],
      [6, "d4", 4, 0.92],
    ],
  },
  {
    id: "closing-hit",
    name: "Akhir di D",
    drums: [
      "X--- ---- ---- ----",
      "x--- ---- ---- ----",
      "---- ---- ---- ----",
      "x--- ---- ---- ----",
    ],
    bass: "last",
    sitar: "D--- ---a --f- --D-",
    flute: [
      [0, "f#4", 2, 0.88],
      [2, "a4", 2, 0.92],
      [4, "f#4", 2, 0.86],
      [6, "e4", 2, 0.81],
      [8, "d4", 8, 0.87],
    ],
    guitar: [
      [3, "nylon-a4", 3],
      [12, "nylon-d4", 4],
    ],
  },
];

export function chennaiCeriaDemo() {
  const project = withGuitar(withBass(newComposition("Chennai Ceria")));
  project.pack.id = dholakSitarKit.id;
  Object.assign(project.timing, { bpm: 132, swing: 0.085 });
  project.master.volume = 0.73;
  Object.assign(project.bass, { volume: 0.68, credits: harmonyCredits.bass });
  Object.assign(project.guitar, {
    volume: 0.49,
    pan: 0.08,
    credits: withBansuriCredits(harmonyCredits.classicalGuitar),
  });
  const mix = {
    kick: [0.92, 0],
    snare: [0.82, -0.14],
    "closed-hat": [0.86, 0.24],
    "open-hat": [0.48, 0.38],
    clap: [0.6, -0.29],
    tom: [0.6, -0.29],
    rim: [0.6, -0.29],
    shaker: [0.6, -0.29],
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
    for (const [index, rhythm] of bar.drums.entries()) {
      pattern.steps[drumRoles[index]] = [...rhythm.replaceAll(" ", "")].map(
        (hit) => strokes[hit],
      );
    }
    for (const [step, note] of [
      ...(bar.sitar ?? "").replaceAll(" ", ""),
    ].entries()) {
      if (note === "-") continue;
      pattern.steps[sitarRoles[note.toLowerCase()]][step] =
        note === note.toUpperCase() ? 0.91 : 0.62;
    }
    for (const [
      step,
      pitch,
      duration,
      velocity = duration >= 8 ? 0.93 : 0.77,
    ] of bass[bar.bass] ?? []) {
      pattern.bassNotes[step] = {
        pitch,
        duration,
        velocity,
      };
    }
    for (const [step, pitch, duration, velocity] of bar.flute ?? []) {
      pattern.guitarNotes[step] = {
        pitch: `bansuri-${pitch}`,
        duration,
        velocity,
      };
    }
    for (const [step, pitch, duration] of bar.guitar ?? []) {
      pattern.guitarNotes[step] = {
        pitch,
        duration,
        velocity: 0.43,
      };
    }
    return pattern;
  });

  const verse = ["verse-b", "verse-e", "verse-g", "verse-a"];
  const hook = ["hook-d", "hook-g", "hook-e", "hook-a"];
  project.activePattern = "opening-call";
  project.chain = [...verse, ...hook];
  project.song = {
    version: 1,
    loop: false,
    sections: [
      {
        name: "Pembuka",
        patterns: ["opening-call", "solo-a", "verse-g", "verse-a"],
        repeat: 1,
      },
      { name: "Bait", patterns: verse, repeat: 2 },
      { name: "Reff Bollywood", patterns: hook, repeat: 2 },
      {
        name: "Sahutan Suling & Sitar",
        patterns: [
          "solo-b",
          "solo-g",
          "solo-e",
          "solo-a",
          "solo-d",
          "solo-g",
          "solo-b",
          "solo-a",
          "solo-b",
          "solo-g",
          "solo-e",
          "solo-a",
          "solo-d",
          "solo-e",
          "solo-a",
          "solo-resolve",
        ],
        repeat: 1,
      },
      { name: "Reff Kembali", patterns: hook, repeat: 2 },
      {
        name: "Penutup",
        patterns: ["hook-d", "hook-g", "hook-a", "closing-hit"],
        repeat: 1,
      },
    ],
  };
  return project;
}
