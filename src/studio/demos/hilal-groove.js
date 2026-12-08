import { withBass } from "../../project/bass.js";
import { newComposition } from "../../project/composition-model.js";
import { withGuitar } from "../../project/guitar.js";
import { harmonyCredits } from "../../project/studio-harmony.js";
import { emptyPattern } from "../../project/studio-model.js";
import { oudDarbukaKit } from "../../project/studio-registry.js";

const oud = {
  d: "open-hat",
  e: "clap",
  f: "tom",
  g: "rim",
  a: "shaker",
};
const darbuka = { d: "kick", t: "snare" };
const tambourine = { j: "closed-hat" };

// Each group is one beat. Uppercase accents leave room for quieter ornaments.
// Oud letters follow D, Eb, F#, G, A. Darbuka letters distinguish Dum and Tak.
const rhythms = {
  soft: "D--- --t- d--- ----",
  entry: "D-T- ---- d--- T--t",
  maqsum: "D-T- --T- D--- T---",
  answer: "D-Tt --T- D--t T-t-",
  hook: "D-T- -tT- D-t- T--t",
  turn: "D-T- --T- D--- TtTt",
  break: "D-Tt -tTd D-tT Tt-t",
  reply: "D--- --Tt D--- TtT-",
  pickup: "D-T- --T- D-Tt TTT-",
  stop: "D--- ---- ---- ----",
};
const jingles = {
  sparse: "---- --j- ---- --j-",
  beat: "--j- --J- --j- J---",
  push: "j-j- --J- --j- J-j-",
  fill: "--j- --J- j--- J-jj",
  stop: "J--- ---- ---- ----",
};

// Bass lines give the sixteenth-note step, pitch, gate and velocity.
const bass = {
  pedal: [
    [0, "d2", 6, 0.82],
    [8, "d2", 4, 0.79],
    [14, "a1", 2, 0.7],
  ],
  pulse: [
    [0, "d2", 3, 0.91],
    [5, "a1", 2, 0.74],
    [8, "d2", 4, 0.88],
    [13, "a1", 2, 0.73],
  ],
  rise: [
    [0, "d2", 3, 0.94],
    [4, "a1", 2, 0.77],
    [7, "d2", 3, 0.88],
    [11, "a2", 1, 0.81],
    [13, "d2", 2, 0.87],
  ],
  g: [
    [0, "g1", 4, 0.89],
    [6, "d2", 2, 0.78],
    [8, "g1", 3, 0.83],
    [12, "g2", 2, 0.8],
    [15, "a1", 1, 0.66],
  ],
  turn: [
    [0, "d2", 4, 0.89],
    [6, "a1", 2, 0.77],
    [8, "d2", 5, 0.86],
    [15, "a1", 1, 0.68],
  ],
  final: [[0, "d2", 11, 0.89]],
};

const drones = {
  d: { pitches: ["d3", "a3"], duration: 12, velocity: 0.66 },
  g: { pitches: ["d3", "g3"], duration: 10, velocity: 0.62 },
};

const score = [
  {
    id: "oud-call",
    name: "Panggilan Oud",
    melody: "D--e F-g- f-e- D---",
  },
  {
    id: "oud-answer",
    name: "Jawaban Oud",
    melody: "g--a G-f- E--f D---",
    drums: "soft",
    drone: "d",
  },
  {
    id: "dum-entry",
    name: "Darbuka Masuk",
    melody: "D--d e-F- G--- --f-",
    drums: "entry",
    jingle: "sparse",
    bass: "pedal",
  },
  {
    id: "pickup",
    name: "Isyarat Maqsum",
    melody: "E-f- g-F- D--- ----",
    drums: "turn",
    jingle: "beat",
    bass: "turn",
  },
  {
    id: "verse-d",
    name: "Maqsum di D",
    melody: "D--e f-G- f-e- D--e",
    drums: "maqsum",
    jingle: "beat",
    bass: "pulse",
    drone: "d",
  },
  {
    id: "verse-g",
    name: "Singgah di G",
    melody: "F-g- A--g f-G- --a-",
    drums: "answer",
    jingle: "sparse",
    bass: "g",
    drone: "g",
  },
  {
    id: "verse-d-alt",
    name: "Variasi Oud",
    melody: "d-eF -g-f E-f- D---",
    drums: "maqsum",
    jingle: "beat",
    bass: "pulse",
  },
  {
    id: "hook-rise",
    name: "Reff Naik",
    melody: "D-eF G--a A-ga F-g-",
    drums: "hook",
    jingle: "push",
    bass: "rise",
    drone: "d",
  },
  {
    id: "hook-g",
    name: "Reff di G",
    melody: "G-a- Aag- F-g- G--a",
    drums: "answer",
    jingle: "beat",
    bass: "g",
    drone: "g",
  },
  {
    id: "hook-fall",
    name: "Reff Turun",
    melody: "A--g F--g f-E- d-ef",
    drums: "hook",
    jingle: "push",
    bass: "pulse",
  },
  {
    id: "hook-home",
    name: "Kembali ke D",
    melody: "G-f- E--f E-e- D---",
    drums: "turn",
    jingle: "fill",
    bass: "turn",
    drone: "d",
  },
  {
    id: "darbuka-solo",
    name: "Giliran Darbuka",
    drums: "break",
    jingle: "sparse",
  },
  {
    id: "oud-duet",
    name: "Oud Menjawab",
    melody: "---- ---- G-fe D--d",
    drums: "reply",
    jingle: "beat",
  },
  {
    id: "return-fill",
    name: "Fill Menuju Reff",
    melody: "D-eF G--- --a- ----",
    drums: "pickup",
    jingle: "fill",
    bass: "pedal",
  },
  {
    id: "hook-peak",
    name: "Reff Puncak",
    melody: "D-eF G--a AaaG -Fa-",
    drums: "answer",
    jingle: "push",
    bass: "rise",
    drone: "d",
  },
  {
    id: "last-d",
    name: "Nada Terakhir",
    melody: "D--- ---- ---- ----",
    drums: "stop",
    jingle: "stop",
    bass: "final",
    drone: "d",
  },
];

