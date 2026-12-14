import assert from "node:assert/strict";
import { mkdir, writeFile, readFile } from "node:fs/promises";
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
const baseline = process.argv.includes("--baseline");
const remote = process.env.PERKUSI_DAILY_BASE_URL;
const output = process.env.PERKUSI_DAILY_QA_DIR || "qa-artifacts/daily";
await mkdir(output, { recursive: true });
const server = remote
  ? null
  : await preview({ preview: { host: "127.0.0.1", port: 0 } });
const url = remote || "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await pw.chromium.launch({
  channel: process.env.PERKUSI_BROWSER_CHANNEL || "chrome",
});
const report = { url, baseline, home: [], history: [], errors: [] };
const sizes = [
  [360, 800],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1280, 720],
  [1440, 1000],
];
async function fresh() {
  const page = await browser.newPage({ acceptDownloads: true });
  page.on("pageerror", (e) => report.errors.push(e.message));
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setBlockedURLs", {
    urls: [
      "*google-analytics.com*",
      "*googletagmanager.com*",
      "*cloudflareinsights.com*",
      "*wa.me/*",
    ],
  });
  page.setDefaultTimeout(45000);
  return page;
}
async function go(page, path) {
  const response = await page.goto(url + path, {
    waitUntil: "domcontentloaded",
  });
  if (response) assert(response.ok(), path);
  else assert.equal(new URL(page.url()).hash, new URL(url + path).hash);
  await page.evaluate(() => document.fonts.ready);
}
async function geometry(locator) {
  return locator.evaluate((el) => {
    const { top, bottom, left, right } = el.getBoundingClientRect();
    const hit = [top + 4, (top + bottom) / 2, bottom - 4].every((y) =>
      el.contains(document.elementFromPoint((left + right) / 2, y)),
    );
    return {
      top: Math.round(top),
      bottom: Math.round(bottom),
      visible:
        hit &&
        top >= 0 &&
        bottom <= innerHeight &&
        left >= 0 &&
        right <= innerWidth,
      overflow:
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    };
  });
}
async function home() {
  const p = await fresh();
  let audio = 0;
  p.on("request", (r) => {
    if (/\.(mp3|ogg|wav|m4a)(\?|$)/i.test(r.url())) audio++;
  });
  for (const lang of ["id", "en"]) {
    await go(p, lang === "id" ? "/" : "/en/");
    assert.equal(await p.locator("a[data-studio-demo]").count(), 17);
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height });
      await p.evaluate(() => window.scrollTo(0, 0));
      await p.evaluate(() => document.fonts.ready);
      const box = await geometry(p.locator("#tool-studio-action"));
      report.home.push({ lang, width, height, ...box });
      if ([390, 1280].includes(width))
        await p.screenshot({
          path: join(output, "home-" + lang + "-" + width + ".png"),
        });
      if (!baseline) {
        assert(
          box.visible && !box.overflow,
          JSON.stringify(report.home.at(-1)),
        );
        for (const other of ["beatbox", "pads"])
          assert(
            (await geometry(p.locator("#tool-" + other + "-action"))).visible,
            lang + " " + width + " " + other,
          );
      }
    }
  }
  if (!baseline) {
    await p.locator("main").focus();
    for (const tool of ["studio", "beatbox", "pads"]) {
      await p.keyboard.press("Tab");
      assert.equal(
        await p.evaluate(() => document.activeElement.dataset.route),
        tool,
      );
    }
  }
  assert.equal(audio, 0);
  await p.context().close();
}
const chennai = ["chennai-ceria", "Chennai Ceria", "Dholak Bas"];
const ngarak = ["ngarak-rame", "Ngarak Rame", "Rebana Tepi"];
async function historyCheck(a, b, reload) {
  const p = await fresh();
  const ready = () => p.waitForSelector('.studio-page[data-ready="true"]');
  const step = (name) =>
    p.getByRole("button", { name: name + " · Langkah 1", exact: true });
  async function demo([id, title]) {
    await p.locator('a[data-studio-demo="' + id + '"]').click();
    await ready();
    assert.equal(await p.locator("#st-title").inputValue(), title);
  }
  await go(p, "/");
  await demo(a);
  assert.equal(await step(a[2]).getAttribute("aria-pressed"), "false");
  await step(a[2]).click();
  assert.equal(await step(a[2]).getAttribute("aria-pressed"), "true");
  if (reload) {
    await p.reload();
    await ready();
    assert.equal(await step(a[2]).getAttribute("aria-pressed"), "true");
  }
  await p.locator("header .brand").click();
  await demo(b);
  await p.goBack();
  await p.goBack();
  await ready();
  async function state([id, title, name], action) {
    const link = await p.locator("#st-demo-share").getAttribute("href");
    const entry = {
      id,
      action,
      title: await p.locator("#st-title").inputValue(),
      choice: await p.locator("#st-demo-kind").inputValue(),
      share: new URL(link).searchParams.get("text").split("\n").at(-1),
      edit: (await step(name).count())
        ? await step(name).getAttribute("aria-pressed")
        : null,
    };
    report.history.push(entry);
    if (!baseline) {
      assert.equal(entry.title, title);
      assert.equal(entry.choice, id);
      assert.equal(entry.share, "https://perkusi.com/studio/?demo=" + id);
      assert.equal(entry.edit, action === "forward" ? "false" : "true");
    }
  }
  await state(a, "back");
  await p.reload();
  await ready();
  await state(a, "reload");
  await p.goForward();
  await p.goForward();
  await ready();
  await state(b, "forward");
  await p.context().close();
}
const inspect = process.argv.includes("--inspect");
async function wav(p, tool) {
  const studio = tool === "studio";
  const render = studio ? "#st-render" : "#project-render";
  const download = studio ? "#st-wav-download" : "#project-download";
  await p.locator(render).click();
  await p.waitForSelector(download, { timeout: 120000 });
  const pending = p.waitForEvent("download");
  await p.locator(download).click();
  const file = await pending;
  const path = join(output, tool + ".wav");
  await file.saveAs(path);
  const data = await readFile(path);
  assert.equal(data.toString("ascii", 0, 4), "RIFF");
  assert.equal(data.toString("ascii", 8, 12), "WAVE");
  assert.equal(data.readUInt32LE(4) + 8, data.length);
  const start = data.indexOf("data") + 8;
  assert(start >= 44);
  const duration = data.readUInt32LE(start - 4) / data.readUInt32LE(28);
  let peak = 0;
  for (let n = start; n + 1 < data.length; n += 2)
    peak = Math.max(peak, Math.abs(data.readInt16LE(n)));
  assert(peak > 64 && duration > 1);
  report[tool + "Wav"] = { bytes: data.length, peak, duration };
}
async function workspace(tool, lang) {
  const p = await fresh();
  const base =
    (lang === "id" ? "/" : "/en/") +
    (tool === "pads" ? "pad-station" : tool) +
    "/";
  const studio = tool === "studio",
    bb = tool === "beatbox";
  const selector = studio
    ? "#st-play"
    : bb
      ? '[data-role="kick"]'
      : '[data-st-pad="kick"]';
  const button = p.locator(selector);
  const stamp = Date.now();
  await p.setViewportSize({ width: 390, height: 844 });
  await go(p, base);
  await p.waitForSelector(selector + ":enabled", { timeout: 90000 });
  const entry = { tool, lang, readyMs: Date.now() - stamp, screens: [] };
  (report.tools ??= []).push(entry);
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height });
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    const box = await geometry(button);
    entry.screens.push({ width, ...box });
    if ([360, 1280].includes(width) && lang === "id")
      await p.screenshot({ path: join(output, tool + "-" + width + ".png") });
    if (!inspect) assert(box.visible && !box.overflow, JSON.stringify(entry));
    if (!studio && !bb && !inspect)
      assert((await geometry(p.locator('[data-st-pad="snare"]'))).visible);
  }
  await p.setViewportSize({ width: 390, height: 844 });
  if (studio) {
    const step = p.locator('[data-st-step="kick:0"]');
    entry.empty = await p.locator("#st-sound-hint").textContent();
    await step.click();
    await p.locator("#st-undo").click();
    assert.equal(await step.getAttribute("aria-pressed"), "false");
    await p.locator("#st-redo").click();
    assert.equal(await step.getAttribute("aria-pressed"), "true");
    await button.click();
    await p.waitForSelector(".st-playhead");
    await p.locator("#st-pause").click();
    for (const target of ["project", "wav"]) {
      await p.locator('a[href="#st-' + target + '"][data-st-jump]').click();
      await p.waitForFunction(
        (target) => document.activeElement.id === "st-" + target,
        target,
      );
      if (inspect)
        await p.screenshot({ path: join(output, "jump-" + target + ".png") });
      entry[target] = await geometry(p.locator("#st-render"));
      if (!inspect)
        assert(entry[target].visible, JSON.stringify(entry[target]));
    }
    await p.screenshot({ path: join(output, "studio-wav-" + lang + ".png") });
    if (!inspect && lang === "id") {
      await p.locator("#st-title").fill("Daily QA");
      await p.locator("#st-save").click();
      await p.locator("#st-save").click();
      const names = await p.locator("#st-saved option").allTextContents();
      assert.equal(names.length, 3);
      assert.notEqual(names[1], names[2]);
      await wav(p, tool);
    }
    if (remote === "https://perkusi.com" && !inspect) {
      entry.editorEvents = await p.evaluate(() =>
        Array.from(window.dataLayer || [])
          .filter((args) => args[0] === "event")
          .map((args) => args[1]),
      );
      if (lang === "id")
        assert(entry.editorEvents.includes("wav_download_started"));
    }
    await go(p, "/");
    await go(p, base + "#tutorial-step-6");
    await p.waitForFunction(
      () => document.activeElement.id === "tutorial-step-6",
    );
    await p.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
    entry.anchor = await p.evaluate(() => ({
      title: document.querySelector("#tutorial-step-6").getBoundingClientRect()
        .top,
      dock: document.querySelector(".st-dock").getBoundingClientRect().bottom,
    }));
    if (!inspect)
      assert(
        entry.anchor.title >= entry.anchor.dock,
        JSON.stringify(entry.anchor),
      );
  } else if (bb) {
    await button.click();
    await p.waitForSelector('[data-role="kick"][aria-pressed="true"]');
    await p.locator("#bb-pause").click();
    let confirmed = false;
    p.once("dialog", (d) => {
      confirmed = true;
      return d.dismiss();
    });
    await p.locator("#bb-demo").click();
    assert(confirmed);
    assert.equal(await p.locator('.character[aria-pressed="true"]').count(), 1);
    p.once("dialog", (d) => d.accept());
    await p.locator("#bb-demo").click();
    assert.equal(await p.locator('.character[aria-pressed="true"]').count(), 3);
    await p.locator("#bb-pause").click();
    if (!inspect && lang === "en") await wav(p, tool);
  } else {
    await p.locator("#ps-drums summary").click();
    for (let i = 0; i < 8; i++)
      await p.locator(i % 2 ? '[data-st-pad="snare"]' : selector).click();
    await p.locator("#ps-stop").click();
    entry.stopped = await p.locator("#ps-status").textContent();
  }
  if (remote === "https://perkusi.com" && !inspect) {
    const events = await p.evaluate(() =>
      Array.from(window.dataLayer || [])
        .filter((args) => args[0] === "event")
        .map((args) => [args[1], Object.keys(args[2] || {})]),
    );
    entry.events = events;
    if (!studio && !bb)
      assert.equal(
        events.filter(([name]) => name === "practice_eight_hits").length,
        1,
      );
    if (bb && lang === "en")
      assert(events.some(([name]) => name === "wav_download_started"));
  }
  await p.context().close();
}
async function guides(lang) {
  const p = await fresh();
  const root = lang === "id" ? "/" : "/en/";
  await go(p, root + "tutorial/");
  const queries =
    lang === "id"
      ? [
          "WAV",
          "simpan",
          "proyek",
          "ekspor",
          "impor",
          "buka proyek",
          "rekam",
          "lanjutkan proyek",
          "muat proyek",
          "draf",
          "draft",
          "lagu",
          "mode lagu",
        ]
      : [
          "WAV",
          "save",
          "project",
          "export",
          "import",
          "open project",
          "record",
          "resume project",
          "load project",
          "draft",
          "reopen",
          "song",
          "song mode",
        ];
  const expected = [
    "step-6",
    "topic-save",
    "topic-save",
    "step-6",
    "topic-save",
    "topic-resume",
    "topic-next",
    "topic-resume",
    "topic-resume",
    "topic-resume",
    "topic-resume",
    "topic-song",
    "topic-song",
  ];
  const input = p.locator(".tutorial-search input");
  for (const [i, q] of queries.entries()) {
    await input.fill(q);
    const first = await p
      .locator(".tutorial-search-results a")
      .first()
      .getAttribute("href", { timeout: 4000 });
    const relevant =
      first.endsWith("#tutorial-" + expected[i]) ||
      (["import", "impor", "project", "proyek"].includes(q) &&
        first.endsWith("#tutorial-topic-resume"));
    (report.search ??= []).push({ lang, q, first, relevant });
  }
  await input.press("Enter");
  await p.waitForFunction(
    () => document.activeElement.id === "tutorial-topic-song",
  );
  await p.locator("#tutorial-topic-song [data-tutorial-jump]").click();
  await p.waitForFunction(() => document.activeElement.id === "st-song");
  await p.goBack();
  await p.waitForFunction(
    () => document.activeElement.id === "tutorial-topic-song",
  );
  await go(p, root + "instrumen/kenong/");
  await p.locator("#article-bank").selectOption("kenong-slendro");
  assert(
    (await p.locator("#article-practice").getAttribute("href")).endsWith(
      "#ps-kit-kenong-slendro",
    ),
  );
  await p.locator("#article-practice").click();
  await p.waitForFunction(
    () => document.querySelector(".pad-station")?.dataset.ready === "true",
  );
  assert.equal(
    await p.locator("#ps-extra-instrument").inputValue(),
    "kenong-slendro",
  );
  await p.waitForSelector(".ps-extra-pad:enabled", { timeout: 90000 });
  await p.locator(".ps-extra-pad").first().click();
  assert.equal(await p.locator("#ps-status").getAttribute("role"), "status");
  await p.context().close();
}
async function copyFailure() {
  const p = await fresh();
  await go(p, "/studio/");
  await p.waitForSelector('.studio-page[data-ready="true"]');
  await p.locator("#st-title").fill("QA original");
  const key = "perkusi.draft.studio.v3";
  await p.waitForFunction(
    (k) => JSON.parse(localStorage.getItem(k))?.title === "QA original",
    key,
  );
  const before = await p.evaluate((k) => localStorage.getItem(k), key);
  await p.addInitScript(() => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (
        this === sessionStorage &&
        k.startsWith("perkusi.draft.studio.v3.copy.")
      )
        throw new DOMException("Quota exceeded", "QuotaExceededError");
      return set.call(this, k, v);
    };
  });
  await go(p, "/studio/?demo=chennai-ceria");
  await p.waitForSelector(".draft-notice:visible");
  await p.locator("#st-title").fill("QA isolated");
  await go(p, "/studio/");
  await p.waitForSelector('.studio-page[data-ready="true"]');
  assert.equal(await p.locator("#st-title").inputValue(), "QA original");
  assert.equal(await p.evaluate((k) => localStorage.getItem(k), key), before);
  report.copyStorageFailure = true;
  await p.context().close();
}
async function failures() {
  const p = await fresh();
  let drop = true;
  await p.route(/\.wav(\?|$)/i, (r) => (drop ? r.abort() : r.continue()));
  await go(p, "/beatbox/");
  await p.waitForSelector('#bb-preload[data-state="error"]');
  assert(await p.locator("#bb-play").isDisabled());
  assert.equal(
    await p.locator("#bb-preload-status").textContent(),
    await p.locator("#bb-status").textContent(),
  );
  drop = false;
  await p.locator("#bb-preload-retry").click();
  await p.waitForSelector("#bb-play:enabled", { timeout: 90000 });
  drop = true;
  await go(p, "/studio/");
  await p.waitForSelector("#st-play:enabled");
  await p.locator('[data-st-step="kick:0"]').click();
  await p.waitForSelector('#st-preload[data-state="error"]');
  assert(await p.locator("#st-play").isDisabled());
  drop = false;
  await p.locator("#st-preload-retry").click();
  await p.waitForSelector("#st-play:enabled");
  drop = true;
  await go(p, "/pad-station/");
  await p.waitForSelector('[data-core-loading="drum"][data-state="error"]');
  assert(await p.locator('[data-st-pad="kick"]').isDisabled());
  drop = false;
  await p.locator('[data-core-retry="drum"]').click();
  await p.waitForSelector('[data-st-pad="kick"]:enabled');
  report.retries = true;
  await p.context().close();
}
try {
  if (process.argv.includes("--guides")) {
    for (const lang of ["id", "en"]) await guides(lang);
  } else if (process.argv.includes("--failures")) {
    await failures();
    await copyFailure();
  } else {
    if (!process.argv.includes("--history") && !inspect) await home();
    if (!baseline && !process.argv.includes("--history")) {
      for (const lang of inspect ? ["id"] : ["id", "en"])
        for (const tool of ["studio", "beatbox", "pads"])
          await workspace(tool, lang);
    }
    if (!inspect) {
      await historyCheck(chennai, ngarak, true);
      await historyCheck(ngarak, chennai, false);
    }
    if (!baseline && !inspect && !process.argv.includes("--history")) {
      for (const lang of ["id", "en"]) await guides(lang);
      if (!remote) {
        await failures();
        await copyFailure();
      }
    }
  }
  if (report.search)
    assert.deepEqual(
      report.search.filter((hit) => !hit.relevant),
      [],
    );
  assert.deepEqual(report.errors, []);
  report.finished = true;
} finally {
  await writeFile(join(output, "daily.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
  await browser.close();
  await server?.close();
}
