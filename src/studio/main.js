import "../project/mode-transfer.css";
import { createDraftSession } from "../project/draft-session.js";
import { createDraftNotice } from "../project/draft-notice.js";
import { createSavedListRecovery } from "../project/saved-list-recovery.js";
import "./style.css";
import { createStudioPlayback } from "./playback.js";
import { initSongPanel } from "./song-panel.js";
import { renderStudioSong } from "../audio/song-export.js";
import { StudioWavExporter } from "../audio/studio-exporter.js";
import { createBeatboxOutputStage } from "../beatbox/output-stage.js";
import { originalGroovePack } from "../beatbox/pack.js";
import { compositionExportExtras } from "../audio/composition.js";
import {
  newComposition,
  compositionDemo,
  withPatternLoops,
} from "../project/composition-model.js";
import {
  initCompositionPanel,
  compositionMessages,
} from "./composition-panel.js";
import { initModeTransfer } from "../project/mode-transfer.js";
import { CompositionStore } from "../project/composition-store.js";
import { isSeparateSave, savedLabel } from "../project/store.js";
import { studioCatalog, studioPack, instrumentPack } from "./pack.js";
import { kendhangPack, kendhangNotices } from "./kendhang-pack.js";
import { withKendhang, emptyKendhang } from "../project/kendhang.js";
import { withBass, emptyBassNotes } from "../project/bass.js";
import { withGuitar, emptyGuitarNotes } from "../project/guitar.js";
import { bassPack, bassNotices } from "./bass-pack.js";
import { studioGuitarPack, studioGuitarNotices } from "./guitar-pack.js";
import { studioMessages, studioRoleNames } from "./messages.js";
import { messages } from "../i18n/messages.js";
import {
  baliGrooveDemoId,
  chennaiCeriaDemoId,
  cublakDemoId,
  dentumFajarDemoId,
  goyangSenjaDemoId,
  hilalGrooveDemoId,
  jazzMasterDemoId,
  kendangMasterDemoId,
  magicStringDemoId,
  ngarakRameDemoId,
  pepperJuiceDemoId,
  studioDemos,
  studioDemoWhatsAppHref,
  velvetVoltageDemoId,
} from "./demos.js";
import {
  baliKit,
  dholakSitarKit,
  drumGamelanKit,
  jazzKit,
  oudDarbukaKit,
  rebanaOudKit,
  sulingKit,
} from "../project/studio-registry.js";
import cublakDemo from "./demos/cublak-cublak-suweng.perkusi.json" with { type: "json" };
import { baliGrooveDemo } from "./demos/bali-groove.js";
import { chennaiCeriaDemo } from "./demos/chennai-ceria.js";
import { dentumFajarDemo } from "./demos/dentum-fajar.js";
import { goyangSenjaDemo } from "./demos/goyang-senja.js";
import { hilalGrooveDemo } from "./demos/hilal-groove.js";
import { jazzMasterDemo } from "./demos/jazz-master.js";
import { kendangMasterDemo } from "./demos/kendang-master.js";
import { magicStringDemo } from "./demos/magic-string.js";
import { ngarakRameDemo } from "./demos/ngarak-rame.js";
import { pepperJuiceDemo } from "./demos/pepper-juice.js";
import { velvetVoltageDemo } from "./demos/velvet-voltage.js";
import { initLivePads } from "./live-pads.js";
import { renderPreparedAudio } from "./preload.js";
import { createScorePreload } from "./score-preload.js";
import { preloadCopy } from "./preload-page.js";
import {
  ProjectHistory,
  emptyPattern,
  STUDIO_ROLES,
  MAX_PATTERNS,
  MAX_CHAIN,
} from "../project/studio-model.js";
import {
  validateProject,
  serializeProject,
  ProjectError,
  cleanTitle,
} from "../project/schema.js";
import {
  FileDelivery,
  readProjectFile,
  safeFilename,
} from "../project/files.js";
import { copySaveErrorCode, projectMessages } from "../project/messages.js";
import {
  trackEvent,
  exportFailureCategory,
  createMusicActivity,
} from "../analytics.js";
import { wavSnapshotKey } from "../project/wav-snapshot.js";
import {
  studioPlaybackKey,
  studioProjectSnapshot,
} from "../project/studio-playback-state.js";
import {
  legacyRecoveryHref,
  originalRecoveryHref,
} from "../app/legacy-recovery-link.js";

const demoProjects = {
  [baliGrooveDemoId]: baliGrooveDemo,
  [chennaiCeriaDemoId]: chennaiCeriaDemo,
  [cublakDemoId]: () => cublakDemo,
  [dentumFajarDemoId]: dentumFajarDemo,
  [goyangSenjaDemoId]: goyangSenjaDemo,
  [hilalGrooveDemoId]: hilalGrooveDemo,
  [jazzMasterDemoId]: jazzMasterDemo,
  [kendangMasterDemoId]: kendangMasterDemo,
  [magicStringDemoId]: magicStringDemo,
  [ngarakRameDemoId]: ngarakRameDemo,
  [pepperJuiceDemoId]: pepperJuiceDemo,
  [velvetVoltageDemoId]: velvetVoltageDemo,
};

function demoProject(id) {
  const source = demoProjects[id]?.() ?? compositionDemo(id);
  return {
    ...withGuitar(withBass(withKendhang(withPatternLoops(source)))),
    playback: { mode: "chain" },
  };
}

