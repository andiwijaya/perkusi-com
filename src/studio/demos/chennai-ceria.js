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
    [0, "d2", 3],
    [7, "d2", 2],
    [10, "a1", 2],
    [14, "d2", 2],
  ],
  b: [
    [0, "b1", 4],
    [6, "b1", 2],
    [9, "a1", 2],
    [12, "b1", 2],
  ],
  g: [
    [0, "g1", 4],
    [6, "g1", 2],
    [10, "d2", 2],
    [13, "g1", 2],
  ],
  a: [
    [0, "a1", 4],
    [7, "a1", 2],
    [10, "e2", 2],
    [14, "a1", 2],
  ],
  stops: [
    [0, "d2", 2],
    [3, "d2", 2],
    [6, "a1", 2],
    [12, "d2", 2],
  ],
  last: [[0, "d2", 8]],
};

// Each group is one beat. Dholak bass and treble trade strokes, leaving
// space for the pitched mridangam replies and the sitar's short phrases.
const chart = [
  {
    id: "opening-call",
    name: "Panggilan Dholak",
    drums: [
      "X--- ---x X--- --x-",
      "---- X-x- ---- Xx-x",
      "--g- ---- -x-g ----",
    ],
    sitar: "---- ---- ---- --de",
  },
  {
    id: "opening-reply",
    name: "Sitar Menyapa",
    drums: [
      "X--x --x- X--x --x-",
      "-x-- X--g --x- X-x-",
      "--g- -x-g -x-- -x-x",
      "---- x--- ---- X---",
    ],
    sitar: "F--- a--- F-e- D---",
    guitar: [
      [5, "nylon-a4", 2],
      [13, "nylon-f#4", 2],
    ],
  },
  {
    id: "dance-d",
    name: "Langkah Tari",
    drums: [
      "X--x --x- X--x --x-",
      "---- X--g --x- X--g",
      "-g-- -x-x -g-- -x-x",
      "---- x--- ---- x---",
    ],
    bass: "d",
    sitar: "D--f ---- E--d F---",
    guitar: [
      [5, "nylon-a4", 2],
      [13, "nylon-d4", 2],
    ],
  },
  {
    id: "dance-b",
    name: "Ayunan ke B Minor",
    drums: [
      "X--- --x- x-x- ---x",
      "--x- X--- ---x X-x-",
      "-g-g --x- -g-- -x--",
      "---- x--- --x- x---",
    ],
    bass: "b",
    sitar: "---- A-a- --f- A-f-",
    guitar: [
      [0, "nylon-b4", 3],
      [9, "nylon-f#4", 2],
    ],
  },
  {
    id: "dance-g",
    name: "Sitar dan Senar Nilon",
    drums: [
      "X--x --x- X--- ---x",
      "--x- X--g ---x X-x-",
      "-g-- -x-x --g- -x--",
      "---- x--- ---- x---",
    ],
    bass: "g",
    sitar: "D--- ---- a--d E---",
    guitar: [
      [2, "nylon-g4", 2],
      [5, "nylon-b4", 2],
      [13, "nylon-g4", 2],
    ],
  },
  {
    id: "dance-a",
    name: "Isyarat Masuk Reff",
    drums: [
      "X--- --x- X-x- ---X",
      "---x X--x -x-- X-X-",
      "-x-- -x-- ---x -x--",
      "---- x--- ---- X---",
    ],
    bass: "a",
    sitar: "E--- a--e A--- --ef",
    guitar: [
      [1, "nylon-e4", 2],
      [7, "nylon-c#5", 2],
    ],
  },
  {
    id: "hook-d",
    name: "Tema Chennai Ceria",
    drums: [
      "X--x --x- X--x --x-",
      "--x- X--g --X- X-x-",
      "-g-- -x-x -g-- -x-x",
      "X--- x--- ---- x---",
    ],
    bass: "d",
    sitar: "--A- A-fE -F-- D-f-",
    guitar: [
      [0, "nylon-d5", 2],
      [10, "nylon-a4", 2],
      [14, "nylon-f#4", 2],
    ],
  },
  {
    id: "hook-b",
    name: "Jawaban Senar Atas",
    drums: [
      "X--- --x- X-x- --x-",
      "---x X--g ---x X-x-",
      "-x-- -x-x -g-- -x--",
      "---- x--- x--- x---",
    ],
    bass: "b",
    sitar: "F--- a-f- --A- a---",
    guitar: [
      [2, "nylon-b4", 2],
      [9, "nylon-d5", 2],
      [13, "nylon-b4", 2],
    ],
  },
  {
    id: "hook-g",
    name: "Sahutan Reff",
    drums: [
      "X--x --x- X--x --x-",
      "---- X-x- --x- X-X-",
      "-xg- -x-x -g-- -x-x",
      "---- x--- ---- x---",
    ],
    bass: "g",
    sitar: "--A- A-fE --D- D---",
    guitar: [
      [0, "nylon-g4", 2],
      [10, "nylon-b4", 2],
      [14, "nylon-d5", 2],
    ],
  },
  {
    id: "hook-a",
    name: "Putaran Reff",
    drums: [
      "X--- --x- X-x- ---X",
      "--x- X--x ---x X-X-",
      "-g-- -xg- -x-- -x--",
      "---- x--- ---- X---",
    ],
    bass: "a",
    sitar: "E--- a-e- F-e- --A-",
    guitar: [
      [1, "nylon-e4", 2],
      [9, "nylon-c#5", 2],
      [14, "nylon-a4", 2],
    ],
  },
  {
    id: "solo-dholak",
    name: "Dholak Bertanya",
    drums: [
      "X--x --X- X--x --X-",
      "--x- Xx-x --x- Xx-X",
      "-g-- ---- -g-- ----",
    ],
  },
  {
    id: "solo-mridangam",
    name: "Mridangam Menjawab",
    drums: [
      "X--- ---- X--- ----",
      "---- --g- ---- --x-",
      "-Xx- x-Xx -Xx- x-Xx",
      "---- ---- ---- x---",
    ],
  },
  {
    id: "solo-final",
    name: "Gendang Serempak",
    drums: [
      "X--X --X- X--- ---X",
      "--gX --X- -x-x X-X-",
      "-x-- -x-x --x- -x-x",
      "X--- --x- ---- ---X",
    ],
  },
  {
    id: "peak",
    name: "Pesta Memuncak",
    drums: [
      "X--x --x- X--x --x-",
      "--x- X-xx --X- X-xx",
      "-x-- -x-g -x-- -x-x",
      "X--- x--- X--- x---",
    ],
    bass: "d",
    sitar: "--A- A-fE -F-A D-f-",
    guitar: [
      [0, "nylon-d5", 2],
      [5, "nylon-e5", 2],
      [10, "nylon-d5", 2],
      [14, "nylon-a4", 2],
    ],
  },
  {
    id: "closing-accents",
    name: "Aksen Penutup",
    drums: [
      "X--X --X- ---- X---",
      "X--X --X- ---- X---",
      "---- ---- xx-x ---x",
      "X--x --x- ---- X---",
    ],
    bass: "stops",
    sitar: "D--F --A- ---- F---",
    guitar: [
      [0, "nylon-d5", 2],
      [6, "nylon-a4", 2],
      [12, "nylon-f#4", 2],
    ],
  },
  {
    id: "closing-hit",
    name: "Pukulan Terakhir",
    drums: [
      "X--- ---- ---- ----",
      "X--- ---- ---- ----",
      "X--- ---- ---- ----",
      "X--- ---- ---- ----",
    ],
    bass: "last",
    sitar: "D--- ---- ---- ----",
    guitar: [[0, "nylon-d4", 8]],
  },
];

