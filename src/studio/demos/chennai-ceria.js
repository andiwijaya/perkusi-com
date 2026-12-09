import { withBass } from "../../project/bass.js";
import { newComposition } from "../../project/composition-model.js";
import { withGuitar } from "../../project/guitar.js";
import { harmonyCredits } from "../../project/studio-harmony.js";
import { emptyPattern } from "../../project/studio-model.js";
import { dholakSitarKit } from "../../project/studio-registry.js";

const drumRoles = ["kick", "snare", "closed-hat", "open-hat"];
const sitarRoles = { d: "clap", e: "tom", f: "rim", a: "shaker" };
const strokes = { X: 0.99, x: 0.72, g: 0.42, "-": 0 };
const bass = {
  d: [
    [0, "d2", 5],
    [7, "a1", 2],
    [10, "d2", 4],
  ],
  b: [
    [0, "b1", 6],
    [8, "a1", 2],
    [12, "b1", 3],
  ],
  e: [
    [0, "e2", 4],
    [6, "e2", 2],
    [9, "g1", 3],
    [13, "b1", 2],
  ],
  g: [
    [0, "g1", 6],
    [8, "d2", 4],
    [13, "g1", 2],
  ],
  a: [
    [0, "a1", 5],
    [7, "e2", 2],
    [10, "a1", 4],
  ],
  softB: [
    [0, "b1", 7],
    [9, "b1", 5],
  ],
  softA: [
    [0, "a1", 6],
    [8, "e2", 4],
    [14, "a1", 2],
  ],
  last: [[0, "d2", 12]],
};

