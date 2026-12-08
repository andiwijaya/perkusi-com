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
  rebanaOudKit,
} from "../src/project/studio-registry.js";
import { songChain } from "../src/project/studio-song.js";
import { ngarakRameDemo } from "../src/studio/demos/ngarak-rame.js";

test("Ngarak Rame keeps the fast procession, oud refrain and rebana exchange after export", () => {
  const project = parseProject(
    serializeProject(ngarakRameDemo(), compositionRegistry),
    compositionRegistry,
  );
  const bar = (id) => project.patterns.find((pattern) => pattern.id === id);
  assert.equal(project.pack.id, rebanaOudKit.id);
  assert.equal(project.timing.bpm, 150);
  assert.equal(songChain(project).length, 44);
  assert.equal(project.song.loop, false);
  assert.deepEqual(
    bar("walk-d").steps.snare.flatMap((hit, step) => (hit ? [step] : [])),
    [3, 6, 11, 14],
  );
  assert(bar("hook-d").steps.rim.some(Boolean));
  assert(bar("hook-d").guitarNotes.some(Boolean));
  assert(bar("hook-d").bassNotes.some(Boolean));
  for (const id of ["solo-low", "solo-edge"]) {
    assert(bar(id).steps.kick.some(Boolean));
    assert(bar(id).steps.clap.every((hit) => hit === 0));
    assert(bar(id).steps.shaker.every((hit) => hit === 0));
    assert(bar(id).guitarNotes.every((note) => note === null));
    assert(bar(id).bassNotes.every((note) => note === null));
  }
});

test("The rebana kit ships its licensed voices and fits alongside the cached room drums", async () => {
  assert.deepEqual(
    rebanaOudKit.assets.map(({ id }) => id),
    STUDIO_ROLES,
  );
  const peaks = new Map();
  for (const [kit, folder] of [
    [rebanaOudKit, "ngarak-rame"],
    [drumGamelanKit, "dentum-fajar"],
  ]) {
    for (const asset of kit.assets) {
      const pcm = await readFile(
        new URL(
          `../internal/${asset.directory ?? folder}/${asset.assetPath}`,
          import.meta.url,
        ),
      );
      assert.equal(asset.licenseId, "CC0-1.0");
      assert.equal(
        createHash("sha256").update(pcm).digest("hex"),
        asset.sha256,
      );
      assert.equal(pcm.readUInt32LE(24), 48000);
      assert.equal(pcm.readUInt32LE(40), asset.frames * 2);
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