export function initStudio() {
  const root = document.querySelector(".studio-page"),
    $ = (id) => root.querySelector("#st-" + id);
  const savedDeleteHint = document.createElement("p");
  savedDeleteHint.id = "st-saved-delete-hint";
  savedDeleteHint.className = "st-hint";
  savedDeleteHint.hidden = true;
  $("saved").closest("label").after(savedDeleteHint);
  const oldRequest = new URL(location.href).searchParams,
    requestedDemo = studioDemos.find((id) => oldRequest.get("demo") === id),
    retiredNotice =
      oldRequest.get("candidate") === "canonical" ||
      oldRequest.get("workspace") === "gamelan"
        ? document.createElement("p")
        : null;
  if (retiredNotice) {
    retiredNotice.id = "st-retired-notice";
    retiredNotice.append(
      document.createElement("span"),
      document.createTextNode(" "),
      document.createElement("a"),
    );
    root.querySelector(".st-session").after(retiredNotice);
  }
  const { engine, playback } = createStudioPlayback({ preloadAll: true });
  $("chain-mode").checked = true;
  const history = new ProjectHistory(
    withGuitar(withBass(withKendhang(withPatternLoops(newComposition())))),
    (p) => validateProject(p, studioCatalog),
  );
  const store = new CompositionStore(studioCatalog),
    delivery = new FileDelivery({
      onWavDownload: () => trackEvent("wav_download_started"),
    });
  const exporter = new StudioWavExporter({
    catalog: studioCatalog,
    packForKit: (id) =>
      studioPack(studioCatalog.kits.findIndex((k) => k.id === id) + 1),
    extensions: compositionExportExtras({
      loopPack: originalGroovePack,
      instrumentPack,
      kendhangPack,
      bassPack,
      guitarPack: studioGuitarPack,
    }),
    outputStageFactory: createBeatboxOutputStage,
    matchProgramme: true,
    renderSong: (p, progress, signal, gain) =>
      renderStudioSong(p, {
        engine,
        playback,
        extensions: exporter.extensions,
        stageFactory: createBeatboxOutputStage,
        progress,
        signal,
        gain,
      }),
    retainedBytes: () => engine.cacheBounds().bytes,
  });
  let locale,
    c,
    errors,
    disposed = false,
    busy = false,
    reading = false,
    receiving = false,
    initializing = true,
    paintedStep,
    paintedBar,
    readyFile = null,
    readyKey = "",
    lastPlayback = null,
    selectedSave = "",
    projectStatus = "idle",
    statusError = false,
    draftAllowed = true,
    draftIssue = "",
    frame,
    lastFrame = 0,
    keyboard = false,
    restoreFocus = null;
  let savedItems = [];
  const padTimers = new Set();
  let livePads = null;
  let preload, observedContext;
  const importLocks = new Map();
  const life = new AbortController(),
    listen = (target, event, fn) =>
      target.addEventListener(event, fn, { signal: life.signal });
  const gridGroups = root.querySelectorAll("[data-st-select-group]");
  const gridSteps = root.querySelectorAll("[data-st-step]");
  if (matchMedia("(max-width: 800px)").matches)
    $("pattern-actions").open = false;

  function selectGridGroup(group) {
    if ($("grid").dataset.stVisibleGroup === group) return;
    $("grid").dataset.stVisibleGroup = group;
    for (const button of gridGroups)
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.stSelectGroup === group),
      );
    for (const step of gridSteps) {
      const index = Number(step.dataset.stStep.split(":")[1]);
      step.tabIndex = index === Number(group) * 4 ? 0 : -1;
    }
  }
  const savedListRecovery = createSavedListRecovery(
    $("saved"),
    readSaves,
    listen,
    [
      store.keys.projects,
      ...store.legacy.map((source) => source.keys.projects),
    ],
  );
  const current = () => history.current;
  const historySnapshot = () =>
    studioProjectSnapshot(current(), engine.arrangement, lastPlayback);
  const activity = createMusicActivity(trackEvent);
  const draft = createDraftSession(store, draftFailed);
  const draftNotice = createDraftNotice(
    root,
    "st-save",
    $("project-status"),
    () => {
      try {
        draft.leaveSeparate();
        window.location.reload();
      } catch {
        message("storageUnavailable", true);
      }
    },
    $("separate-notice"),
  );
  const project = () =>
    validateProject(
      studioProjectSnapshot(
        { ...current(), title: cleanTitle($("title").value) },
        engine.arrangement,
        lastPlayback,
      ),
      studioCatalog,
    );
  const text = (el, value) => {
    if (el && el.textContent !== String(value)) el.textContent = value;
  };
  function renderPreload() {
    if (!preload || disposed) return;
    observeContext();
    const view = preload.snapshot(),
      t = preloadCopy[locale || "id"];
    if (view.state === "ready" && engine.error === "context-closed")
      engine.error = null;
    const issue = view.state === "error" || view.state === "paused";
    const panel = $("preload");
    panel.dataset.state = view.state;
    panel.setAttribute("aria-label", t.label);
    panel.hidden = view.state === "ready";
    $("preload-retry").hidden = !issue;
    $("preload-status").setAttribute("role", issue ? "alert" : "status");
    text(
      $("preload-status"),
      issue
        ? t[view.state]
        : t.loading + (view.total ? ` · ${view.ready}/${view.total}` : "…"),
    );
    const hint = $("sound-hint");
    hint.hidden = !panel.hidden;
    text(hint, view.total ? t.ready : t.empty);
    hint.classList.toggle("st-empty", !view.total);
    text($("preload-retry"), t.retry);
    root.dataset.audioReady = String(preload.isReady());
    renderStatus();
    livePads?.update();
  }
  function contextStateChanged() {
    if (observedContext?.state !== "running") preload.invalidate();
  }
  function observeContext() {
    if (observedContext === engine.context) return;
    observedContext?.removeEventListener("statechange", contextStateChanged);
    observedContext = engine.context;
    observedContext?.addEventListener("statechange", contextStateChanged, {
      signal: life.signal,
    });
  }
  preload = createScorePreload(engine, playback, renderPreload);
  function startPreload() {
    void preload.start().catch(() => {});
    observeContext();
  }
  function message(key, error = false, { besideSave = false } = {}) {
    projectStatus = key;
    statusError = error;
    draftNotice.positionSaveStatus(besideSave);
    renderProjectStatus();
  }
  function renderProjectStatus() {
    text(
      $("project-status"),
      c[projectStatus] || errors[projectStatus] || errors.invalidProject,
    );
    $("project-status").setAttribute("role", statusError ? "alert" : "status");
  }
  function fail(error) {
    message(error.code || "invalidProject", true);
  }
  function confirmReplacement(key) {
    const p = current(),
      pattern = p.patterns.find((a) => a.id === p.activePattern);
    if (
      window.confirm(
        c[key].replace(/\{(pattern|title)\}/g, (_, field) =>
          field === "pattern" ? pattern.name : cleanTitle($("title").value),
        ),
      )
    )
      return true;
    message("resetCancelled");
    return false;
  }
  function readSaves() {
    try {
      savedItems = store.read();
      savedListRecovery.setUnavailable(false);
    } catch {
      savedItems = [];
      savedListRecovery.setUnavailable(true);
    }
    updateSaves();
  }
  function updateSaves() {
    const select = $("saved");
    select.replaceChildren(new Option(c.choose, ""));
    for (const item of savedItems) {
      const title = savedLabel(item, savedItems);
      select.add(
        new Option(
          isSeparateSave(item.id)
            ? `${title} · ${errors.separateLabel}`
            : title,
          item.id,
        ),
      );
    }
    select.value = selectedSave;
    if (select.selectedIndex < 0) select.selectedIndex = 0;
    selectedSave = select.value;
    $("load").disabled = busy || reading || receiving || !selectedSave;
    $("open-separate").disabled = $("load").disabled;
    const protectedOriginal = selectedSave.startsWith("legacy");
    $("saved-delete").disabled =
      busy || reading || receiving || !selectedSave || protectedOriginal;
    savedDeleteHint.hidden = !protectedOriginal;
    savedDeleteHint.textContent = c.protectedSave;
    for (const control of [$("saved"), $("saved-delete")])
      if (protectedOriginal)
        control.setAttribute("aria-describedby", savedDeleteHint.id);
      else control.removeAttribute("aria-describedby");
  }
  function saveDraft() {
    if (!draftAllowed || disposed || receiving) return;
    draft.save(historySnapshot());
  }
  function draftFailed(error) {
    const code = error?.code;
    if (disposed || (draft.isSeparate && code === "draftConflict")) return;
    draftAllowed = false;
    if (code === "draftConflict" || code === "draftAutosaveUnavailable") {
      draftIssue = code;
      draftNotice.show(code);
    } else {
      draftNotice.show("draftAutosaveUnavailable");
      message("storageUnavailable", true);
    }
  }
  function showSeparate() {
    draftAllowed = true;
    draftNotice.show("separateDraft");
  }
  function changed({ autosave = true } = {}) {
    const arrangement = current().playback?.mode !== "pattern",
      modeChanged = engine.arrangement !== arrangement;
    engine.arrangement = arrangement;
    $("chain-mode").checked = arrangement;
    const invalidated =
      readyFile &&
      readyKey !==
        wavSnapshotKey(
          studioProjectSnapshot(current(), engine.arrangement, lastPlayback),
        );
    if (invalidated) {
      readyFile = null;
      $("result").hidden = true;
    }
    sync(modeChanged);
    if (invalidated) message("wavChanged");
    if (autosave) saveDraft();
    return invalidated;
  }
  function edit(fn, music = true) {
    if (reading || receiving) return;
    try {
      if (
        history.edit((p) => {
          fn(p);
          p.playback = studioProjectSnapshot(
            p,
            p.playback?.mode !== "pattern",
            lastPlayback,
          ).playback;
        }, historySnapshot())
      ) {
        if (music) activity.edited();
        const invalidated = changed();
        if (draftAllowed) message(invalidated ? "wavChanged" : "editSaved");
      }
    } catch (e) {
      fail(e);
    }
  }
  function restorePlaybackLevel(p) {
    const arrangement = p.playback?.mode !== "pattern";
    lastPlayback =
      p.playback?.programmeGain === undefined
        ? null
        : {
            key: studioPlaybackKey(p, arrangement),
            gain: p.playback.programmeGain,
            arrangement,
          };
    engine.outputStage?.setProgrammeGain(p.playback?.programmeGain ?? 1);
  }
  function restoreHistory(direction) {
    if (busy || reading || receiving || disposed) return;
    try {
      if (!history[direction](historySnapshot())) return;
      // An unplayed score has no calibrated level yet. Keep it paused until
      // Play prepares that score, rather than borrowing the later beat's gain.
      if (current().playback?.programmeGain === undefined) engine.pause();
      restorePlaybackLevel(current());
      changed();
    } catch (e) {
      fail(e);
    }
  }
  function apply(p, restoreDraft = false) {
    const valid = withGuitar(
      withBass(
        withKendhang(withPatternLoops(validateProject(p, studioCatalog))),
      ),
    );
    engine.rewind();
    activity.reset();
    history.replace(valid);
    restorePlaybackLevel(valid);
    readyFile = null;
    $("result").hidden = true;
    $("title").value = current().title;
    // Recovery reads the existing draft, and transfers have already written it.
    changed({ autosave: false });
    message("loaded");
    if (restoreDraft && (!draftIssue || draft.isSeparate)) {
      // Explicit recovery may replace an unreadable draft that disabled autosave.
      draftAllowed = true;
      saveDraft();
    }
  }
  function sync(forcePlayback = false) {
    if (disposed || initializing) return;
    const p = current(),
      pattern = p.patterns.find((a) => a.id === p.activePattern);
    const kitIndex = studioCatalog.kits.findIndex(
      (kit) => kit.id === p.pack.id,
    );
    const kit = studioCatalog.kits[kitIndex];
    const roleNames = STUDIO_ROLES.map(
      (role, i) =>
        kit.assets.find((asset) => asset.id === role)?.label ??
        studioRoleNames[locale][i],
    );
    if (document.activeElement !== $("title")) $("title").value = p.title;
    text($("opened-title"), p.title);
    $("cublak-credit").hidden = p.title !== cublakDemo.title;
    $("bali-credit").hidden = kit.id !== baliKit.id;
    $("jazz-credit").hidden = kit.id !== jazzKit.id;
    $("suling-credit").hidden = kit.id !== sulingKit.id;
    $("drum-gamelan-credit").hidden = kit.id !== drumGamelanKit.id;
    $("oud-darbuka-credit").hidden = kit.id !== oudDarbukaKit.id;
    $("rebana-oud-credit").hidden = kit.id !== rebanaOudKit.id;
    $("dholak-sitar-credit").hidden = kit.id !== dholakSitarKit.id;
    text(
      root.querySelector("[data-st-kit-heading]"),
      kit.credits ? c[kit.id] : "Drum",
    );
    for (const el of root.querySelectorAll("[data-st-role]")) {
      text(el, roleNames[Number(el.dataset.stRole)]);
    }
    playback.configure(p, kitIndex + 1, forcePlayback);
    preload.select(p);
    if (engine.transport.running)
      lastPlayback = {
        key: studioPlaybackKey(p, engine.arrangement),
        gain: engine.outputStage.programmeGain,
        arrangement: engine.arrangement,
      };
    compositionPanel.update();
    songPanel.update();
    livePads?.update();
    $("kit").value = p.pack.id;
    if ($("bpm").valueAsNumber !== p.timing.bpm) $("bpm").value = p.timing.bpm;
    $("swing").value = p.timing.swing;
    $("master").value = p.master.volume;
    $("quantize").checked = p.timing.quantize;
    text($("swing-value"), Math.round(p.timing.swing * 100) + "%");
    text($("master-value"), Math.round(p.master.volume * 100) + "%");
    $("pattern").replaceChildren(
      ...p.patterns.map((a) => new Option(a.name, a.id)),
    );
    $("pattern").value = p.activePattern;
    $("pattern-name").value = pattern.name;
    $("undo").disabled = !history.past.length || busy || reading || receiving;
    $("redo").disabled = !history.future.length || busy || reading || receiving;
    $("new").disabled =
      p.patterns.length >= MAX_PATTERNS || busy || reading || receiving;
    $("duplicate").disabled = $("new").disabled;
    $("delete-pattern").disabled =
      p.patterns.length <= 1 || busy || reading || receiving;
    for (const [i, role] of STUDIO_ROLES.entries()) {
      for (let s = 0; s < 16; s++) {
        const el = root.querySelector(`[data-st-step="${role}:${s}"]`),
          value = pattern.steps[role][s];
        el.setAttribute("aria-pressed", String(value > 0));
        el.setAttribute("aria-label", `${roleNames[i]} · ${c.step} ${s + 1}`);
        el.querySelector(".st-velocity").style.width = value * 70 + "%";
      }
      const track = p.tracks[i];
      for (const field of ["volume", "pan"]) {
        const input = root.querySelector(`[data-st-${field}="${role}"]`);
        input.value = track[field];
        input.setAttribute("aria-label", `${roleNames[i]} · ${c[field]}`);
        text(
          root.querySelector(`[data-st-${field}-value="${role}"]`),
          field === "volume"
            ? Math.round(track[field] * 100) + "%"
            : track[field],
        );
      }
      for (const field of ["mute", "solo"]) {
        const el = root.querySelector(`[data-st-${field}="${role}"]`);
        el.setAttribute("aria-pressed", String(track[field]));
        el.setAttribute("aria-label", `${roleNames[i]} · ${c[field]}`);
      }
      root
        .querySelector(`[data-st-pad="${role}"]`)
        .setAttribute("aria-label", `${roleNames[i]} · ${i + 1}`);
    }
    const oldFocus = document.activeElement?.dataset?.stChainRemove;
    $("chain-list").replaceChildren(
      ...p.chain.map((id, index) => {
        const slot = document.createElement("div");
        slot.className = "st-chain-slot";
        slot.dataset.stChainSlot = index;
        const label = document.createElement("span");
        label.textContent = `${index + 1} · ${p.patterns.find((a) => a.id === id).name}`;
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "×";
        button.dataset.stChainRemove = index;
        button.setAttribute(
          "aria-label",
          `${c.removeChain} · ${c.chainSlot} ${index + 1}`,
        );
        button.disabled = p.chain.length <= 1 || busy || reading || receiving;
        slot.append(label, button);
        return slot;
      }),
    );
    if (oldFocus !== undefined) {
      const target = root.querySelector(
        `[data-st-chain-remove="${Math.min(Number(oldFocus), p.chain.length - 1)}"]`,
      );
      (target?.disabled ? $("add-chain") : target)?.focus({
        preventScroll: true,
      });
    }
    $("add-chain").disabled =
      p.chain.length >= MAX_CHAIN || busy || reading || receiving;
    text(
      $("duration"),
      ((playback.project.chain.length * 4 * 60) / p.timing.bpm).toFixed(2) +
        " s",
    );
    updateSaves();
    paintedStep = undefined;
    renderStatus();
  }
  function renderStatus() {
    if (initializing) return;
    const { status, error, transport } = engine;
    const now = engine.context?.currentTime ?? 0;
    const beat = transport.beatsAt(now);
    const canPause = status === "loading" || status === "playing";
    $("preload-retry").disabled = busy || reading || receiving;
    $("play").classList.toggle("st-primary", !canPause);
    $("pause").classList.toggle("st-primary", canPause);
    $("status").classList.toggle("st-sr-only", !error || !$("preload").hidden);
    text(
      $("status"),
      error
        ? c.errorAudio
        : status === "playing"
          ? c.playing
          : status === "ended"
            ? c.ended
            : status === "loading"
              ? c.loadingAudio
              : ["paused", "suspended", "interrupted"].includes(status)
                ? c.paused
                : c.idle,
    );
    $("play").disabled =
      busy ||
      reading ||
      receiving ||
      !preload.isReady() ||
      status === "loading";
    $("render").disabled = busy || reading || receiving || !preload.isReady();
    $("pause").disabled = !canPause;
    text(
      $("position"),
      `${Math.floor(beat / 4) + 1} : ${Math.floor(beat % 4) + 1}`,
    );
    const step =
      status === "playing" &&
      transport.running &&
      now >= transport.timeAt(transport.position)
        ? engine.sequenceStepAt(now) % 16
        : -1;
    if (
      step >= 0 &&
      engine.context?.state === "running" &&
      current().master.volume > 0 &&
      engine.voices.size &&
      preload.hasSounds()
    )
      activity.sounding();
    songPanel.position(beat, status === "playing");
    const bar =
      (!current().song || current().song.enabled === false) &&
      engine.arrangement &&
      step >= 0
        ? Math.floor(beat / 4) % current().chain.length
        : -1;
    if (step === paintedStep && bar === paintedBar) return;
    paintedStep = step;
    paintedBar = bar;
    for (const button of gridGroups)
      button.classList.toggle(
        "st-playhead",
        Number(button.dataset.stSelectGroup) === Math.floor(step / 4),
      );
    root.querySelectorAll("[data-st-head]").forEach((el) => {
      const current = Number(el.dataset.stHead) === step;
      el.classList.toggle("st-playhead", current);
      if (current) el.setAttribute("aria-current", "step");
      else el.removeAttribute("aria-current");
    });
    root
      .querySelectorAll(
        "[data-v3-step],[data-kendhang-step],[data-bass-step],[data-guitar-step]",
      )
      .forEach((el) => {
        const current =
          Number(
            el.dataset.v3Step ??
              el.dataset.bassStep ??
              el.dataset.guitarStep ??
              el.dataset.kendhangStep.split(":")[1],
          ) === step;
        el.classList.toggle("st-playhead", current);
        if (current) el.setAttribute("aria-current", "step");
        else el.removeAttribute("aria-current");
      });
    gridSteps.forEach((el) =>
      el.classList.toggle(
        "st-playhead",
        Number(el.dataset.stStep.split(":")[1]) === step,
      ),
    );
    root
      .querySelectorAll("[data-st-chain-slot]")
      .forEach((el) =>
        el.classList.toggle(
          "st-current",
          Number(el.dataset.stChainSlot) === bar,
        ),
      );
  }
  function renderDemoShare() {
    const id = $("demo-kind").value;
    const link = $("demo-share");
    if (!studioDemos.includes(id)) {
      link.hidden = true;
      link.removeAttribute("href");
      return;
    }
    link.href = studioDemoWhatsAppHref(id, locale);
    const title = messages[locale][`studioDemo.${id}.title`];
    text(
      link,
      locale === "en"
        ? `Share the ${title} demo on WhatsApp`
        : `Bagikan demo ${title} ke WhatsApp`,
    );
    link.hidden = false;
  }
  function localize() {
    locale = document.documentElement.lang === "en" ? "en" : "id";
    c = studioMessages[locale];
    if (retiredNotice) {
      retiredNotice.querySelector("span").textContent =
        locale === "en"
          ? "The requested experimental editor is retired. This is ordinary Rhythm Studio; saved experimental data has not been converted."
          : "Editor eksperimen yang diminta telah dihentikan. Ini Rhythm Studio biasa; data eksperimen tersimpan tidak dikonversi.";
      const link = retiredNotice.querySelector("a"),
        gamelan = oldRequest.get("workspace") === "gamelan";
      link.href = gamelan
        ? originalRecoveryHref(locale)
        : legacyRecoveryHref(locale);
      link.textContent = gamelan
        ? locale === "en"
          ? "Export original Gamelan data (temporary legacy access)"
          : "Ekspor data Gamelan asli (akses lama sementara)"
        : locale === "en"
          ? "Export saved experimental projects"
          : "Ekspor proyek eksperimen tersimpan";
    }
    for (const link of root.querySelectorAll("[data-st-recovery]"))
      link.href = legacyRecoveryHref(locale);
    errors = { ...projectMessages[locale], ...compositionMessages[locale] };
    draftNotice.localize();
    savedListRecovery.localize(errors);
    root
      .querySelectorAll("[data-st-copy]")
      .forEach((el) => text(el, c[el.dataset.stCopy]));
    for (const id of ["kit", "demo-kind"])
      for (const option of $(id).options)
        text(
          option,
          c[option.value] ||
            messages[locale][`studioDemo.${option.value}.title`],
        );
    renderDemoShare();
    for (const el of root.querySelectorAll("[data-st-label]"))
      el.setAttribute("aria-label", c[el.dataset.stLabel]);
    $("file").setAttribute("aria-label", c.file);
    renderProjectStatus();
    text(
      $("share").querySelector("span"),
      readyFile && delivery.canShare(readyFile) ? c.share : c.shareDownload,
    );
    sync();
    renderPreload();
  }
  async function play() {
    if (busy || disposed || !preload.isReady() || engine.status === "playing")
      return;
    const requested = project();
    try {
      engine.ensureContext();
      engine.outputStage.setProgrammeGain(
        requested.playback?.programmeGain ?? preload.initialGain(),
      );
    } catch (error) {
      fail(error);
      return;
    }
    const before = engine.stats.starts;
    const job = engine.play();
    renderStatus();
    await job;
    if (!disposed) {
      if (engine.transport.running) {
        lastPlayback = {
          key: studioPlaybackKey(project(), engine.arrangement),
          gain: engine.outputStage.programmeGain,
          arrangement: engine.arrangement,
        };
        if (lastPlayback.gain !== requested.playback?.programmeGain)
          saveDraft();
      }
      if (engine.stats.starts > before && engine.context?.state === "running")
        trackEvent("audio_started");
      renderStatus();
    }
  }
  async function pad(role) {
    if (busy || disposed) return;
    const button = root.querySelector(`[data-st-pad="${role}"]`);
    button.classList.add("st-hit");
    try {
      if (engine.status !== "playing") engine.outputStage?.setProgrammeGain(1);
      await engine.triggerPad(role);
    } catch {
      engine.error = "audio-start";
    } finally {
      if (!disposed) {
        const timer = setTimeout(() => {
          padTimers.delete(timer);
          if (!disposed) button.classList.remove("st-hit");
        }, 130);
        padTimers.add(timer);
        renderStatus();
      }
    }
  }
  async function instrumentPad(family, pitch) {
    if (busy || reading || receiving || disposed) return;
    if (engine.status !== "playing") engine.outputStage?.setProgrammeGain(1);
    try {
      await engine.composition.pad(pitch, family);
    } catch {
      engine.error = "audio-start";
    } finally {
      if (!disposed) renderStatus();
    }
  }
  function nextPattern(p) {
    let i = 1;
    while (p.patterns.some((a) => a.id === "p" + i)) i++;
    return "p" + i;
  }
  function setBusy(value) {
    if (reading && !importLocks.size) {
      root.querySelectorAll("button,input,select").forEach((el) => {
        if (!["st-play", "st-pause", "st-stop"].includes(el.id))
          importLocks.set(el, el.disabled);
      });
    } else if (!reading && importLocks.size) {
      for (const [el, disabled] of importLocks) el.disabled = disabled;
      importLocks.clear();
    }
    busy = value;
    songPanel.update();
    $("render").disabled = busy || reading || receiving || !preload.isReady();
    $("cancel").hidden = !busy;
    $("progress").hidden = !busy;
    for (const id of [
      "save",
      "load",
      "saved-delete",
      "import",
      "project-download",
    ])
      $(id).disabled = busy || reading || receiving;
    updateSaves();
    $("undo").disabled = !history.past.length || busy || reading || receiving;
    $("redo").disabled = !history.future.length || busy || reading || receiving;
    if (reading) for (const el of importLocks.keys()) el.disabled = true;
    compositionPanel.update();
    livePads?.update();
  }
  function ownFocus() {
    const el = document.activeElement;
    restoreFocus =
      keyboard && [$("render"), $("cancel")].includes(el) ? $("render") : null;
  }
  function settleFocus() {
    const target = restoreFocus;
    restoreFocus = null;
    if (
      !disposed &&
      target &&
      !target.disabled &&
      (["BODY", "HTML"].includes(document.activeElement?.tagName) ||
        document.activeElement === target ||
        document.activeElement === $("cancel"))
    )
      target.focus({ focusVisible: true });
  }
  async function renderWav() {
    if (busy || reading || receiving || !preload.isReady()) return;
    let p;
    try {
      p = project();
    } catch (e) {
      fail(e);
      return;
    }
    if (!engine.arrangement && !window.confirm(c.previewExport)) return;
    const key = wavSnapshotKey(p);
    const programmeGain = engine.arrangement
      ? p.playback?.programmeGain
      : undefined;
    ownFocus();
    readyFile = null;
    $("result").hidden = true;
    setBusy(true);
    trackEvent("wav_render_started");
    try {
      const result = await renderPreparedAudio(
        preload,
        exporter,
        p,
        (progress) => {
          if (!disposed) {
            message(progress.phase);
            const bar = $("progress");
            progress.value === null
              ? bar.removeAttribute("value")
              : (bar.value = progress.value);
          }
        },
        null,
        { programmeGain },
      );
      if (disposed) return;
      if (wavSnapshotKey(project()) !== key) {
        message("wavChanged");
        return;
      }
      readyFile = new File(
        [result.blob],
        safeFilename(result.project.title, "wav"),
        { type: "audio/wav" },
      );
      readyKey = key;
      text($("filename"), readyFile.name);
      $("result").hidden = false;
      text(
        $("share").querySelector("span"),
        delivery.canShare(readyFile) ? c.share : c.shareDownload,
      );
      message("exportReady");
      trackEvent("export_succeeded");
    } catch (e) {
      if (!disposed) {
        fail(e);
        if (e.code !== "cancelled")
          trackEvent("export_failed", exportFailureCategory(e.code));
      }
    } finally {
      if (!disposed) {
        setBusy(false);
        settleFocus();
      }
    }
  }
  listen(document, "keydown", (event) => {
    keyboard = true;
    const form = event.target.closest(
      "input,textarea,select,[contenteditable=true]",
    );
    if (form || document.querySelector("dialog[open]")) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
      event.preventDefault();
      restoreHistory(event.shiftKey ? "redo" : "undo");
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (event.code === "Space" && !event.target.closest("button,a,summary")) {
      event.preventDefault();
      if (engine.transport.running) engine.pause();
      else void play();
      renderStatus();
    }
  });
  listen(document, "pointerdown", () => {
    keyboard = false;
    restoreFocus = null;
  });
  listen(document, "focusin", (event) => {
    if (
      restoreFocus &&
      ![restoreFocus, $("cancel")].includes(event.target) &&
      !["BODY", "HTML"].includes(event.target.tagName)
    )
      restoreFocus = null;
  });
  listen(root, "keydown", (event) => {
    const el = event.target.closest("[data-st-step]");
    if (
      !el ||
      ![
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Home",
        "End",
      ].includes(event.key)
    )
      return;
    event.preventDefault();
    const [role, s] = el.dataset.stStep.split(":");
    let row = STUDIO_ROLES.indexOf(role),
      step = Number(s);
    if (event.key === "ArrowLeft") step = Math.max(0, step - 1);
    if (event.key === "ArrowRight") step = Math.min(15, step + 1);
    if (event.key === "ArrowUp") row = Math.max(0, row - 1);
    if (event.key === "ArrowDown") row = Math.min(7, row + 1);
    if (event.key === "Home") step = 0;
    if (event.key === "End") step = 15;
    const next = root.querySelector(
      `[data-st-step="${STUDIO_ROLES[row]}:${step}"]`,
    );
    selectGridGroup(next.parentElement.dataset.stGroup);
    gridSteps.forEach((cell) => (cell.tabIndex = -1));
    next.tabIndex = 0;
    next.focus();
  });
  listen(root, "click", async (event) => {
    const jump = event.target.closest("a[data-st-jump]");
    if (
      jump &&
      !(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
    ) {
      const destination = document.getElementById(jump.hash.slice(1));
      if (destination) {
        event.preventDefault();
        destination.focus({ preventScroll: true });
        destination.scrollIntoView({ block: "start", behavior: "instant" });
      }
      return;
    }
    const target = event.target.closest("button");
    if (!target || target.disabled) return;
    if (target.dataset.stSelectGroup !== undefined) {
      selectGridGroup(target.dataset.stSelectGroup);
      return;
    }
    if (target.dataset.stStep) {
      const [role, step] = target.dataset.stStep.split(":");
      edit((p) => {
        const row = p.patterns.find((a) => a.id === p.activePattern).steps[
          role
        ];
        row[Number(step)] = row[Number(step)] ? 0 : 1;
      });
      return;
    }
    if (target.dataset.stPad) {
      return;
    }
    if (target.dataset.stMute || target.dataset.stSolo) {
      const field = target.dataset.stMute ? "mute" : "solo",
        role = target.dataset.stMute || target.dataset.stSolo;
      edit((p) => {
        const t = p.tracks.find((t) => t.role === role);
        t[field] = !t[field];
      });
      return;
    }
    if (target.dataset.stChainRemove !== undefined) {
      const index = Number(target.dataset.stChainRemove);
      edit((p) => {
        if (p.chain.length > 1) p.chain.splice(index, 1);
      });
      return;
    }
    try {
      switch (target.id) {
        case "st-play":
          await play();
          break;
        case "st-preload-retry": {
          const restore = document.activeElement === target;
          const job = preload.retry();
          observeContext();
          await job;
          if (!disposed && restore && document.activeElement === document.body)
            (preload.isReady() ? $("play") : target).focus({
              preventScroll: true,
            });
          break;
        }
        case "st-pause":
          engine.pause();
          renderStatus();
          break;
        case "st-stop":
          engine.rewind();
          renderStatus();
          break;
        case "st-demo":
          if (!confirmReplacement("demoConfirm")) break;
          engine.rewind();
          edit((p) => {
            delete p.song;
            Object.assign(p, demoProject($("demo-kind").value));
          }, false);
          activity.reset();
          $("title").value = current().title;
          break;
        case "st-clear":
          if (!confirmReplacement("clearConfirm")) break;
          edit((p) => {
            const a = p.patterns.find((a) => a.id === p.activePattern);
            a.steps = emptyPattern().steps;
            a.notes = Array(16).fill(null);
            a.kendhang = emptyKendhang();
            a.bassNotes = emptyBassNotes();
            a.guitarNotes = emptyGuitarNotes();
            if (p.loopScope === "pattern-v1") a.clips = [];
          });
          break;
        case "st-new":
        case "st-duplicate":
          edit((p) => {
            if (p.patterns.length >= MAX_PATTERNS)
              throw new ProjectError("limits");
            const id = nextPattern(p),
              a =
                target.id === "st-duplicate"
                  ? structuredClone(
                      p.patterns.find((a) => a.id === p.activePattern),
                    )
                  : {
                      ...emptyPattern(),
                      notes: Array(16).fill(null),
                      kendhang: emptyKendhang(),
                      bassNotes: emptyBassNotes(),
                      guitarNotes: emptyGuitarNotes(),
                      ...(p.loopScope === "pattern-v1" ? { clips: [] } : {}),
                    };
            a.id = id;
            a.name = id.toUpperCase();
            p.patterns.push(a);
            p.activePattern = id;
          });
          break;
        case "st-rename": {
          const name = cleanTitle($("pattern-name").value);
          edit((p) => {
            p.patterns.find((a) => a.id === p.activePattern).name = name;
          });
          break;
        }
        case "st-delete-pattern":
          if (current().patterns.length === 1) throw new ProjectError("limits");
          if (!confirmReplacement("deletePatternConfirm")) break;
          edit((p) => {
            if (p.patterns.length === 1) throw new ProjectError("limits");
            const id = p.activePattern;
            p.patterns = p.patterns.filter((a) => a.id !== id);
            p.activePattern = p.patterns[0].id;
            if (p.song)
              for (const section of p.song.sections) {
                section.patterns = section.patterns.filter(
                  (value) => value !== id,
                );
                if (!section.patterns.length)
                  section.patterns = [p.activePattern];
              }
            p.chain = p.chain.filter((a) => a !== id);
            if (!p.chain.length) p.chain = [p.activePattern];
          });
          break;
        case "st-add-chain":
          edit((p) => {
            if (p.chain.length >= MAX_CHAIN) throw new ProjectError("limits");
            p.chain.push(p.activePattern);
          });
          break;
        case "st-undo":
          restoreHistory("undo");
          break;
        case "st-redo":
          restoreHistory("redo");
          break;
        case "st-save":
          try {
            selectedSave = store.save(project(), {
              separate:
                draftIssue === "draftConflict" || draft.shouldSaveSeparate(),
            });
          } catch (error) {
            if (!draft.isSeparate) throw error;
            message(copySaveErrorCode(error.code || "invalidProject"), true, {
              besideSave: true,
            });
            $("project-status").scrollIntoView({ block: "center" });
            break;
          }
          readSaves();
          message("saved");
          trackEvent("project_saved");
          break;
        case "st-load":
        case "st-open-separate": {
          const id = selectedSave;
          const separate =
            target.id === "st-open-separate" ||
            draft.isSeparate ||
            isSeparateSave(id);
          let selected;
          try {
            selected = store.load(id);
          } catch (error) {
            readSaves();
            throw error;
          }
          if (
            !window.confirm(
              (separate ? errors.separateLoadConfirm : c.loadConfirm).replace(
                "{title}",
                () => savedLabel({ id, project: selected }, savedItems),
              ),
            )
          ) {
            message("loadCancelled");
            break;
          }
          await new Promise((resolve) => setTimeout(resolve, 0));
          if (disposed) return;
          let loaded;
          try {
            loaded = store.load(id, selected);
          } catch (error) {
            readSaves();
            throw error;
          }
          if (separate) {
            draft.openSeparate(loaded);
            showSeparate();
          }
          apply(loaded, true);
          break;
        }
        case "st-saved-delete": {
          const id = selectedSave,
            selected = store.load(id);
          if (id.startsWith("legacy")) throw new ProjectError("legacyOriginal");
          if (
            window.confirm(
              c.deleteConfirm.replace("{title}", () =>
                savedLabel({ id, project: selected }, savedItems),
              ),
            )
          ) {
            await new Promise((resolve) => setTimeout(resolve, 0));
            if (disposed) return;
            try {
              store.remove(id, selected);
            } catch (error) {
              readSaves();
              throw error;
            }
            selectedSave = "";
            readSaves();
            message("deleted");
          }
          break;
        }
        case "st-project-download": {
          const p = project();
          delivery.download(
            new Blob([serializeProject(p, studioCatalog)], {
              type: "application/json",
            }),
            safeFilename(p.title, "perkusi.json"),
          );
          message("projectDownloaded");
          break;
        }
        case "st-import":
          $("file").click();
          break;
        case "st-render":
          await renderWav();
          break;
        case "st-cancel":
          ownFocus();
          exporter.cancel();
          message("cancelling");
          break;
        case "st-wav-download":
          if (readyFile) {
            delivery.download(readyFile, readyFile.name);
            message("downloaded");
          }
          break;
        case "st-share":
          if (readyFile) message(await delivery.share(readyFile));
          break;
      }
    } catch (e) {
      if (!disposed) fail(e);
    }
  });
  listen(root, "input", (event) => {
    const el = event.target;
    if (el.id === "st-title") {
      try {
        edit((p) => (p.title = cleanTitle(el.value)), false);
      } catch {
        /* Incomplete field is validated before persistence/export. */
      }
      return;
    }
    if (el.id === "st-bpm") {
      const bpm = el.valueAsNumber;
      // Do not commit an empty or partial number while the user is typing.
      if (bpm >= Number(el.min) && bpm <= Number(el.max))
        edit((p) => (p.timing.bpm = bpm));
      return;
    }
    if (el.dataset.stVolume || el.dataset.stPan) {
      const field = el.dataset.stVolume ? "volume" : "pan",
        role = el.dataset.stVolume || el.dataset.stPan;
      edit(
        (p) =>
          (p.tracks.find((t) => t.role === role)[field] = Number(el.value)),
      );
    }
    if (el.id === "st-master")
      edit((p) => (p.master.volume = Number(el.value)));
    if (el.id === "st-swing") edit((p) => (p.timing.swing = Number(el.value)));
  });
  listen(root, "change", async (event) => {
    const el = event.target;
    if (reading && el.id !== "st-file") return;
    if (el.id === "st-kit") edit((p) => (p.pack.id = el.value));
    if (el.id === "st-demo-kind") {
      renderDemoShare();
      window.history.replaceState(
        { ...window.history.state, perkusiDemoSelection: el.value },
        "",
      );
    }
    if (el.id === "st-bpm") {
      if (el.valueAsNumber !== current().timing.bpm) {
        edit((p) => (p.timing.bpm = el.valueAsNumber));
        el.value = current().timing.bpm;
      }
    }
    if (el.id === "st-pattern")
      edit((p) => (p.activePattern = el.value), false);
    if (el.id === "st-quantize")
      edit((p) => (p.timing.quantize = el.checked), false);
    if (el.id === "st-chain-mode") {
      edit((p) => (p.playback = { mode: el.checked ? "chain" : "pattern" }));
    }
    if (el.id === "st-saved") {
      selectedSave = el.value;
      updateSaves();
    }
    if (el.id === "st-file") {
      const file = el.files?.[0];
      el.value = "";
      if (!file || busy || reading || receiving) return;
      restoreFocus =
        keyboard && document.activeElement === $("import") ? $("import") : null;
      reading = true;
      setBusy(false);
      message("loading");
      try {
        const valid = await readProjectFile(file, studioCatalog);
        if (
          !disposed &&
          (!history.past.length ||
            window.confirm(
              locale === "en"
                ? "Import this project? Your current draft will be replaced. Download it first if you want to keep it."
                : "Impor proyek ini? Draft saat ini akan diganti. Unduh dulu untuk menyimpannya.",
            ))
        )
          apply(valid, true);
      } catch (e) {
        if (!disposed) fail(e);
      } finally {
        reading = false;
        if (!disposed) {
          setBusy(false);
          sync();
          settleFocus();
        }
      }
    }
  });
  listen(document, "perkusi:locale", localize);
  listen(document, "visibilitychange", () => {
    if (document.hidden) {
      engine.pause();
      renderStatus();
    }
  });
  function dispose() {
    if (disposed) return;
    disposed = true;
    draft.close();
    preload.dispose();
    for (const timer of padTimers) clearTimeout(timer);
    padTimers.clear();
    importLocks.clear();
    cancelAnimationFrame(frame);
    life.abort();
    transfer.dispose();
    compositionPanel.dispose();
    livePads?.dispose();
    exporter.dispose();
    delivery.dispose();
    readyFile = null;
    void engine.dispose({ immediate: true });
  }
  listen(window, "pagehide", dispose);
  function tick(time) {
    if (disposed) return;
    if (time - lastFrame > 60) {
      lastFrame = time;
      renderStatus();
    }
    frame = requestAnimationFrame(tick);
  }
  const songPanel = initSongPanel(root, {
    current,
    edit,
    engine,
    async playSection(beat) {
      engine.rewind();
      engine.transport.position = beat;
      const intent = engine.operation;
      const score = current();
      try {
        const resumed = engine.ensureContext().resume();
        await Promise.all([
          resumed,
          preload.isReady() ? null : preload.start(),
        ]);
        if (!disposed && intent === engine.operation && score === current())
          await play();
      } catch (error) {
        if (!disposed && intent === engine.operation) fail(error);
      }
    },
    locked: () => busy || reading || receiving || disposed,
  });
  const compositionPanel = initCompositionPanel({
    kendhangNotices,
    bassNotices,
    guitarNotices: studioGuitarNotices,
    root,
    current,
    edit,
    engine,
    locked: () => busy || reading || receiving || disposed,
  });
  livePads = initLivePads({
    root,
    playDrum: pad,
    playInstrument: instrumentPad,
    locked: () => busy || reading || receiving || disposed,
    padLocked: () => false,
    onError: () => {
      engine.error = "audio-start";
      renderStatus();
    },
  });
  for (const kind of ["kit", "demo-kind"]) {
    $(kind).replaceChildren(
      ...(kind === "kit"
        ? studioCatalog.kits.map((kit) => kit.id)
        : studioDemos
      ).map((id) => new Option(id, id)),
    );
  }
  const rememberedDemo = window.history.state?.perkusiDemoSelection;
  $("demo-kind").value =
    requestedDemo ??
    (studioDemos.includes(rememberedDemo) ? rememberedDemo : "fusion");
  const initialControls = root.querySelectorAll(
    "button:disabled,input:disabled,select:disabled",
  );
  localize();
  readSaves();
  const transfer = initModeTransfer({
    root,
    mode: "studio",
    beforeNavigate: async () => {
      engine.pause();
      await new Promise((resolve) => setTimeout(resolve, 8));
    },
    current: project,
    async beforeReceive() {
      let source;
      try {
        source = await draft.open();
      } catch (error) {
        draftFailed(error);
      }
      if (disposed) return;
      if (requestedDemo) {
        const project = demoProject(requestedDemo);
        try {
          draft.openSeparate(project, { demo: true });
          showSeparate();
          const url = new URL(location.href);
          url.searchParams.delete("demo");
          window.history.replaceState(
            { ...window.history.state, perkusiDemoSelection: requestedDemo },
            "",
            url,
          );
        } catch {
          draftFailed(new ProjectError("draftAutosaveUnavailable"));
        }
        apply(project);
        return;
      }
      try {
        const separate = draft.readSeparate();
        if (separate) showSeparate();
        const project = separate || store.readDraft(source);
        if (project) apply(project);
      } catch {
        draftAllowed = false;
        draftNotice.show("draftAutosaveUnavailable");
        message("recoveryError", true);
      }
    },
    onReceiving(value) {
      receiving = value;
      if (initializing && !value) {
        initializing = false;
        initialControls.forEach((el) => (el.disabled = false));
      }
      $("title").disabled = value;
      sync();
      if (!value && !disposed) root.dataset.ready = "true";
    },
    apply: (p) => {
      const wasSeparate = draft.isSeparate;
      draft.adopt();
      if (wasSeparate) draftNotice.hide();
      if (!draftIssue) draftAllowed = true;
      apply(p);
    },
    delivery,
    locked: () => busy || reading || receiving || disposed,
  });
  renderPreload();
  void transfer.ready.then(() => {
    if (!disposed) startPreload();
  });
  trackEvent("studio_open");
  frame = requestAnimationFrame(tick);
  // Only development/native QA can access the owner; production has no app hook.
  if (import.meta.env.DEV)
    window.perkusiStudio = {
      engine,
      exporter,
      history,
      project,
      store,
      dispose,
      preload,
    };
  return dispose;
}