export function chennaiCeriaDemo() {
  const project = withGuitar(withBass(newComposition("Chennai Ceria")));
  project.pack.id = dholakSitarKit.id;
  Object.assign(project.timing, { bpm: 144, swing: 0.025 });
  project.master.volume = 0.73;
  Object.assign(project.bass, { volume: 0.34, credits: harmonyCredits.bass });
  Object.assign(project.guitar, {
    volume: 0.26,
    pan: 0.36,
    credits: harmonyCredits.classicalGuitar,
  });
  const mix = {
    kick: [1, 0],
    snare: [0.98, -0.14],
    "closed-hat": [1, 0.24],
    "open-hat": [0.67, 0.38],
    clap: [0.56, -0.26],
    tom: [0.56, -0.26],
    rim: [0.56, -0.26],
    shaker: [0.56, -0.26],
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
        velocity: step % 4 === 0 ? 0.72 : 0.61,
      };
    }
    return pattern;
  });

  const dance = ["dance-d", "dance-b", "dance-g", "dance-a"];
  const hook = ["hook-d", "hook-b", "hook-g", "hook-a"];
  project.activePattern = "opening-call";
  project.chain = [...dance, ...hook];
  project.song = {
    version: 1,
    loop: false,
    sections: [
      {
        name: "Buka Pesta",
        patterns: ["opening-call", "opening-reply", "dance-d", "dance-a"],
        repeat: 1,
      },
      { name: "Langkah Tari", patterns: dance, repeat: 2 },
      { name: "Reff Sitar", patterns: hook, repeat: 2 },
      {
        name: "Sahutan Gendang",
        patterns: [
          "solo-dholak",
          "solo-mridangam",
          "solo-dholak",
          "solo-final",
        ],
        repeat: 1,
      },
      { name: "Reff Kembali", patterns: hook, repeat: 2 },
      {
        name: "Puncak Pesta",
        patterns: ["peak", "hook-b", "hook-g", "hook-a"],
        repeat: 2,
      },
      {
        name: "Penutup",
        patterns: ["peak", "dance-a", "closing-accents", "closing-hit"],
        repeat: 1,
      },
    ],
  };
  return project;
}
