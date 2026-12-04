import test from "node:test";
import assert from "node:assert/strict";
import { newComposition } from "../src/project/composition-model.js";
import { compositionRegistry } from "../src/project/studio-registry.js";
import {
  validateProject,
  parseProject,
  serializeProject,
} from "../src/project/schema.js";
import { songChain, songPosition } from "../src/project/studio-song.js";
import {
  harmonyCredits,
  samplePitch,
  pitchRate,
  guitarVoices,
} from "../src/project/studio-harmony.js";
import { withGuitar } from "../src/project/guitar.js";
import { admitStudioNote } from "../src/audio/sequencing.js";
import { wavHeader } from "../src/audio/wav.js";
import { AudioEngine } from "../src/audio/engine.js";
import { Transport } from "../src/audio/transport.js";
import { newStudioProject } from "../src/project/studio-model.js";

test("a mix edit during start or resume lead keeps the scheduled musical origin", () => {
  const project = newStudioProject();
  for (const beat of [0, 12]) {
    const transport = new Transport({ bpm: project.timing.bpm });
    transport.position = beat;
    transport.start(5.05);
    const owner = {
      transport,
      sequence: project,
      sequenceCatalog: compositionRegistry,
      pack: { stems: [{ id: "kick" }] },
      variants: new Map([["kick", new Map([[1, {}]])]]),
      selectedVariant: new Map([["kick", 1]]),
      context: { currentTime: 5.01 },
      voices: new Set(),
      passedStep: -1,
      rememberSequencePosition() {},
      setVolume() {},
      pump() {},
    };
    AudioEngine.prototype.configureSequence.call(owner, project, 1, true);
    assert.equal(transport.timeAt(beat), 5.05);
  }
});

test("five-minute arrangements cover the complete supported tempo range and retain legacy chains", () => {
  for (const [bpm, bars] of [
    [60, 75],
    [96, 120],
    [180, 225],
  ]) {
    const p = newComposition("Five minutes");
    p.timing.bpm = bpm;
    p.song = {
      version: 1,
      loop: false,
      sections: [
        { name: "Start", patterns: ["p1"], repeat: bars - 1 },
        { name: "End", patterns: ["p1"], repeat: 1 },
      ],
    };
    const loaded = parseProject(
      serializeProject(p, compositionRegistry),
      compositionRegistry,
    );
    assert.deepEqual(loaded, p);
    const chain = songChain(loaded);
    assert.equal((chain.length * 240) / bpm, 300);
    assert.equal(songPosition(p.song, bars - 1).name, "End");
    loaded.song.enabled = false;
    assert.deepEqual(songChain(loaded), ["p1"]);
    assert.equal(loaded.song.sections.length, 2);
    p.song.sections[0].patterns = ["missing"];
    assert.throws(() => validateProject(p, compositionRegistry));
  }
  const header = wavHeader(14400000, 48000, 2, true);
  assert.equal(header.data.byteLength, 44);
  assert.equal(header.view.getUint32(40, true), 57600000);
});

test("chords and note gates round-trip with transposed recordings and reject ambiguous note data", () => {
  const p = withGuitar(newComposition());
  p.guitar.credits = harmonyCredits.guitar;
  const chord = { pitches: ["c3", "e3", "g3"], velocity: 0.7, duration: 4 };
  p.patterns[0].guitarNotes[15] = chord;
  const loaded = parseProject(
    serializeProject(p, compositionRegistry),
    compositionRegistry,
  );
  assert.deepEqual(
    guitarVoices(loaded.patterns[0].guitarNotes[15]).map((n) => n.pitch),
    chord.pitches,
  );
  assert.equal(samplePitch("guitar", "c3"), "b2");
  assert.equal(pitchRate("guitar", "c3"), 2 ** (1 / 12));
  for (const invalid of [
    { pitches: [] },
    { pitches: ["c3", "c3"] },
    { duration: 0 },
    { pitch: "e3" },
    { pitches: ["c9"] },
  ]) {
    p.patterns[0].guitarNotes[15] = { ...chord, ...invalid };
    assert.throws(() => validateProject(p, compositionRegistry));
  }
});

test("score admission reserves space for loop changes and counts the affected family", () => {
  const engine = {
    stats: {},
    voices: { size: 57 },
    composition: { loopReserve: 6 },
  };
  assert(admitStudioNote(engine, "bass"));
  engine.voices.size = 58;
  assert.equal(admitStudioNote(engine, "guitar"), false);
  assert.deepEqual(engine.stats.studioNotes, {
    requested: 2,
    scheduled: 1,
    dropped: { guitar: 1 },
  });
});
