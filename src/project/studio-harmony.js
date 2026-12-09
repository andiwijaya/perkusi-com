import { ProjectError } from "./schema.js";
import { GUITAR_CREDITS, GUITAR_PITCHES } from "./guitar.js";
// The roots are the original FreePats recordings distributed with Studio.
// Each additional pitch explicitly identifies its sample and semitone offset.
const tuning = {
  bass: {
    e1: ["e1", 0],
    f1: ["e1", 1],
    g1: ["g1", 0],
    a1: ["g1", 2],
    b1: ["b1", 0],
    c2: ["b1", 1],
    d2: ["b1", 3],
    e2: ["b1", 5],
    g2: ["b1", 8],
    a2: ["b1", 10],
  },
  guitar: {
    a2: ["b2", -2],
    b2: ["b2", 0],
    c3: ["b2", 1],
    d3: ["e3", -2],
    e3: ["e3", 0],
    f3: ["e3", 1],
    g3: ["g3", 0],
    a3: ["g3", 2],
    b3: ["g3", 4],
    c4: ["g3", 5],
    d4: ["g3", 7],
  },
};
const electricTuning = {
  "d#4": ["electric-e4", -1],
  e4: ["electric-e4", 0],
  f4: ["electric-e4", 1],
  "f#4": ["electric-e4", 2],
  g4: ["electric-e4", 3],
  "g#4": ["electric-b4", -3],
  a4: ["electric-b4", -2],
  "a#4": ["electric-b4", -1],
  b4: ["electric-b4", 0],
  c5: ["electric-b4", 1],
  "c#5": ["electric-d5", -1],
  d5: ["electric-d5", 0],
  "d#5": ["electric-d5", 1],
  e5: ["electric-d5", 2],
  f5: ["electric-d5", 3],
  "f#5": ["electric-d5", 4],
  g5: ["electric-d5", 5],
  "a4-bend": ["electric-a4-bend", 0],
  "e5-bend": ["electric-e5-bend", 0],
};
const extendedNylonTuning = {
  "nylon-e2": ["nylon-e2", 0],
  "nylon-f2": ["nylon-e2", 1],
  "nylon-f#2": ["nylon-e2", 2],
  "nylon-g2": ["nylon-e2", 3],
  "nylon-d4": ["nylon-e4", -2],
  "nylon-d#4": ["nylon-e4", -1],
  "nylon-e4": ["nylon-e4", 0],
  "nylon-f4": ["nylon-e4", 1],
  "nylon-f#4": ["nylon-e4", 2],
  "nylon-g4": ["nylon-e4", 3],
  "nylon-g#4": ["nylon-a4", -1],
  "nylon-a4": ["nylon-a4", 0],
  "nylon-a#4": ["nylon-a4", 1],
  "nylon-b4": ["nylon-a4", 2],
  "nylon-c5": ["nylon-d5", -2],
  "nylon-c#5": ["nylon-d5", -1],
  "nylon-d5": ["nylon-d5", 0],
  "nylon-d#5": ["nylon-d5", 1],
  "nylon-e5": ["nylon-d5", 2],
  "nylon-f5": ["nylon-d5", 3],
};
const bansuriTuning = {
  "bansuri-d4": ["bansuri-a4", -7],
  "bansuri-e4": ["bansuri-a4", -5],
  "bansuri-f#4": ["bansuri-a4", -3],
  "bansuri-g4": ["bansuri-a4", -2],
  "bansuri-a4": ["bansuri-a4", 0],
  "bansuri-b4": ["bansuri-a4", 2],
  "bansuri-c#5": ["bansuri-d5", -1],
  "bansuri-d5": ["bansuri-d5", 0],
  "bansuri-e5": ["bansuri-d5", 2],
};
export const bansuriPitches = Object.freeze(Object.keys(bansuriTuning));
export const electricGuitarPitches = Object.freeze(Object.keys(electricTuning));
export const extendedNylonPitches = Object.freeze(
  Object.keys(extendedNylonTuning),
);
export const studioPitches = (family) => Object.keys(tuning[family]);
const tunedPitch = (family, pitch) =>
  tuning[family]?.[pitch] ??
  (family === "guitar"
    ? (electricTuning[pitch] ??
      extendedNylonTuning[pitch] ??
      bansuriTuning[pitch])
    : undefined);
export const samplePitch = (family, pitch) =>
  tunedPitch(family, pitch)?.[0] ?? pitch;
