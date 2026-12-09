import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import classical from "../internal/magic-string/manifest.json" with { type: "json" };
import nylon from "../internal/guitar-short/manifest.json" with { type: "json" };
import electric from "../internal/velvet-guitar/manifest.json" with { type: "json" };
import bansuri from "../internal/chennai-bansuri/manifest.json" with { type: "json" };
import { SampleBank, validatePack } from "../src/audio/sample-bank.js";
import { STUDIO_GUITAR_MAX_STEMS } from "../src/project/guitar.js";
import { parseProject, serializeProject } from "../src/project/schema.js";
import {
  electricGuitarPitches,
  harmonyCredits,
  notePitches,
  samplePitch,
} from "../src/project/studio-harmony.js";
import { compositionRegistry } from "../src/project/studio-registry.js";
import { songChain } from "../src/project/studio-song.js";
import { magicStringDemo } from "../src/studio/demos/magic-string.js";

test("Magic String exports a complete unaccompanied nylon guitar score", () => {
  const project = parseProject(
    serializeProject(magicStringDemo(), compositionRegistry),
    compositionRegistry,
  );
  assert.equal(project.title, "Magic String");
  assert.equal(project.timing.bpm, 92);
  assert.equal(songChain(project).length, 32);
  assert.equal(project.song.loop, false);
  assert.equal(project.guitar.credits, harmonyCredits.classicalGuitar);
  assert.equal(Object.hasOwn(project, "bass"), false);
  assert(project.clips.every(({ enabled }) => !enabled));
  const guitarPitches = project.patterns.flatMap((bar) => {
    assert(
      Object.values(bar.steps).every((hits) => hits.every((hit) => hit === 0)),
    );
    assert(bar.notes.every((note) => note === null));
    return bar.guitarNotes.flatMap(notePitches);
  });
  assert(guitarPitches.includes("nylon-e2"));
  assert(guitarPitches.includes("nylon-f5"));
  assert(
    guitarPitches.every((pitch) => !electricGuitarPitches.includes(pitch)),
  );
  const roots = new Set(
    [...classical.assets, ...nylon.assets].map(({ id }) => id),
  );
  assert(
    guitarPitches.every((pitch) => roots.has(samplePitch("guitar", pitch))),
  );

  project.guitar.credits = harmonyCredits.guitar;
  assert.throws(() => serializeProject(project, compositionRegistry), {
    code: "invalidProject",
  });
  project.guitar.credits = harmonyCredits.expandedGuitar;
  project.patterns[0].guitarNotes[1] = { pitch: "a4-bend", velocity: 0.7 };
  assert.doesNotThrow(() => serializeProject(project, compositionRegistry));
});

test("Studio can load all pitched instrument roots without relaxing other sample packs", async () => {
  const stems = [
    ...nylon.assets,
    ...electric.assets,
    ...classical.assets,
    ...bansuri.assets,
  ].map((asset) => ({ ...asset, url: "/samples/" + asset.id }));
  const pack = {
    schemaVersion: 1,
    id: "studio-guitars",
    kind: "one-shot",
    version: "1.0.0",
    bpm: 120,
    beatsPerBar: 4,
    bars: 1,
    key: null,
    stems,
  };
  assert.equal(stems.length, STUDIO_GUITAR_MAX_STEMS);
  assert.throws(() => validatePack(pack), /stem count/);
  const bank = new SampleBank(pack, { maxStems: STUDIO_GUITAR_MAX_STEMS });
  assert.equal(bank.entries.size, stems.length);
  for (const asset of classical.assets) {
    const pcm = await readFile(
      new URL(`../internal/magic-string/${asset.assetPath}`, import.meta.url),
    );
    assert.equal(asset.licenseId, "CC0-1.0");
    assert.equal(createHash("sha256").update(pcm).digest("hex"), asset.sha256);
    assert.equal(pcm.readUInt32LE(24), 48000);
    assert.equal(pcm.readUInt32LE(40), asset.frames * 2);
    assert(asset.frames <= 86400);
  }
});
