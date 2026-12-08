import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import electricManifest from "../internal/velvet-guitar/manifest.json" with { type: "json" };
import nylonManifest from "../internal/guitar-short/manifest.json" with { type: "json" };
import { parseProject, serializeProject } from "../src/project/schema.js";
import {
  electricGuitarPitches,
  harmonyCredits,
  notePitches,
  pitchRate,
  samplePitch,
} from "../src/project/studio-harmony.js";
import { compositionRegistry } from "../src/project/studio-registry.js";
import { songChain } from "../src/project/studio-song.js";
import { velvetVoltageDemo } from "../src/studio/demos/velvet-voltage.js";

test("Velvet Voltage keeps its electric lead, bend articulations and nylon voicings after export", () => {
  const project = parseProject(
    serializeProject(velvetVoltageDemo(), compositionRegistry),
    compositionRegistry,
  );
  const pattern = (id) => project.patterns.find((bar) => bar.id === id);
  assert.equal(project.guitar.credits, harmonyCredits.electricGuitar);
  assert.equal(project.timing.bpm, 112);
  assert.equal(songChain(project).length, 36);
  assert.equal(project.song.loop, false);
  assert.equal(pattern("opening").guitarNotes[7].pitch, "a4-bend");
  assert.equal(pattern("peak-a").guitarNotes[0].pitch, "e5-bend");
  assert(pattern("theme-a").guitarNotes[0].pitches.includes("b3"));
  assert(pattern("theme-a").bassNotes.some(Boolean));
  assert(pattern("air").steps.kick.every((hit) => hit === 0));

  const roots = new Set(
    [...electricManifest.assets, ...nylonManifest.assets].map(({ id }) => id),
  );
  const pitches = project.patterns.flatMap((bar) =>
    bar.guitarNotes.flatMap(notePitches),
  );
  assert(pitches.every((pitch) => roots.has(samplePitch("guitar", pitch))));
  assert(
    pitches.filter((pitch) => electricGuitarPitches.includes(pitch)).length >
      85,
  );
  assert.equal(pitchRate("guitar", "c3"), 2 ** (1 / 12));
  assert.equal(pitchRate("guitar", "e5-bend"), 1);

  project.guitar.credits = harmonyCredits.guitar;
  assert.throws(() => serializeProject(project, compositionRegistry), {
    code: "invalidProject",
  });
});

test("All electric notes resolve to one of five bounded CC0 one-shots", async () => {
  assert.equal(nylonManifest.assets.length + electricManifest.assets.length, 8);
  for (const pitch of electricGuitarPitches) {
    assert(
      electricManifest.assets.some(
        ({ id }) => id === samplePitch("guitar", pitch),
      ),
    );
  }
  for (const asset of electricManifest.assets) {
    const pcm = await readFile(
      new URL(`../internal/velvet-guitar/${asset.assetPath}`, import.meta.url),
    );
    assert.equal(asset.licenseId, "CC0-1.0");
    assert.equal(createHash("sha256").update(pcm).digest("hex"), asset.sha256);
    assert.equal(pcm.readUInt32LE(24), 48000);
    assert.equal(pcm.readUInt32LE(40), asset.frames * 2);
    assert(asset.frames <= 86400);
  }
});
