import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import flute from "../internal/chennai-bansuri/manifest.json" with { type: "json" };
import { MASTER_MAX } from "../src/audio/voice.js";
import { parseProject, serializeProject } from "../src/project/schema.js";
import {
  bansuriPitches,
  harmonyCredits,
  samplePitch,
} from "../src/project/studio-harmony.js";
import { STUDIO_ROLES } from "../src/project/studio-model.js";
import {
  compositionRegistry,
  dholakSitarKit,
  drumGamelanKit,
} from "../src/project/studio-registry.js";
import { songChain, songPosition } from "../src/project/studio-song.js";
import { chennaiCeriaDemo } from "../src/studio/demos/chennai-ceria.js";

test("Chennai Ceria keeps its brisk bansuri and sitar exchange with light accompaniment after export", () => {
  const project = parseProject(
    serializeProject(chennaiCeriaDemo(), compositionRegistry),
    compositionRegistry,
  );
  assert.equal(project.pack.id, dholakSitarKit.id);
  assert.equal(project.timing.bpm, 132);
  assert.equal(project.timing.swing, 0.085);
  assert.equal(songChain(project).length, 48);
  assert.equal(project.song.loop, false);
  assert(project.bass.volume > project.guitar.volume);
  const patterns = new Map(project.patterns.map((bar) => [bar.id, bar]));
  const refrain = patterns.get("hook-d");
  assert.deepEqual(
    refrain.guitarNotes.filter(Boolean).map(({ pitch }) => pitch),
    [
      "bansuri-f#4",
      "bansuri-a4",
      "bansuri-b4",
      "bansuri-a4",
      "nylon-f#4",
      "bansuri-e4",
      "bansuri-f#4",
      "bansuri-a4",
    ],
  );
  assert.equal(refrain.guitarNotes[2].duration, 2);
  assert.match(project.guitar.credits, /Ninad_P.*CC0/);
  assert(refrain.steps.rim[14] > 0);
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
    ({ name }) => name === "Sahutan Suling & Sitar",
  );
  assert.equal(solo.patterns.length * solo.repeat, 16);
  assert.equal(new Set(solo.patterns).size, 6);
  assert.equal(songPosition(project.song, 20).name, solo.name);
  assert.equal(songPosition(project.song, 36).name, "Reff Kembali");
  const firstReply = patterns.get(solo.patterns[0]);
  assert.equal(firstReply.guitarNotes[4].duration, 3);
  assert(firstReply.steps.shaker[7] > 0);
  assert(firstReply.steps.rim[8] > 0);
  for (const id of new Set(solo.patterns)) {
    const bar = patterns.get(id);
    const percussion = STUDIO_ROLES.slice(0, 3)
      .flatMap((role) => bar.steps[role])
      .filter(Boolean);
    assert(percussion.length >= 1 && percussion.length <= 2);
    assert(percussion.every((hit) => hit <= 0.24));
    assert(bar.steps["open-hat"].every((hit) => hit === 0));
    const sitar = STUDIO_ROLES.slice(4)
      .flatMap((role) => bar.steps[role])
      .filter(Boolean);
    assert(sitar.length >= 3);
    const melody = bar.guitarNotes.filter(Boolean);
    assert(melody.length >= 4);
    assert(melody.every(({ pitch }) => pitch.startsWith("bansuri-")));
    assert(melody.every(({ duration }) => duration <= 4));
    assert.equal(bar.bassNotes.filter(Boolean).length, 1);
    assert(
      bar.bassNotes[0].duration >= 12 && bar.bassNotes[0].velocity <= 0.33,
    );
  }
  project.guitar.credits = harmonyCredits.classicalGuitar;
  assert.throws(() => serializeProject(project, compositionRegistry), {
    code: "invalidProject",
  });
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
