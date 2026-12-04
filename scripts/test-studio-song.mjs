import assert from "node:assert/strict";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { preview } from "vite";

const require = createRequire(import.meta.url);
let pw;
try {
  pw = require("playwright");
} catch {
  pw = require(join(process.env.NODE_REPL_NODE_MODULE_DIRS, "playwright"));
}
const base = process.env.PERKUSI_SONG_BASE_URL;
const server = base
  ? null
  : await preview({ preview: { host: "127.0.0.1", port: 0 } });
const url = base || "http://127.0.0.1:" + server.httpServer.address().port;
const output = process.env.PERKUSI_SONG_QA_DIR || "qa-artifacts/studio-song";
const full = process.argv.includes("--full");
const harmony = process.argv.includes("--harmony");
await mkdir(output, { recursive: true });
const evidence = { url, full, harmony, checks: [] };
const browser = await pw.chromium.launch({
  channel: process.env.PERKUSI_BROWSER_CHANNEL || "chrome",
  headless: true,
});
const page = await browser.newPage({ acceptDownloads: true });
page.on("dialog", (dialog) => dialog.accept());
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
async function download(id) {
  const next = page.waitForEvent("download");
  await page.locator(id).click();
  return readFile(await (await next).path());
}
async function waitReady() {
  await page.waitForFunction(
    () =>
      document.querySelector(".studio-page")?.dataset.audioReady === "true" &&
      document.querySelector(".studio-page")?.dataset.ready === "true",
    null,
    { timeout: 60000 },
  );
}
try {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setBlockedURLs", {
    urls: [
      "*googletagmanager.com*",
      "*google-analytics.com*",
      "*cloudflareinsights.com*",
    ],
  });
  await page.goto(url + "/studio/?demo=cublak-cublak-suweng", {
    waitUntil: "domcontentloaded",
  });
  await waitReady();
  assert.equal(
    await page.locator("#st-title").inputValue(),
    "Cublak-Cublak Suweng",
  );
  await page.locator("#st-title").fill("Studio song QA");
  await page.locator("#st-bpm").fill("96");
  await page.locator("#st-bpm").press("Tab");
  await page.locator("#st-song-enable").check();
  const sections = [
    ["Intro", 8],
    ["Bait 1", 24],
    ["Reff 1", 16],
    ["Bait 2", 24],
    ["Reff 2", 16],
    ["Bridge", 8],
    ["Reff 3", 16],
    ["Outro", 8],
  ];
  for (const [i, [name, repeat]] of sections.entries()) {
    await page.locator("#st-song-name").fill(name);
    await page.locator("#st-song-patterns").selectOption("id/p" + (i + 1));
    await page.locator("#st-song-repeat").fill(String(repeat));
    await page.locator('[data-song="' + (i ? "add" : "apply") + '"]').click();
  }
  assert.match(await page.locator("#st-duration").innerText(), /300\.00/);
  if (harmony) {
    const roots = ["c2", "a1", "f1", "g1"],
      shapes = [
        ["c3", "e3", "g3"],
        ["a2", "c3", "e3"],
        ["f3", "a3", "c4"],
        ["g3", "b3", "d4"],
      ];
    await page.locator("[data-g-chord]").check();
    for (let i = 0; i < 8; i++) {
      await page.locator("#st-pattern").selectOption("p" + (i + 1));
      await page
        .locator('[data-v3-mix="hum"] [data-v3-field="enabled"]')
        .check();
      await page.locator('[data-bass-pitch="' + roots[i % 4] + '"]').click();
      await page.locator("[data-b-duration]").selectOption("4");
      await page.locator('[data-bass-step="0"]').click();
      await page.locator("[data-g-duration]").selectOption("4");
      for (const note of shapes[i % 4]) {
        await page.locator('[data-guitar-pitch="' + note + '"]').click();
        await page.locator('[data-guitar-step="0"]').click();
      }
    }
  }
  const project = await download("#st-project-download"),
    score = JSON.parse(project);
  assert.equal(score.song.sections.length, 8);
  if (harmony) {
    assert(score.patterns.every((p) => p.guitarNotes[0].pitches.length === 3));
    assert(score.patterns.every((p) => p.clips.some((c) => c.enabled)));
  }
  await page.locator("#st-save").click();
  await page.reload();
  await waitReady();
  assert.equal(
    (await page.locator("#st-song-parts option").allTextContents()).length,
    8,
  );
  await page.locator("#st-file").setInputFiles({
    name: "song.perkusi.json",
    mimeType: "application/json",
    buffer: project,
  });
  await waitReady();
  assert.deepEqual(JSON.parse(await download("#st-project-download")), score);
  evidence.checks.push(
    "editor authoring, saved draft reload, JSON download and import",
  );
  await page.locator("#st-play").click();
  await page.waitForFunction(
    () => document.querySelector("#st-status").textContent === "Memutar",
  );
  if (full) {
    const names = await page.evaluate(async () => {
      const observed = [];
      const started = performance.now();
      while (
        document.querySelector("#st-status").textContent === "Memutar" &&
        performance.now() - started < 315000
      ) {
        const name = document
          .querySelector("#st-song-position")
          .value.split(" · ")[0];
        if (name && observed.at(-1) !== name) observed.push(name);
        await new Promise((r) => setTimeout(r, 150));
      }
      return {
        observed,
        seconds: (performance.now() - started) / 1000,
        status: document.querySelector("#st-status").textContent,
      };
    });
    assert.deepEqual(
      names.observed,
      sections.map((s) => s[0]),
    );
    assert.notEqual(names.status, "Memutar");
    assert(Math.abs(names.seconds - 300) < 2);
    evidence.playOnce = names;
  }
  await page.locator("#st-stop").click();
  await page.locator("#st-song-parts").selectOption("7");
  await page.locator('[data-song="start"]').click();
  await page.waitForFunction(() =>
    document.querySelector("#st-song-position").value.startsWith("Outro"),
  );
  await page.locator("#st-pause").click();
  await page.locator("#st-play").click();
  await page.waitForFunction(() =>
    document.querySelector("#st-song-position").value.startsWith("Outro"),
  );
  await page.locator("#st-stop").click();
  if (full) {
    await page.locator("#st-song-loop").check();
    await page.locator('[data-song="start"]').click();
    await page.waitForFunction(
      () =>
        document.querySelector("#st-song-position").value.startsWith("Intro"),
      null,
      { timeout: 25000 },
    );
    assert.equal(await page.locator("#st-status").innerText(), "Memutar");
    await page.locator("#st-stop").click();
  }
  evidence.checks.push("section seek and pause/resume");
  await page.locator("#st-render").click();
  await page.locator("#st-cancel").click();
  await page.locator("#st-render").click();
  await page
    .locator("#st-wav-download")
    .waitFor({ state: "visible", timeout: 120000 });
  const file = await download("#st-wav-download");
  assert.equal(file.readUInt16LE(22), 2);
  assert.equal(file.readUInt16LE(34), 16);
  assert.equal(file.readUInt32LE(24), 48000);
  const bytes = file.readUInt32LE(40);
  assert.equal(bytes, 14400000 * 4);
  const energies = [];
  for (let bar = 0; bar < 120; bar++) {
    let energy = 0;
    for (let i = bar * 120000; i < (bar + 1) * 120000; i += 17)
      energy += Math.abs(file.readInt16LE(44 + i * 4));
    assert(energy > 0, "silent bar " + (bar + 1));
    energies.push(energy);
  }
  evidence.wav = {
    frames: bytes / 4,
    seconds: 300,
    nonSilentBars: energies.length,
  };
  await writeFile(join(output, "song.perkusi.json"), project);
  evidence.checks.push(
    "cancel, retry, 48 kHz stereo PCM16 download and sound in all 120 bars",
  );
  assert.deepEqual(errors, []);
  evidence.result = "PASS";
} catch (e) {
  evidence.result = "FAIL";
  evidence.error = String(e);
  evidence.pageErrors = errors;
  evidence.status = await page
    .locator("#st-project-status")
    .innerText({ timeout: 1500 })
    .catch(() => "");
  throw e;
} finally {
  await writeFile(
    join(output, "result.json"),
    JSON.stringify(evidence, null, 2),
  );
  await browser.close();
  await server?.close();
}
