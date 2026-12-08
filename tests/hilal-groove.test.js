import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { MASTER_MAX } from "../src/audio/voice.js";
import { parseProject, serializeProject } from "../src/project/schema.js";
import { STUDIO_ROLES } from "../src/project/studio-model.js";
import {
  compositionRegistry,
  drumGamelanKit,
  oudDarbukaKit,
} from "../src/project/studio-registry.js";
import { songChain } from "../src/project/studio-song.js";
import { hilalGrooveDemo } from "../src/studio/demos/hilal-groove.js";

test("Hilal Groove retains the Maqsum pulse and oud–darbuka exchange in exported projects", () => {
  const project = parseProject(
    serializeProject(hilalGrooveDemo(), compositionRegistry),
    compositionRegistry,
  );
  const bar = (id) => project.patterns.find((pattern) => pattern.id === id);
  const hits = (row) => row.flatMap((value, step) => (value ? [step] : []));
  assert.equal(project.pack.id, oudDarbukaKit.id);
  assert.equal(project.timing.bpm, 108);
  assert.equal(songChain(project).length, 36);
  assert.equal(project.song.loop, false);
  assert.deepEqual(hits(bar("verse-d").steps.kick), [0, 8]);
  assert.deepEqual(hits(bar("verse-d").steps.snare), [2, 6, 12]);
  assert(bar("verse-d").bassNotes.some(Boolean));
  assert.deepEqual(hits(bar("oud-call").steps.kick), []);
  assert(bar("oud-call").steps.clap.some(Boolean));
  assert(bar("oud-call").steps.tom.some(Boolean));
  assert(bar("darbuka-solo").steps.snare.filter(Boolean).length > 3);
  assert(bar("darbuka-solo").steps.rim.every((hit) => hit === 0));
  assert(bar("oud-duet").steps.rim[8] > 0);
});

test("The Oud & Darbuka kit ships all eight CC0 voices with the intended Hijaz voicing", async () => {
  assert.deepEqual(
    oudDarbukaKit.assets.map(({ id }) => id),
    STUDIO_ROLES,
  );
  assert.deepEqual(
    oudDarbukaKit.assets
      .filter(({ cents }) => cents !== undefined)
      .map(({ cents }) => cents),
    [0, 12, -12, 0, 0],
  );
  for (const asset of oudDarbukaKit.assets) {
    const wav = await readFile(
      new URL(
        `../internal/${asset.directory ?? "hilal-groove"}/${asset.assetPath}`,
        import.meta.url,
      ),
    );
    assert.equal(asset.licenseId, "CC0-1.0");
    assert.equal(createHash("sha256").update(wav).digest("hex"), asset.sha256);
    assert.equal(wav.readUInt32LE(24), 48000);
    assert.equal(wav.readUInt32LE(40), asset.frames * 2);
  }
});

test("The new kit can be preloaded while the Dentum Fajar kit is still cached", async () => {
  const peaks = new Map();
  for (const [kit, directory] of [
    [oudDarbukaKit, "hilal-groove"],
    [drumGamelanKit, "dentum-fajar"],
  ]) {
    for (const asset of kit.assets) {
      const pcm = await readFile(
        new URL(
          `../internal/${asset.directory ?? directory}/${asset.assetPath}`,
          import.meta.url,
        ),
      );
      let peak = 0;
      for (let offset = 44; offset < pcm.length; offset += 2) {
        peak = Math.max(peak, Math.abs(pcm.readInt16LE(offset)) / 32768);
      }
      peaks.set(
        asset.id,
        Math.max(peaks.get(asset.id) ?? 0, peak * asset.gainTrim),
      );
    }
  }
  assert(
    [...peaks.values()].reduce((sum, peak) => sum + peak, 0) * MASTER_MAX <=
      0.95,
  );
});
