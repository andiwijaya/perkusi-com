import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parseProject, serializeProject } from "../src/project/schema.js";
import { STUDIO_ROLES } from "../src/project/studio-model.js";
import {
  compositionRegistry,
  sulingKit,
} from "../src/project/studio-registry.js";
import { songChain } from "../src/project/studio-song.js";
import { goyangSenjaDemo } from "../src/studio/demos/goyang-senja.js";

test("Goyang Senja keeps its tuned notes, two-bar duet and flute-led refrain in a project export", async () => {
  const score = parseProject(
    serializeProject(goyangSenjaDemo(), compositionRegistry),
    compositionRegistry,
  );
  assert.equal(score.pack.id, sulingKit.id);
  assert.equal(score.timing.bpm, 102);
  assert.equal(songChain(score).length, 36);
  const duetIndex = score.song.sections.findIndex(
    ({ name }) => name === "Duet Kendang dan Bass",
  );
  const duet = score.song.sections[duetIndex];
  assert.equal(duet.patterns.length * duet.repeat, 2);
  for (const id of duet.patterns) {
    const bar = score.patterns.find((pattern) => pattern.id === id);
    assert(
      Object.values(bar.steps).every((row) => row.every((hit) => hit === 0)),
    );
    assert(bar.guitarNotes.every((note) => note === null));
    assert(bar.bassNotes.some(Boolean));
    assert(bar.kendhang.tak.some(Boolean) && bar.kendhang.thung.some(Boolean));
  }
  const hook = score.patterns.find(
    ({ id }) => id === score.song.sections[duetIndex + 1].patterns[0],
  );
  assert(hook.steps.snare[0] > 0, "the D5 flute note starts the refrain");

  assert.deepEqual(
    sulingKit.assets.map(({ id }) => id),
    STUDIO_ROLES,
  );
  for (const asset of sulingKit.assets) {
    assert(score.patterns.some(({ steps }) => steps[asset.id].some(Boolean)));
    const wav = await readFile(
      new URL(`../internal/goyang-senja/${asset.assetPath}`, import.meta.url),
    );
    assert.equal(createHash("sha256").update(wav).digest("hex"), asset.sha256);
    assert.equal(wav.readUInt32LE(24), 48000);
    assert.equal(wav.readUInt32LE(40), asset.frames * 2);
  }
});