export const pitchRate = (family, pitch) =>
  2 ** ((tunedPitch(family, pitch)?.[1] ?? 0) / 12);
const nylonCredits =
  "Nylon guitar: Roberto / FreePats, 2019-06-18, CC0-1.0. https://freepats.zenvoid.org/Guitar/acoustic-guitar.html . Short B2/E3/G3 recordings; additional pitches are transposed at playback, with note gates and same-pitch retrigger fades.";
const electricCredits =
  "Electric guitar: FreePats FSBS Electric Guitar Clean #2 (Jazz), 2026-08-07, CC0-1.0. https://freepats.zenvoid.org/ElectricGuitar/clean-electric-guitar.html . Three short electric samples, transposed notes, and two prepared bend-and-vibrato articulations.";
const extendedNylonCredits =
  "Spanish classical guitar: Roberto / FreePats, 2019-06-18, CC0-1.0. https://freepats.zenvoid.org/Guitar/acoustic-guitar.html . Seven short nylon notes, with E2/E4/A4/D5 providing extra bass and melody samples. Additional pitches are transposed at playback.";
const bansuriCredits =
  "Bansuri: Ninad_P, bansuri_flute_rag_jog.wav, CC0-1.0. https://freesound.org/people/Ninad_P/sounds/448458/ . Two isolated notes were retuned and extended with crossfades to support sustained melodies.";
export const withBansuriCredits = (credits) => `${credits} ${bansuriCredits}`;
export const harmonyCredits = {
  guitar: nylonCredits,
  electricGuitar: `${nylonCredits} ${electricCredits}`,
  classicalGuitar: extendedNylonCredits,
  expandedGuitar: `${extendedNylonCredits} ${electricCredits}`,
  bass: "Bass Guitar YR: Andrea Biasior / FreePats, 2019-09-30, CC0-1.0. https://freepats.zenvoid.org/ElectricGuitar/clean-electric-bass.html . Short E1/G1/B1 recordings; additional pitches are transposed at playback with monophonic note gates.",
};
const baseGuitarPitches = studioPitches("guitar");
const guitarPitchSets = new Map([
  [GUITAR_CREDITS, GUITAR_PITCHES],
  [harmonyCredits.guitar, baseGuitarPitches],
  [
    harmonyCredits.electricGuitar,
    [...baseGuitarPitches, ...electricGuitarPitches],
  ],
  [
    harmonyCredits.classicalGuitar,
    [...baseGuitarPitches, ...extendedNylonPitches],
  ],
  [
    harmonyCredits.expandedGuitar,
    [...baseGuitarPitches, ...extendedNylonPitches, ...electricGuitarPitches],
  ],
]);
for (const [credits, pitches] of [...guitarPitchSets]) {
  guitarPitchSets.set(withBansuriCredits(credits), [
    ...pitches,
    ...bansuriPitches,
  ]);
}
export const guitarPitchesForCredits = (credits) =>
  guitarPitchSets.get(credits);
export const notePitches = (note) =>
  note ? (note.pitches ?? [note.pitch]) : [];
export function guitarVoices(note) {
  return notePitches(note).map((pitch) => ({
    pitch,
    velocity: note.velocity,
    duration: note.duration,
  }));
}
export function validatePitchedStep(note, family, sourcePitches) {
  if (!note || typeof note !== "object" || Array.isArray(note))
    throw new ProjectError("invalidProject");
  const chord = Object.hasOwn(note, "pitches");
  const keys = [chord ? "pitches" : "pitch", "velocity"];
  if (Object.hasOwn(note, "duration")) {
    keys.push("duration");
    if (
      !Number.isInteger(note.duration) ||
      note.duration < 1 ||
      note.duration > 16
    )
      throw new ProjectError("invalidProject");
  }
  const pitches = notePitches(note);
  if (
    Object.keys(note).length !== keys.length ||
    keys.some((k) => !Object.hasOwn(note, k)) ||
    !Array.isArray(pitches) ||
    !pitches.length ||
    pitches.length > 6 ||
    (chord && family !== "guitar") ||
    new Set(pitches).size !== pitches.length ||
    pitches.some((id) => !sourcePitches.includes(id)) ||
    !Number.isFinite(note.velocity) ||
    note.velocity <= 0 ||
    note.velocity > 1
  )
    throw new ProjectError("invalidProject");
}
