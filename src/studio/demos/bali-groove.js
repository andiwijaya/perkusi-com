import { newComposition } from "../../project/composition-model.js";
import { emptyKendhang, withKendhang } from "../../project/kendhang.js";
import { emptyPattern } from "../../project/studio-model.js";
import { baliKit } from "../../project/studio-registry.js";

const pitchedRows = {
  a: "snare",
  b: "closed-hat",
  c: "open-hat",
  d: "clap",
  u: "tom",
  v: "rim",
};

// Gangsa lines share a 16-step grid. Uppercase marks an accent and a dash a rest.
// The lower ugal traces the phrase while gong and ceng-ceng punctuate it.
const score = [
  {
    id: "opening",
    name: "Pembuka Gong",
    polos: "A--- ---- ---- --b-",
    sangsih: "---- ---- ---c ----",
    ugal: "U--- ---- v--- ----",
    gong: { 0: 0.86 },
    thung: { 8: 0.53 },
  },
  {
    id: "first-response",
    name: "Tanya Jawab",
    polos: "A--- B--- --b- A---",
    sangsih: "---c ---d -c-- ---b",
    ugal: "U--- ---- V--- U---",
    tak: { 6: 0.47, 14: 0.65 },
    thung: { 0: 0.62, 11: 0.5 },
  },
  {
    id: "flow-a",
    name: "Pola A",
    polos: "A-b- A--b --B- A-b-",
    sangsih: "-c-c -cC- c--d -c-c",
    ugal: "U--- ---- V--- ----",
    ceng: { 2: 0.38, 6: 0.44, 11: 0.39, 14: 0.5 },
    tak: { 4: 0.72, 10: 0.48, 12: 0.71 },
    thung: { 0: 0.69, 7: 0.52, 11: 0.59 },
  },
  {
    id: "flow-b",
    name: "Pola B",
    polos: "B--a --B- A-b- A---",
    sangsih: "-cd- cC-d -c-d -c--",
    ugal: "V--- ---- U--- ----",
    ceng: { 2: 0.35, 7: 0.51, 10: 0.45, 13: 0.57 },
    tak: { 4: 0.63, 12: 0.77, 14: 0.53 },
    thung: { 0: 0.62, 6: 0.55, 10: 0.7 },
  },
  {
    id: "flow-c",
    name: "Pola C",
    polos: "C--b A-b- A--b --B-",
    sangsih: "-dd- -c-c -dC- d--c",
    ugal: "V--- U--- ---- V---",
    ceng: { 3: 0.47, 6: 0.46, 11: 0.54, 14: 0.55 },
    tak: { 4: 0.71, 7: 0.44, 12: 0.73, 15: 0.51 },
    thung: { 0: 0.75, 6: 0.59, 10: 0.63 },
  },
  {
    id: "flow-turn",
    name: "Putar Motif",
    polos: "C-b- C-b- A--a A---",
    sangsih: "-d-d -d-c -bD- C---",
    ugal: "V--- ---- ---- U---",
    gong: { 12: 0.73 },
    ceng: { 3: 0.53, 7: 0.49, 12: 0.67 },
    tak: { 4: 0.77, 9: 0.58, 11: 0.74 },
    thung: { 0: 0.71, 6: 0.64, 12: 0.83 },
  },
  {
    id: "kotekan-a",
    name: "Kotekan A",
    polos: "A-b- A--b --B- A-b-",
    sangsih: "-c-D -cC- d--c -c-d",
    ugal: "U--- ---V U--- V---",
    ceng: { 2: 0.53, 6: 0.63, 10: 0.49, 14: 0.68 },
    tak: { 3: 0.49, 4: 0.8, 8: 0.47, 12: 0.78, 15: 0.52 },
    thung: { 0: 0.81, 6: 0.69, 10: 0.76, 14: 0.57 },
  },
  {
    id: "kotekan-b",
    name: "Kotekan B",
    polos: "B--c --B- C-b- A--b",
    sangsih: "-dd- Dc-d -d-a -cc-",
    ugal: "V--- --U- ---- U---",
    ceng: { 3: 0.58, 7: 0.51, 11: 0.62, 15: 0.56 },
    tak: { 4: 0.77, 7: 0.53, 10: 0.46, 12: 0.82, 15: 0.63 },
    thung: { 0: 0.79, 5: 0.61, 8: 0.71, 13: 0.64 },
  },
  {
    id: "kotekan-c",
    name: "Kotekan C",
    polos: "C-b- C--a --A- B-b-",
    sangsih: "-d-d -dc- cb-D -d-c",
    ugal: "V--- ---- U--- --V-",
    ceng: { 2: 0.58, 6: 0.64, 11: 0.54, 14: 0.66 },
    tak: { 2: 0.5, 4: 0.76, 7: 0.52, 12: 0.8, 15: 0.6 },
    thung: { 0: 0.8, 6: 0.66, 9: 0.63, 13: 0.69 },
  },
  {
    id: "kotekan-turn",
    name: "Aksen Bersama",
    polos: "C--c --B- A--b A---",
    sangsih: "Ddd- cd-c -bd- C---",
    ugal: "V--- ---- ---- U---",
    gong: { 12: 0.95 },
    ceng: { 0: 0.65, 6: 0.56, 10: 0.61, 12: 0.77 },
    tak: { 4: 0.78, 7: 0.5, 9: 0.58, 10: 0.69, 11: 0.52 },
    thung: { 0: 0.82, 6: 0.62, 8: 0.74, 12: 0.9 },
  },
  {
    id: "quiet-call",
    name: "Ugal Bertanya",
    polos: "---- --b- ---- ----",
    sangsih: "---- ---- ---- -c--",
    ugal: "U--- V--- ---- U---",
    tak: { 10: 0.41, 14: 0.58 },
    thung: { 4: 0.5, 12: 0.58 },
  },
  {
    id: "quiet-answer",
    name: "Gangsa Menjawab",
    polos: "A--- --B- ---- A-b-",
    sangsih: "---d ---- -c-d -c-c",
    ugal: "V--- ---- V--- U---",
    ceng: { 7: 0.35, 15: 0.49 },
    tak: { 4: 0.58, 11: 0.61, 14: 0.68 },
    thung: { 0: 0.51, 8: 0.59, 12: 0.66 },
  },
  {
    id: "farewell",
    name: "Isyarat Penutup",
    polos: "C-b- B--a A-b- A---",
    sangsih: "-d-c -dc- -c-d ----",
    ugal: "V--- ---- U--- ----",
    ceng: { 7: 0.53, 12: 0.53 },
    tak: { 4: 0.7, 7: 0.58, 11: 0.74 },
    thung: { 0: 0.7, 8: 0.69, 12: 0.78 },
  },
  {
    id: "final-gong",
    name: "Gong Terakhir",
    polos: "A--- ---- ---- ----",
    sangsih: "C--- ---- ---- ----",
    ugal: "U--- ---- ---- ----",
    gong: { 0: 1 },
    ceng: { 0: 0.62 },
    thung: { 0: 0.74 },
  },
];

