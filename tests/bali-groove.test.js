import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parseProject, serializeProject } from "../src/project/schema.js";
import { STUDIO_ROLES } from "../src/project/studio-model.js";
import {
  baliKit,
  compositionRegistry,
} from "../src/project/studio-registry.js";
import { songChain } from "../src/project/studio-song.js";
import { baliGrooveDemo } from "../src/studio/demos/bali-groove.js";

test("Bali Groove survives Studio project export with a sample for every grid row", async () => {
  const card = baliGrooveDemo();
  const restored = parseProject(
    serializeProject(card, compositionRegistry),
    compositionRegistry,
  );
  assert.equal(restored.pack.id, baliKit.id);
  assert.equal(songChain(restored).length, 35);
  assert.deepEqual(
    baliKit.assets.map((asset) => asset.id),
    STUDIO_ROLES,
  );
  for (const asset of baliKit.assets) {
    assert(
      restored.patterns.some(({ steps }) => steps[asset.id].some(Boolean)),
    );
    const wav = await readFile(
      new URL(`../internal/bali-groove/${asset.assetPath}`, import.meta.url),
    );
    assert.equal(createHash("sha256").update(wav).digest("hex"), asset.sha256);
    assert.equal(wav.readUInt32LE(24), asset.sampleRate);
    assert.equal(wav.readUInt32LE(40), asset.frames * 2);
  }
});
