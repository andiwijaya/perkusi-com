import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parseProject, serializeProject } from "../src/project/schema.js";
import { STUDIO_ROLES } from "../src/project/studio-model.js";
import {
  compositionRegistry,
  jazzKit,
} from "../src/project/studio-registry.js";
import { songChain } from "../src/project/studio-song.js";
import { jazzMasterDemo } from "../src/studio/demos/jazz-master.js";

test("Jazz Master round-trips with its acoustic kit and complete song", async () => {
  const demo = jazzMasterDemo();
  const score = parseProject(
    serializeProject(demo, compositionRegistry),
    compositionRegistry,
  );
  assert.deepEqual(score, demo);
  assert.equal(score.pack.id, jazzKit.id);
  assert.equal(songChain(score).length, 48);
  assert.deepEqual(
    jazzKit.assets.map((asset) => asset.id),
    STUDIO_ROLES,
  );
  for (const asset of jazzKit.assets) {
    assert(score.patterns.some(({ steps }) => steps[asset.id].some(Boolean)));
    const wav = await readFile(
      new URL(`../internal/jazz-master/${asset.assetPath}`, import.meta.url),
    );
    assert.equal(createHash("sha256").update(wav).digest("hex"), asset.sha256);
    assert.equal(wav.readUInt16LE(22), 1);
    assert.equal(wav.readUInt32LE(24), 48000);
    assert.equal(wav.readUInt32LE(40), asset.frames * 2);
  }
});
