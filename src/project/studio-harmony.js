import { ProjectError } from "./schema.js";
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
export const electricGuitarPitches = Object.freeze(Object.keys(electricTuning));
export const studioPitches = (family) => Object.keys(tuning[family]);
const tunedPitch = (family, pitch) =>
  tuning[family]?.[pitch] ??
  (family === "guitar" ? electricTuning[pitch] : undefined);
export const samplePitch = (family, pitch) =>
  tunedPitch(family, pitch)?.[0] ?? pitch;
export const pitchRate = (family, pitch) =>
  2 ** ((tunedPitch(family, pitch)?.[1] ?? 0) / 12);
const nylonCredits =
  "Nylon guitar: Roberto / FreePats, 2019-06-18, CC0-1.0. https://freepats.zenvoid.org/Guitar/acoustic-guitar.html . Short B2/E3/G3 recordings; additional pitches are transposed at playback, with note gates and same-pitch retrigger fades.";
export const harmonyCredits = {
  guitar: nylonCredits,
  electricGuitar: `${nylonCredits} Electric guitar: FreePats FSBS Electric Guitar Clean #2 (Jazz), 2026-08-07, CC0-1.0. https://freepats.zenvoid.org/ElectricGuitar/clean-electric-guitar.html . Three short electric samples, transposed notes, and two prepared bend-and-vibrato articulations.`,
  bass: "Bass Guitar YR: Andrea Biasior / FreePats, 2019-09-30, CC0-1.0. https://freepats.zenvoid.org/ElectricGuitar/clean-electric-bass.html . Short E1/G1/B1 recordings; additional pitches are transposed at playback with monophonic note gates.",
};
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