export function baliGrooveDemo() {
  const project = withKendhang(newComposition("Bali Groove"));
  project.pack.id = baliKit.id;
  project.timing.bpm = 116;
  project.master.volume = 0.63;
  project.kendhang.volume = 0.57;
  const mix = {
    kick: [0.93, 0],
    snare: [0.8, -0.34],
    "closed-hat": [0.78, -0.22],
    "open-hat": [0.73, 0.24],
    clap: [0.68, 0.35],
    tom: [0.81, -0.09],
    rim: [0.74, 0.1],
    shaker: [0.53, 0.45],
  };
  for (const track of project.tracks) {
    [track.volume, track.pan] = mix[track.role];
  }
  project.patterns = score.map((bar) => {
    const pattern = {
      ...emptyPattern(bar.id, bar.name),
      notes: Array(16).fill(null),
      kendhang: emptyKendhang(),
    };
    for (const line of [bar.polos, bar.sangsih, bar.ugal]) {
      for (const [step, symbol] of [...line.replaceAll(" ", "")].entries()) {
        const role = pitchedRows[symbol.toLowerCase()];
        if (role)
          pattern.steps[role][step] =
            symbol === symbol.toUpperCase() ? 0.94 : 0.66;
      }
    }
    Object.assign(pattern.steps.kick, bar.gong);
    Object.assign(pattern.steps.shaker, bar.ceng);
    Object.assign(pattern.kendhang.tak, bar.tak);
    Object.assign(pattern.kendhang.thung, bar.thung);
    return pattern;
  });
  const flow = ["flow-a", "flow-b", "flow-c", "flow-turn"];
  const kotekan = ["kotekan-a", "kotekan-b", "kotekan-c", "kotekan-turn"];
  project.activePattern = "opening";
  project.chain = [
    "opening",
    "first-response",
    ...kotekan,
    "farewell",
    "final-gong",
  ];
  project.song = {
    version: 1,
    loop: false,
    sections: [
      { name: "Pembuka", patterns: ["opening", "first-response"], repeat: 2 },
      { name: "Alur Gangsa", patterns: flow, repeat: 2 },
      { name: "Kotekan", patterns: kotekan, repeat: 2 },
      {
        name: "Ugal dan Gangsa",
        patterns: ["quiet-call", "quiet-answer"],
        repeat: 2,
      },
      { name: "Kotekan Kembali", patterns: kotekan, repeat: 2 },
      {
        name: "Penutup",
        patterns: ["flow-turn", "farewell", "final-gong"],
        repeat: 1,
      },
    ],
  };
  return project;
}
