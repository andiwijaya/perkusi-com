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
const strokes = { X: 0.99, x: 0.72, g: 0.42, "-": 0 };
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
  softB: [
    [0, "b1", 9],
    [11, "d2", 4],
  ],
  softA: [
    [0, "a1", 8],
    [10, "e2", 4],
  ],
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
    sitar: "D--- --f- ---- --a-",
    flute: [
      [1, "f#4", 6, 0.87],
      [7, "a4", 5, 0.84],
      [12, "b4", 4, 0.77],
    ],
    guitar: [[0, "nylon-d4", 3]],
  },
  {
    id: "opening-reply",
    name: "Gendang Masuk",
    drums: [
      "X--- ---- --x- ----",
      "---- ---- X--- ----",
      "---- --g- ---- --x-",
      "---- ---- ---- x---",
    ],
    bass: "a",
    sitar: "---- A--- ---- -ea-",
    flute: [
      [0, "a4", 8, 0.9],
      [9, "e4", 4, 0.79],
      [13, "f#4", 3, 0.83],
    ],
    guitar: [[8, "nylon-c#5", 2]],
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
    sitar: "---- -f-- A--- ---f",
    flute: [
      [0, "f#4", 7, 0.88],
      [8, "d4", 5, 0.81],
      [14, "f#4", 2, 0.83],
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
    sitar: "E--- ---- -A-- --e-",
    flute: [
      [0, "g4", 8, 0.86],
      [8, "e4", 4, 0.8],
      [12, "b4", 4, 0.84],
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
    sitar: "D--- ---- A--d ----",
    flute: [
      [0, "b4", 5, 0.83],
      [5, "d5", 6, 0.9],
      [11, "b4", 3, 0.82],
      [14, "g4", 2, 0.76],
    ],
    guitar: [[4, "nylon-g4", 2]],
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
    sitar: "E--- --e- --A- ----",
    flute: [
      [0, "e4", 5, 0.82],
      [5, "g4", 3, 0.81],
      [8, "a4", 6, 0.89],
      [14, "c#5", 2, 0.81],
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
    sitar: "D--- ---- --a- -ef-",
    flute: [
      [0, "f#4", 4, 0.9],
      [4, "a4", 3, 0.88],
      [7, "b4", 2, 0.76],
      [9, "a4", 5, 0.93],
    ],
    guitar: [[14, "nylon-f#4", 2]],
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
    sitar: "--D- --a- ---- -D--",
    flute: [
      [0, "b4", 4, 0.88],
      [4, "d5", 6, 0.94],
      [10, "b4", 3, 0.84],
      [13, "g4", 3, 0.79],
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
    sitar: "E--- ---- --a- --E-",
    flute: [
      [0, "g4", 5, 0.88],
      [6, "e5", 5, 0.91],
      [11, "d5", 2, 0.84],
      [13, "b4", 3, 0.82],
    ],
    guitar: [
      [5, "nylon-e4", 3],
      [12, "nylon-g4", 2],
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
    sitar: "---- A--- ---- e-a-",
    flute: [
      [0, "c#5", 6, 0.92],
      [6, "b4", 2, 0.83],
      [8, "a4", 6, 0.89],
    ],
    guitar: [[14, "nylon-c#5", 2]],
  },
  {
    id: "dream-b",
    name: "Jeda Melodi B Minor",
    drums: [
      "x--- ---- ---- ----",
      "---- ---- g--- ----",
      "---- ---- ---- --g-",
    ],
    bass: "softB",
    sitar: "F--- ---- a--- --f-",
    flute: [
      [1, "d5", 7, 0.88],
      [8, "b4", 5, 0.84],
      [13, "f#4", 3, 0.77],
    ],
    guitar: [[0, "nylon-b4", 3]],
  },
  {
    id: "dream-a",
    name: "Gendang Ambil Alih",
    drums: [
      "x--- ---- --x- ----",
      "---- ---- x--- ----",
      "---- --g- ---- --x-",
      "---- ---- ---- x---",
    ],
    bass: "softA",
    sitar: "---- E--- a--- ----",
    flute: [
      [0, "e5", 6, 0.88],
      [6, "c#5", 4, 0.85],
      [10, "a4", 5, 0.83],
    ],
    guitar: [[15, "nylon-e4", 2]],
  },
  {
    id: "solo-dholak",
    name: "Dholak Bertanya",
    drums: [
      "X--- --x- ---- ----",
      "---- ---- X--- x---",
      "---- ---- ---- --g-",
    ],
  },
  {
    id: "solo-mridangam",
    name: "Mridangam Menjawab",
    drums: [
      "x--- ---- ---- ----",
      "---- ---- x--- ----",
      "---- X-x- --x- --X-",
    ],
  },
  {
    id: "finale",
    name: "Reff Terakhir",
    drums: [
      "X--- --x- --x- --g-",
      "---- ---- X--- ----",
      "---- x--- ---- --x-",
      "---- x--- ---- x---",
    ],
    bass: "d",
    sitar: "D--- --f- --a- -efd",
    flute: [
      [0, "f#4", 4, 0.9],
      [4, "a4", 4, 0.89],
      [8, "d5", 8, 0.96],
    ],
    guitar: [
      [7, "nylon-f#4", 3],
      [14, "nylon-a4", 2],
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
    sitar: "D--- ---- ---- ----",
    flute: [
      [0, "f#4", 4, 0.84],
      [4, "e4", 3, 0.78],
      [7, "d4", 9, 0.85],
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
  Object.assign(project.timing, { bpm: 124, swing: 0.085 });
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
    clap: [0.54, -0.29],
    tom: [0.54, -0.29],
    rim: [0.54, -0.29],
    shaker: [0.54, -0.29],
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
    for (const [step, pitch, duration] of bass[bar.bass] ?? []) {
      pattern.bassNotes[step] = {
        pitch,
        duration,
        velocity: duration >= 8 ? 0.93 : 0.77,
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
        patterns: ["opening-call", "opening-reply", "verse-g", "verse-a"],
        repeat: 1,
      },
      { name: "Bait", patterns: verse, repeat: 2 },
      { name: "Reff Bollywood", patterns: hook, repeat: 2 },
      {
        name: "Jembatan Melodi",
        patterns: ["dream-b", "verse-g", "verse-e", "dream-a"],
        repeat: 1,
      },
      {
        name: "Sahutan Gendang",
        patterns: ["solo-dholak", "solo-mridangam"],
        repeat: 2,
      },
      { name: "Reff Kembali", patterns: hook, repeat: 2 },
      {
        name: "Penutup",
        patterns: ["finale", "hook-g", "hook-a", "closing-hit"],
        repeat: 1,
      },
    ],
  };
  return project;
}