// Each group is one beat. The chorus pairs a singing nylon line with
// short sitar replies. The hand drums carry the offbeats through both phrases.
const chart = [
  {
    id: "opening-call",
    name: "Petikan Pembuka",
    drums: [
      "---- ---- x--- ----",
      "---- ---- ---- ---g",
      "---- --g- ---- -x--",
      "---- ---- ---- --g-",
    ],
    bass: "d",
    sitar: "D--- --f- ---- --a-",
    guitar: [
      [2, "nylon-f#4", 4],
      [8, "nylon-a4", 4],
      [12, "nylon-b4", 3],
    ],
  },
  {
    id: "opening-reply",
    name: "Gendang Masuk",
    drums: [
      "X--- --x- X--- x---",
      "--g- X--x --g- X--x",
      "-g-- ---- -x-- --x-",
      "---- x--- ---- x---",
    ],
    bass: "a",
    sitar: "---- A--- ---- -ea-",
    guitar: [
      [0, "nylon-a4", 5],
      [7, "nylon-e4", 3],
      [11, "nylon-f#4", 4],
    ],
  },
  {
    id: "verse-b",
    name: "Bait Pertama",
    drums: [
      "X--- --x- X--- -x--",
      "--g- X--x --x- X--g",
      "-g-- ---- -x-- --x-",
      "---- x--- ---- x---",
    ],
    bass: "b",
    sitar: "---- -f-- A--- ---f",
    guitar: [
      [0, "nylon-f#4", 4],
      [6, "nylon-d4", 3],
      [11, "nylon-e4", 2],
      [13, "nylon-f#4", 3],
    ],
  },
  {
    id: "verse-e",
    name: "Jawaban Bait",
    drums: [
      "X--- x--- X--- ---x",
      "--x- X--g --x- X--g",
      "-g-- -x-- ---- -x--",
      "---- x--- ---- --x-",
    ],
    bass: "e",
    sitar: "E--- ---- -A-- --e-",
    guitar: [
      [0, "nylon-g4", 5],
      [6, "nylon-e4", 4],
      [12, "nylon-b4", 4],
    ],
  },
  {
    id: "verse-g",
    name: "Bait Naik",
    drums: [
      "X--- --x- X--- --x-",
      "---g X-x- --g- X-x-",
      "-x-- ---g -g-- ---x",
      "---- x--- ---- x---",
    ],
    bass: "g",
    sitar: "D--- ---- A--d ----",
    guitar: [
      [1, "nylon-b4", 3],
      [5, "nylon-d5", 4],
      [10, "nylon-a4", 2],
      [13, "nylon-g4", 3],
    ],
  },
  {
    id: "verse-a",
    name: "Jelang Reff",
    drums: [
      "X--- x--- X--x --x-",
      "---x X--g --x- X-xX",
      "-g-- ---- -x-- -x--",
      "---- x--- ---- x--x",
    ],
    bass: "a",
    sitar: "E--- --e- --A- ----",
    guitar: [
      [0, "nylon-e4", 3],
      [4, "nylon-g4", 3],
      [8, "nylon-a4", 5],
      [14, "nylon-e4", 2],
    ],
  },
  {
    id: "hook-d",
    name: "Tema Chennai Ceria",
    drums: [
      "X--- --x- X--x --x-",
      "--x- X--g --x- X--x",
      "-g-- -x-- -g-- --x-",
      "---- X--- ---- X--g",
    ],
    bass: "d",
    sitar: "D--- ---- --a- -ef-",
    guitar: [
      [0, "nylon-f#4", 3],
      [3, "nylon-a4", 3],
      [7, "nylon-b4", 1],
      [8, "nylon-a4", 5],
    ],
  },
  {
    id: "hook-g",
    name: "Sahutan di G",
    drums: [
      "X--- --x- X--- -x--",
      "---x X-x- --x- X---",
      "-x-- ---g -x-- -x--",
      "---- X--- --x- X---",
    ],
    bass: "g",
    sitar: "--D- --a- ---- -D--",
    guitar: [
      [0, "nylon-b4", 3],
      [4, "nylon-d5", 4],
      [8, "nylon-b4", 2],
      [10, "nylon-a4", 2],
      [12, "nylon-g4", 4],
    ],
  },
  {
    id: "hook-e",
    name: "Lompatan Melodi",
    drums: [
      "X--x --x- X--- --x-",
      "--g- X--x --X- X-x-",
      "-x-- -x-- ---- ---x",
      "---- X--- ---- X---",
    ],
    bass: "e",
    sitar: "E--- ---- --a- --E-",
    guitar: [
      [0, "nylon-g4", 5],
      [6, "nylon-e5", 4],
      [10, "nylon-d5", 3],
      [13, "nylon-b4", 3],
    ],
  },
  {
    id: "hook-a",
    name: "Putaran Reff",
    drums: [
      "X--- --x- X--- ---X",
      "---x X--x --x- X--x",
      "-x-- --g- -x-- -x--",
      "---- X--- ---- X---",
    ],
    bass: "a",
    sitar: "---- A--- ---- e-a-",
    guitar: [
      [0, "nylon-c#5", 4],
      [5, "nylon-b4", 2],
      [7, "nylon-a4", 5],
      [13, "nylon-e4", 2],
    ],
  },
  {
    id: "dream-b",
    name: "Jeda Melodi B Minor",
    drums: [
      "X--- ---- x--- ----",
      "---- g--- ---- x---",
      "---- --x- ---- --x-",
      "---- ---- --g- ----",
    ],
    bass: "softB",
    sitar: "F--- ---- a--- --f-",
    guitar: [
      [2, "nylon-d5", 6],
      [9, "nylon-b4", 3],
      [13, "nylon-f#4", 3],
    ],
  },
  {
    id: "dream-a",
    name: "Gendang Ambil Alih",
    drums: [
      "x--- ---- X--- --X-",
      "---- x--- --x- X-xX",
      "--x- ---- -x-- -x--",
      "---- x--- ---- X---",
    ],
    bass: "softA",
    sitar: "---- E--- a--- ----",
    guitar: [
      [0, "nylon-e5", 4],
      [5, "nylon-c#5", 3],
      [9, "nylon-a4", 5],
    ],
  },
  {
    id: "solo-dholak",
    name: "Dholak Bertanya",
    drums: [
      "X--- x-x- X--- --X-",
      "--x- X--x --xX X--x",
      "-g-- ---g -g-- -x--",
      "---- x--- ---- x---",
    ],
  },
  {
    id: "solo-mridangam",
    name: "Mridangam Menjawab",
    drums: [
      "X--- ---- X--- --X-",
      "---- x--- --g- X-x-",
      "--Xx -X-x --Xx -X-x",
      "---- x--- ---- x---",
    ],
  },
  {
    id: "finale",
    name: "Reff Terakhir",
    drums: [
      "X--- --x- Xx-x --x-",
      "--X- X--x --X- X--x",
      "-x-- -x-x -x-- -x-x",
      "X--- X--- X--- X---",
    ],
    bass: "d",
    sitar: "D--- --f- --a- -efd",
    guitar: [
      [0, "nylon-f#4", 3],
      [3, "nylon-a4", 3],
      [7, "nylon-b4", 1],
      [8, "nylon-d5", 5],
    ],
  },
  {
    id: "closing-hit",
    name: "Akhir di D",
    drums: [
      "X--- ---- ---- ----",
      "X--- ---- ---- ----",
      "---- x--- ---- ----",
      "X--- ---- ---- ----",
    ],
    bass: "last",
    sitar: "D--- ---- ---- ----",
    guitar: [
      [0, "nylon-f#4", 4],
      [4, "nylon-e4", 4],
      [8, "nylon-d4", 8],
    ],
  },
];

export function chennaiCeriaDemo() {
  const project = withGuitar(withBass(newComposition("Chennai Ceria")));
  project.pack.id = dholakSitarKit.id;
  Object.assign(project.timing, { bpm: 124, swing: 0.085 });
  project.master.volume = 0.73;
  Object.assign(project.bass, { volume: 0.34, credits: harmonyCredits.bass });
  Object.assign(project.guitar, {
    volume: 0.31,
    pan: 0.24,
    credits: harmonyCredits.classicalGuitar,
  });
  const mix = {
    kick: [1, 0],
    snare: [0.98, -0.14],
    "closed-hat": [1, 0.24],
    "open-hat": [0.67, 0.38],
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
    for (const [step, pitch, duration] of bass[bar.bass] ?? []) {
      pattern.bassNotes[step] = {
        pitch,
        duration,
        velocity: step === 0 ? 0.91 : 0.74,
      };
    }
    for (const [step, pitch, duration] of bar.guitar ?? []) {
      pattern.guitarNotes[step] = {
        pitch,
        duration,
        velocity: duration >= 4 ? 0.82 : 0.69,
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
