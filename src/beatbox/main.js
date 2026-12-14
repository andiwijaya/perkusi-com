import { initModeTransfer } from "../project/mode-transfer.js";
import "../project/mode-transfer.css";
import { AudioEngine } from "../audio/engine.js";
import { characterDefinitions } from "../characters/characters.js";
import {
  originalGroovePack,
  originalCatalog,
  originalGrooveSelectionPack,
} from "./pack.js";
import { beatboxMessages } from "./messages.js";
import { initFocusVisibility } from "./focus-visibility.js";
import { trackEvent, createMusicActivity } from "../analytics.js";
import { createPlaybackMilestones } from "./playback-milestones.js";
import { createBeatboxOutputStage } from "./output-stage.js";
import { prepareBumiBuffer } from "./bumi-presence.js";
import "../characters/characters.css";
import "./style.css";
import "../project/style.css";
import { OfflineWavExporter } from "../audio/exporter.js";
import { initProjectControls } from "../project/controller.js";
import {
  createBeatboxPreload,
  beatboxPreloadCopy,
  beatboxPreloadText,
} from "./preload.js";

export function initBeatbox() {
  trackEvent("playground_open");
  const activity = createMusicActivity(trackEvent);
  const observePlayback = createPlaybackMilestones(
    trackEvent,
    activity.sounding,
  );
  let lastError = "";
  const engine = new AudioEngine(originalGroovePack(1), {
    variantPacks: [originalGroovePack(2)],
    contextFactory: () =>
      new AudioContext({ latencyHint: "interactive", sampleRate: 48000 }),
    preserveLoadingOnPause: true,
    preserveLoadingOnSelection: true,
    outputStageFactory: createBeatboxOutputStage,
    bankOptions: { prepareBuffer: prepareBumiBuffer },
  });
  const roles = characterDefinitions.map((c) => c.role);
  roles.forEach((id) => engine.setLayer(id, false));
  const root = document.querySelector(".beatbox-page");
  const disposeFocusVisibility = initFocusVisibility(root);
  let copy,
    disposed = false,
    frame,
    lastRender = 0;
  let preload, observedContext, preloadFrame, preloadStartFrame;
  const text = (el, value) => {
    if (el.textContent !== value) el.textContent = value;
  };
  const announce = (value) =>
    text(document.querySelector("#bb-announcement"), value);
  function localize() {
    copy = beatboxMessages[document.documentElement.lang] || beatboxMessages.id;
    root
      .querySelectorAll("[data-bb-copy]")
      .forEach((el) => text(el, copy[el.dataset.bbCopy]));
    for (const c of characterDefinitions) {
      text(
        root.querySelector(`[data-role-label="${c.role}"]`),
        copy.roles[c.role],
      );
      root
        .querySelector(`[data-variant-group="${c.role}"]`)
        .setAttribute("aria-label", `${copy.variantLabel} — ${c.name}`);
      root
        .querySelectorAll(`[data-variant-role="${c.role}"]`)
        .forEach((el) =>
          el.setAttribute(
            "aria-label",
            `${c.name} — ${copy.variant} ${el.dataset.variant === "1" ? "A" : "B"}`,
          ),
        );
      text(root.querySelector(`[data-retry="${c.role}"]`), copy.retry);
    }
    root.querySelector(".bb-stage").setAttribute("aria-label", copy.stageLabel);
    root
      .querySelector(".bb-transport")
      .setAttribute("aria-label", copy.transport);
    document
      .querySelector("#bb-volume")
      .setAttribute("aria-label", copy.volume);
    for (const id of ["pause", "reset", "demo"])
      text(document.querySelector("#bb-" + id), copy[id]);
    render();
  }
  let projects, canonicalOrigin;
  function observeContext() {
    if (observedContext === engine.context) return;
    observedContext?.removeEventListener("statechange", contextStateChanged);
    observedContext = engine.context;
    observedContext?.addEventListener("statechange", contextStateChanged);
  }
  function contextStateChanged() {
    if (observedContext?.state !== "running") preload.invalidate();
  }
  preload = createBeatboxPreload(engine, render);
  engine.padReadiness = () => preload.isReady();
  function renderPreload(blocked) {
    observeContext();
    const locale = document.documentElement.lang === "en" ? "en" : "id",
      t = beatboxPreloadCopy[locale],
      view = preload.snapshot(),
      card = root.querySelector("#bb-preload");
    if (preload.isReady() && engine.error === "context-closed")
      engine.error = null;
    card.dataset.state = view.state;
    card.setAttribute("aria-label", t.label);
    text(
      root.querySelector("#bb-preload-status"),
      beatboxPreloadText(locale, view),
    );
    const progress = root.querySelector("#bb-preload-progress");
    progress.max = view.total;
    progress.value = view.ready;
    progress.setAttribute("aria-label", t.label);
    const retry = root.querySelector("#bb-preload-retry");
    retry.hidden = !["error", "paused"].includes(view.state);
    retry.disabled = blocked || !!projects?.snapshot().busy;
    text(retry, view.state === "paused" ? t.continue : t.retry);
    root.dataset.audioReady = String(preload.isReady());
  }
  function render() {
    if (disposed) return;
    projects?.render();
    renderPreload(!!projects?.snapshot().loading);
    const s = engine.snapshot(),
      blocked = !!projects?.snapshot().loading;
    for (const c of characterDefinitions) {
      const state = s.stems[c.role],
        el = root.querySelector(`[data-role="${c.role}"]`);
      const pending = state.pendingAt !== null;
      el.dataset.state =
        state.state === "error"
          ? "error"
          : state.state === "loading"
            ? "loading"
            : state.active
              ? "active"
              : "idle";
      el.dataset.active = String(state.active);
      el.dataset.selected = String(state.enabled);
      el.dataset.pending = String(pending);
      el.setAttribute("aria-pressed", String(state.enabled));
      let label = state.active
        ? copy.active
        : state.enabled
          ? copy.selected
          : copy.off;
      if (pending)
        label = !state.enabled
          ? copy.pendingOff
          : !state.active
            ? copy.pendingOn
            : copy.pendingVariant;
      if (state.state === "loading") {
        const progress = state.progress;
        label =
          progress?.phase === "queued"
            ? copy.queued
            : progress?.phase === "headers"
              ? copy.connecting
              : progress?.phase === "decoding"
                ? copy.decoding
                : progress?.phase === "body"
                  ? `${copy.downloading} ${progress.total ? Math.min(100, Math.floor((progress.loaded / progress.total) * 10) * 10) + "%" : Math.ceil(progress.loaded / 1024) + " " + copy.kbReceived}`
                  : copy.loading;
        if (state.active) label += " " + copy.oldStillPlays;
      }
      if (state.state === "error")
        label =
          state.error === "body-stalled" || state.error === "headers-timeout"
            ? copy.downloadStalled
            : state.error === "decode-timeout"
              ? copy.decodeFailed
              : state.error === "total-timeout" ||
                  state.error === "queue-timeout"
                ? copy.loadDeadline
                : copy.assetError;
      if (state.active && state.variant !== state.appliedVariant)
        label += ` ${copy.current} ${state.appliedVariant === 1 ? "A" : "B"}. ${copy.chosen} ${state.variant === 1 ? "A" : "B"}.`;
      if (state.state === "error" && state.active)
        label += " " + copy.oldStillPlays;
      text(root.querySelector(`[data-role-status="${c.role}"]`), label);
      el.setAttribute(
        "aria-label",
        `${c.name} — ${copy.roles[c.role]}. ${label}`,
      );
      root.querySelector(`[data-retry="${c.role}"]`).hidden =
        !preload.isReady() || !state.enabled || state.state !== "error";
      root
        .querySelectorAll(`[data-variant-role="${c.role}"]`)
        .forEach((button) =>
          button.setAttribute(
            "aria-pressed",
            String(Number(button.dataset.variant) === state.variant),
          ),
        );
      const asset = originalCatalog.assets.find(
        (a) =>
          a.role === c.role &&
          a.variant === (state.appliedVariant || state.variant),
      );
      const beat = ((s.beat % 8) + 8) % 8;
      const events = asset?.events || [];
      const distances = events.map(
        (event) =>
          (((beat - (typeof event === "number" ? event : event.beat)) % 8) +
            8) %
          8,
      );
      const pulse =
        state.active && distances.length
          ? Math.max(0, 1 - Math.min(...distances) / 0.28)
          : 0;
      el.style.setProperty("--pulse", String(pulse));
    }
    const active = Object.values(s.stems).filter((stem) => stem.active).length;
    observePlayback(s);
    const errorState =
      s.status === "error"
        ? "audio"
        : Object.values(s.stems)
            .filter((stem) => stem.state === "error")
            .map((stem) => stem.error)
            .join("|");
    if (errorState && errorState !== lastError) trackEvent("audio_error");
    lastError = errorState;
    const selected = Object.values(s.stems).filter((stem) => stem.enabled),
      loading = selected.filter((stem) => stem.state === "loading").length,
      failed = selected.filter((stem) => stem.state === "error").length;
    const status = !preload.isReady()
      ? beatboxPreloadText(
          document.documentElement.lang === "en" ? "en" : "id",
          preload.snapshot(),
        )
      : s.status === "loading"
        ? `${copy.waiting} ${selected.filter((stem) => stem.state === "ready").length}/${selected.length} ${copy.loadingProgress}`
        : s.status === "playing"
          ? `${active} ${copy.playing}${loading ? "; " + loading + " " + copy.stillLoading : ""}${failed ? "; " + failed + " " + copy.partial : ""}`
          : s.status === "ready" && selected.length
            ? copy.selectedReady
            : copy[s.status] ||
              (s.status === "error"
                ? typeof window.AudioContext === "function"
                  ? copy.audioError
                  : copy.audioUnsupported
                : copy.idle);
    text(document.querySelector("#bb-status"), status);
    text(
      document.querySelector("[data-play-label]"),
      s.status === "idle" ? copy.start : copy.play,
    );
    document.querySelector("#bb-play").disabled =
      blocked ||
      !preload.isReady() ||
      s.status === "loading" ||
      s.status === "playing";
    root
      .querySelectorAll(
        ".bb-cast button,#bb-pause,#bb-reset,#bb-demo,#bb-volume",
      )
      .forEach((el) => (el.disabled = blocked));
    root
      .querySelectorAll("[data-role],#bb-demo")
      .forEach((el) => (el.disabled = blocked || !preload.isReady()));
    text(
      document.querySelector("#bb-position"),
      `${copy.bar} ${Math.floor(s.beat / 4) + 1} · ${copy.beat} ${Math.floor(s.beat % 4) + 1}`,
    );
    root
      .querySelectorAll(".bb-beats i")
      .forEach((dot, i) =>
        dot.classList.toggle(
          "is-current",
          s.status === "playing" && i === Math.floor(s.beat % 4),
        ),
      );
    root
      .querySelector(".bb-bar-track i")
      .style.setProperty("--bar-progress", String((s.beat % 4) / 4));
  }
  const run = (action) => {
    if (disposed || projects?.snapshot().loading) return;
    try {
      const pending = action();
      projects?.update();
      render();
      Promise.resolve(pending).then(render, () => {
        announce(copy.audioError);
        render();
      });
    } catch {
      announce(copy.audioError);
      render();
    }
  };
  const runAudio = (action) => {
    if (preload.isReady()) run(action);
  };
  function play() {
    if (!roles.some((id) => engine.enabled.get(id)))
      engine.setLayer("kick", true);
    return engine.play();
  }
  function toggle(id) {
    activity.edited();
    engine.setLayer(id, !engine.enabled.get(id));
    if (engine.enabled.get(id) && !engine.transport.running)
      return engine.play();
  }
  root
    .querySelectorAll("button:disabled,input:disabled")
    .forEach((el) => (el.disabled = false));
  root
    .querySelectorAll("[data-role]")
    .forEach((el) =>
      el.addEventListener("click", () =>
        runAudio(() => toggle(el.dataset.role)),
      ),
    );
  root.querySelectorAll("[data-variant-role]").forEach((el) =>
    el.addEventListener("click", () =>
      run(() => {
        const role = el.dataset.variantRole;
        const variant = Number(el.dataset.variant);
        if (
          el.getAttribute("aria-pressed") !== "true" &&
          engine.enabled.get(role)
        )
          activity.edited();
        return engine.setVariation(role, variant);
      }),
    ),
  );
  root
    .querySelectorAll("[data-retry]")
    .forEach((el) =>
      el.addEventListener("click", () =>
        runAudio(() => engine.retry(el.dataset.retry)),
      ),
    );
  document
    .querySelector("#bb-play")
    .addEventListener("click", () => runAudio(play));
  document
    .querySelector("#bb-pause")
    .addEventListener("click", () => run(() => engine.pause()));
  document.querySelector("#bb-reset").addEventListener("click", () =>
    run(() => {
      if (
        !window.confirm(
          copy.resetConfirm.replace("{title}", () => projects.current().title),
        )
      ) {
        announce(copy.resetCancelled);
        return;
      }
      activity.reset();
      engine.reset();
      announce(copy.resetAnnouncement);
    }),
  );
  document.querySelector("#bb-demo").addEventListener("click", () =>
    runAudio(() => {
      const groove = ["kick", "hat", "vocal-bass"];
      const active = roles.filter((id) => engine.enabled.get(id));
      if (
        active.length &&
        roles.some((id) => active.includes(id) !== groove.includes(id)) &&
        !window.confirm(copy.demoConfirm)
      )
        return;
      activity.reset();
      roles.forEach((id) => engine.setLayer(id, groove.includes(id)));
      announce(copy.demoAnnouncement);
      return engine.play();
    }),
  );
  document.querySelector("#bb-volume").addEventListener("input", (event) => {
    engine.setVolume(Number(event.target.value));
    projects?.update();
  });
  document.addEventListener("keydown", (event) => {
    if (
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      event.repeat ||
      document.querySelector("dialog[open]") ||
      /INPUT|TEXTAREA|SELECT/.test(event.target.tagName) ||
      event.target.isContentEditable
    )
      return;
    const id = roles[Number(event.key) - 1];
    if (id) {
      event.preventDefault();
      runAudio(() => toggle(id));
    }
  });
  document.addEventListener("perkusi:locale", localize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) run(() => engine.suspend());
  });
  function dispose() {
    disposed = true;
    preload.dispose();
    cancelAnimationFrame(preloadFrame);
    cancelAnimationFrame(preloadStartFrame);
    observedContext?.removeEventListener("statechange", contextStateChanged);
    transfer?.dispose();
    canonicalOrigin?.dispose();
    projects?.dispose();
    disposeFocusVisibility();
    cancelAnimationFrame(frame);
    engine.dispose({ immediate: true });
  }
  window.addEventListener("pagehide", dispose);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted && disposed) location.reload();
  });
  if (navigator.hardwareConcurrency <= 2) root.classList.add("motion-lite");
  function animate(now) {
    if (disposed) return;
    if (now - lastRender > 75) {
      render();
      lastRender = now;
    }
    frame = requestAnimationFrame(animate);
  }
  localize();
  projects = initProjectControls({
    engine,
    catalog: originalCatalog,
    onChange: render,
    onApply: activity.reset,
    trackEvent,
    audioReady: () => preload.isReady(),
    exporter: new OfflineWavExporter({
      catalog: originalCatalog,
      packForSelection: originalGrooveSelectionPack,
      prepareBuffer: prepareBumiBuffer,
      outputStageFactory: createBeatboxOutputStage,
      retainedBytes: () =>
        Math.max(
          engine.cacheBounds().bytes,
          originalCatalog.assets.length *
            5 *
            (engine.context?.sampleRate || 48000) *
            4,
        ),
    }),
  });
  const transfer = initModeTransfer({
    root,
    mode: "beatbox",
    beforeNavigate: async () => {
      engine.pause();
      await new Promise((resolve) => setTimeout(resolve, 8));
    },
    current: () => projects.current(),
    beforeReceive: () => projects.ready,
    onReceiving: (value) => {
      projects.setReceiving(value);
      render();
    },
    apply: (p) => projects.applyTransferred(p),
    delivery: projects.delivery,
    locked: () => {
      const s = projects.snapshot();
      return s.busy || s.loading || s.sharing;
    },
  });
  const originId = new URL(location.href).searchParams.get("canonicalOrigin");
  if (originId)
    void import("./canonical-origin.js").then(
      ({ attachCanonicalBeatboxOrigin }) => {
        if (!disposed)
          canonicalOrigin = attachCanonicalBeatboxOrigin({
            root,
            id: originId,
          });
      },
    );
  root.querySelector("#bb-preload-retry").addEventListener("click", () => {
    if (projects.snapshot().loading || projects.snapshot().busy) return;
    void preload.retry();
    observeContext();
  });
  render();
  preloadFrame = requestAnimationFrame(() => {
    preloadStartFrame = requestAnimationFrame(() => {
      void Promise.resolve(projects.ready)
        .then(() => {
          if (!disposed) return preload.start();
        })
        .catch(() => {});
    });
  });
  frame = requestAnimationFrame(animate);
  if (["localhost", "127.0.0.1"].includes(location.hostname))
    window.perkusiBeatbox = {
      engine,
      preload,
      projects,
      catalog: originalCatalog,
      render,
      dispose,
    };
}
