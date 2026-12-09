import { withBass } from "../../project/bass.js";
import { newComposition } from "../../project/composition-model.js";
import { harmonyCredits } from "../../project/studio-harmony.js";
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
// Bilah answers the sitar between its attacks, using D, G and A to fit the harmony.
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
    sitar: "D--- -eF- A-a- -fE-",
    bilah: [[4, "d4", 0.55]],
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
    sitar: "F--- --a- F-d- --eF",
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
    sitar: "E--e ---A -e-D --E-",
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
    sitar: "D--- --a- A--d e-D-",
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
    sitar: "A--e --a- E--f -eA-",
    bilah: [[12, "a4", 0.57]],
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
    sitar: "A-a- f-E- --F- D--e",
    bilah: [
      [7, "a4", 0.69],
      [13, "d4", 0.6],
    ],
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
    sitar: "D-a- A--- e-a- --D-",
    bilah: [
      [6, "g4", 0.72],
      [12, "d4", 0.62],
    ],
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
    sitar: "E-e- --a- A--e D-E-",
    bilah: [
      [4, "g4", 0.65],
      [13, "d4", 0.59],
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
    sitar: "A--- e-f- E--a --A-",
    bilah: [
      [10, "a4", 0.69],
      [15, "d4", 0.55],
    ],
  },
  {
    id: "solo-b",
    name: "Petikan Naik di B Minor",
    drums: ["p--- ---- ---- ----", "---- ---- p--- ----"],
    bass: "softB",
    sitar: "F-fa A--- f-d- -eF-",
    bilah: [
      [1, "d4", 0.6],
      [7, "a4", 0.71],
      [11, "d4", 0.62],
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
    sitar: "D--e A-a- --eD D---",
    bilah: [
      [2, "g4", 0.72],
      [8, "d4", 0.64],
      [14, "g4", 0.61],
    ],
  },
  {
    id: "solo-e",
    name: "Lari Senar di E Minor",
    drums: [
      "p--- ---- ---- ----",
      "---- ---- ---- ----",
      "---- ---- p--- ----",
    ],
    bass: "softE",
    sitar: "E--- eaAe -eD- --E-",
    bilah: [
      [2, "g4", 0.7],
      [8, "g4", 0.64],
      [12, "d4", 0.59],
    ],
  },
  {
    id: "solo-a",
    name: "Balasan di A",
    drums: ["p--- ---- ---- ----", "---- ---- p--- ----"],
    bass: "softA",
    sitar: "A-a- efE- A--- --ea",
    bilah: [
      [3, "a4", 0.67],
      [10, "a4", 0.73],
      [12, "d4", 0.55],
    ],
  },
  {
    id: "solo-d",
    name: "Sahutan di D",
    drums: ["p--- ---- ---- ----"],
    bass: "softD",
    sitar: "D-e- f-F- A--f e-D-",
    bilah: [
      [3, "d4", 0.62],
      [9, "a4", 0.72],
      [15, "d4", 0.61],
    ],
  },
  {
    id: "solo-resolve",
    name: "Sitar Mengantar Reff",
    drums: ["p--- ---- ---- ----"],
    bass: "softD",
    sitar: "A--f E-e- F-ED D---",
    bilah: [
      [2, "a4", 0.65],
      [7, "a4", 0.66],
      [13, "d4", 0.73],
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
    sitar: "D--- --f- E-d- D---",
    bilah: [[12, "d4", 0.64]],
  },
];

export function chennaiCeriaDemo() {
  const project = withBass(newComposition("Chennai Ceria"));
  project.pack.id = dholakSitarKit.id;
  Object.assign(project.timing, { bpm: 132, swing: 0.085 });
  project.master.volume = 0.73;
  Object.assign(project.instrument, { volume: 0.48, pan: 0.27 });
  Object.assign(project.bass, { volume: 0.68, credits: harmonyCredits.bass });
  const mix = {
    kick: [0.92, 0],
    snare: [0.82, -0.14],
    "closed-hat": [0.86, 0.24],
    "open-hat": [0.48, 0.38],
    clap: [0.77, -0.08],
    tom: [0.77, -0.08],
    rim: [0.77, -0.08],
    shaker: [0.77, -0.08],
  };
  for (const track of project.tracks) {
    [track.volume, track.pan] = mix[track.role];
  }

  project.patterns = chart.map((bar) => {
    const pattern = {
      ...emptyPattern(bar.id, bar.name),
      notes: Array(16).fill(null),
      bassNotes: Array(16).fill(null),
    };
    for (const [index, rhythm] of bar.drums.entries()) {
      pattern.steps[drumRoles[index]] = [...rhythm.replaceAll(" ", "")].map(
        (hit) => strokes[hit],
      );
    }
    for (const [step, note] of [...bar.sitar.replaceAll(" ", "")].entries()) {
      if (note === "-") continue;
      pattern.steps[sitarRoles[note.toLowerCase()]][step] =
        note === note.toUpperCase() ? 0.91 : 0.62;
    }
    for (const [step, pitch, velocity] of bar.bilah ?? []) {
      pattern.notes[step] = { pitch, velocity };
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
        name: "Sitar & Bilah",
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