function writePhrase(steps, phrase, roles, accent, soft) {
  for (const [step, note] of [...phrase.replaceAll(" ", "")].entries()) {
    if (note === "-") continue;
    steps[roles[note.toLowerCase()]][step] =
      note === note.toUpperCase() ? accent : soft;
  }
}

export function hilalGrooveDemo() {
  const project = withGuitar(withBass(newComposition("Hilal Groove")));
  project.pack.id = oudDarbukaKit.id;
  project.timing.bpm = 108;
  project.master.volume = 0.69;
  Object.assign(project.bass, { volume: 0.72, credits: harmonyCredits.bass });
  Object.assign(project.guitar, {
    volume: 0.3,
    pan: 0.36,
    credits: harmonyCredits.guitar,
  });

  const mix = {
    kick: [0.83, 0],
    snare: [0.74, 0.12],
    "closed-hat": [0.52, 0.35],
    "open-hat": [1, -0.18],
    clap: [0.75, -0.18],
    tom: [0.76, -0.18],
    rim: [0.78, -0.18],
    shaker: [0.9, -0.18],
  };
  for (const track of project.tracks) {
    [track.volume, track.pan] = mix[track.role];
  }

  project.patterns = score.map((bar) => {
    const pattern = {
      ...emptyPattern(bar.id, bar.name),
      notes: Array(16).fill(null),
      bassNotes: Array(16).fill(null),
      guitarNotes: Array(16).fill(null),
    };
    writePhrase(pattern.steps, bar.melody ?? "", oud, 0.98, 0.65);
    writePhrase(pattern.steps, rhythms[bar.drums] ?? "", darbuka, 0.97, 0.46);
    writePhrase(
      pattern.steps,
      jingles[bar.jingle] ?? "",
      tambourine,
      0.8,
      0.49,
    );
    for (const [step, pitch, duration, velocity] of bass[bar.bass] ?? []) {
      pattern.bassNotes[step] = { pitch, duration, velocity };
    }
    if (bar.drone) {
      const { pitches, ...envelope } = drones[bar.drone];
      pattern.guitarNotes[0] = { ...envelope, pitches: [...pitches] };
    }
    return pattern;
  });

  const verse = ["verse-d", "verse-g", "verse-d-alt", "pickup"];
  const hook = ["hook-rise", "hook-g", "hook-fall", "hook-home"];
  project.activePattern = "oud-call";
  project.chain = [...verse, ...hook];
  project.song = {
    version: 1,
    loop: false,
    sections: [
      {
        name: "Panggilan Oud",
        patterns: ["oud-call", "oud-answer", "dum-entry", "pickup"],
        repeat: 1,
      },
      { name: "Langkah Maqsum", patterns: verse, repeat: 2 },
      { name: "Reff Hijaz", patterns: hook, repeat: 2 },
      {
        name: "Darbuka dan Oud",
        patterns: ["darbuka-solo", "oud-duet", "darbuka-solo", "return-fill"],
        repeat: 1,
      },
      {
        name: "Reff Kembali",
        patterns: ["hook-peak", ...hook.slice(1), ...hook],
        repeat: 1,
      },
      {
        name: "Penutup",
        patterns: ["hook-peak", "hook-fall", "hook-home", "last-d"],
        repeat: 1,
      },
    ],
  };
  return project;
}
