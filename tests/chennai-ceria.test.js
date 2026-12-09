import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import flute from "../internal/chennai-bansuri/manifest.json" with { type: "json" };
import { MASTER_MAX } from "../src/audio/voice.js";
import { parseProject, serializeProject } from "../src/project/schema.js";
import { bansuriPitches, samplePitch } from "../src/project/studio-harmony.js";
import { STUDIO_ROLES } from "../src/project/studio-model.js";
import {
  compositionRegistry,
  dholakSitarKit,
  drumGamelanKit,
} from "../src/project/studio-registry.js";
import { songChain, songPosition } from "../src/project/studio-song.js";
import { chennaiCeriaDemo } from "../src/studio/demos/chennai-ceria.js";

test("Chennai Ceria keeps the sitar and Bilah duet with light accompaniment after export", () => {
  const project = parseProject(
    serializeProject(chennaiCeriaDemo(), compositionRegistry),
    compositionRegistry,
  );
  assert.equal(project.pack.id, dholakSitarKit.id);
  assert.equal(project.timing.bpm, 132);
  assert.equal(project.timing.swing, 0.085);
  assert.equal(songChain(project).length, 48);
  assert.equal(project.song.loop, false);
  assert.equal(project.guitar, undefined);
  const patterns = new Map(project.patterns.map((bar) => [bar.id, bar]));
  const refrain = patterns.get("hook-d");
  assert.equal(refrain.notes[7].pitch, "a4");
  assert.equal(refrain.notes[13].pitch, "d4");
  assert.deepEqual(
    refrain.steps.shaker.flatMap((velocity, step) => (velocity ? [step] : [])),
    [0, 2],
  );
  assert(refrain.steps.rim[10] > 0);
  assert(refrain.steps.clap[12] > 0);
  assert.deepEqual(
    project.song.sections
      .find(({ name }) => name === "Reff Bollywood")
      .patterns.map((id) => patterns.get(id).bassNotes[0].pitch),
    ["d2", "g1", "e2", "a1"],
  );
  assert.deepEqual(
    refrain.bassNotes
      .filter(Boolean)
      .map(({ pitch, duration }) => [pitch, duration]),
    [
      ["d2", 8],
      ["a1", 3],
      ["a2", 2],
    ],
  );

  for (const { patterns: ids } of project.song.sections.slice(1, 3)) {
    for (const id of ids) {
      const { steps } = patterns.get(id);
      assert.deepEqual(
        steps.snare.flatMap((hit, step) => (hit > 0.9 ? [step] : [])),
        [8],
      );
      for (const role of STUDIO_ROLES.slice(0, 3)) {
        assert(steps[role].every((hit, step) => step % 2 === 0 || hit === 0));
      }
    }
  }

  const solo = project.song.sections.find(
    ({ name }) => name === "Sitar & Bilah",
  );
  assert.equal(solo.patterns.length * solo.repeat, 16);
  assert.equal(new Set(solo.patterns).size, 6);
  assert.equal(songPosition(project.song, 20).name, solo.name);
  assert.equal(songPosition(project.song, 36).name, "Reff Kembali");
  for (const id of new Set(solo.patterns)) {
    const bar = patterns.get(id);
    const sitarRoles = STUDIO_ROLES.slice(4);
    const bilahSteps = bar.notes.flatMap((note, step) => (note ? [step] : []));
    assert.equal(bilahSteps.length, 3);
    assert(
      bilahSteps.every((step) =>
        sitarRoles.every((role) => bar.steps[role][step] === 0),
      ),
    );
    const percussion = STUDIO_ROLES.slice(0, 3)
      .flatMap((role) => bar.steps[role])
      .filter(Boolean);
    assert(percussion.length >= 1 && percussion.length <= 2);
    assert(percussion.every((hit) => hit <= 0.24));
    assert(bar.steps["open-hat"].every((hit) => hit === 0));
    const sitar = sitarRoles.flatMap((role) => bar.steps[role]).filter(Boolean);
    assert(sitar.length >= 7);
    assert.equal(bar.bassNotes.filter(Boolean).length, 1);
    assert(
      bar.bassNotes[0].duration >= 12 && bar.bassNotes[0].velocity <= 0.33,
    );
  }
});

test("Both bansuri roots are sustained, licensed, and resolve the editable flute range", async () => {
  const roots = new Set(flute.assets.map(({ id }) => id));
  assert(
    bansuriPitches.every((pitch) => roots.has(samplePitch("guitar", pitch))),
  );
  for (const asset of flute.assets) {
    const wav = await readFile(
      new URL(
        `../internal/chennai-bansuri/${asset.assetPath}`,
        import.meta.url,
      ),
    );
    assert.equal(asset.licenseId, "CC0-1.0");
    assert.equal(createHash("sha256").update(wav).digest("hex"), asset.sha256);
    assert.equal(wav.readUInt16LE(22), 1);
    assert.equal(wav.readUInt32LE(24), 48000);
    assert.equal(wav.readUInt32LE(40), asset.frames * 2);
    assert(asset.durationSeconds > 1.3);
  }
});

test("The Chennai kit ships the licensed samples and can follow the room drums", async () => {
  assert.deepEqual(
    dholakSitarKit.assets.map(({ id }) => id),
    STUDIO_ROLES,
  );
  const peaks = new Map();
  for (const [kit, folder] of [
    [dholakSitarKit, "chennai-ceria"],
    [drumGamelanKit, "dentum-fajar"],
  ]) {
    for (const asset of kit.assets) {
      const wav = await readFile(
        new URL(
          `../internal/${asset.directory ?? folder}/${asset.assetPath}`,
          import.meta.url,
        ),
      );
      assert.equal(asset.licenseId, "CC0-1.0");
      assert.equal(
        createHash("sha256").update(wav).digest("hex"),
        asset.sha256,
      );
      assert.equal(wav.readUInt16LE(22), 1);
      assert.equal(wav.readUInt32LE(24), 48000);
      assert.equal(wav.readUInt16LE(34), 16);
      assert.equal(wav.readUInt32LE(40), asset.frames * 2);
      let peak = 0;
      for (let offset = 44; offset < wav.length; offset += 2) {
        peak = Math.max(peak, Math.abs(wav.readInt16LE(offset)) / 32768);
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
