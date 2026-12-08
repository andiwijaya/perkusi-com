import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parseProject, serializeProject } from "../src/project/schema.js";
import { STUDIO_ROLES } from "../src/project/studio-model.js";
import {
  compositionRegistry,
  drumGamelanKit,
} from "../src/project/studio-registry.js";
import { songChain } from "../src/project/studio-song.js";
import { dentumFajarDemo } from "../src/studio/demos/dentum-fajar.js";

test("Dentum Fajar exports a full arrangement with drum fills and a kendang break", () => {
  const project = parseProject(
    serializeProject(dentumFajarDemo(), compositionRegistry),
    compositionRegistry,
  );
  const bar = (id) => project.patterns.find((pattern) => pattern.id === id);
  assert.equal(project.pack.id, drumGamelanKit.id);
  assert.equal(project.timing.bpm, 118);
  assert.equal(songChain(project).length, 40);
  assert.equal(project.song.loop, false);
  assert(bar("lift").steps.clap.some(Boolean));
  assert(bar("lift").steps.tom.some(Boolean));
  assert(bar("chorus-f").steps.snare.some(Boolean));
  assert(bar("chorus-f").bassNotes.some(Boolean));
  assert(bar("chorus-f").notes.some(Boolean));
  assert(bar("chorus-f").steps.rim.some(Boolean));
  assert(bar("kendang-break").kendhang.tak.some(Boolean));
  assert(bar("kendang-break").steps.snare.every((hit) => hit === 0));
  assert(bar("tom-break").steps.tom.some(Boolean));
  assert(bar("outro-hit").steps.shaker[0] > 0);
});

test("The hybrid kit preserves Studio role order and ships every licensed one-shot", async () => {
  assert.deepEqual(
    drumGamelanKit.assets.map(({ id }) => id),
    STUDIO_ROLES,
  );
  for (const asset of drumGamelanKit.assets) {
    const wav = await readFile(
      new URL(
        `../internal/${asset.directory ?? "dentum-fajar"}/${asset.assetPath}`,
        import.meta.url,
      ),
    );
    assert.equal(asset.licenseId, "CC0-1.0");
    assert.equal(createHash("sha256").update(wav).digest("hex"), asset.sha256);
    assert.equal(wav.readUInt32LE(24), 48000);
    assert.equal(wav.readUInt32LE(40), asset.frames * 2);
  }
});
