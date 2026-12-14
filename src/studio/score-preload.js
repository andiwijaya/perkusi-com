import { initialScoreGain } from "../audio/score-level.js";
// Prepare the sounding score. Individual pads share these banks and may load
// other notes on demand. A stale completion may populate the cache but never
// reports readiness on behalf of a newer score.
export function createScorePreload(engine, playback, onChange) {
  let jobs = [],
    generation = 0,
    state = "waiting",
    enabled = false,
    disposed = false;
  let context, pending;
  const ready = () => jobs.filter(([bank, id]) => bank.get(id).buffer).length;
  const snapshot = () => ({ state, ready: ready(), total: jobs.length });
  function load() {
    const token = ++generation;
    state = "loading";
    try {
      context = engine.ensureContext();
    } catch {
      state = "error";
      onChange();
      return Promise.resolve();
    }
    const selected = jobs;
    const task = Promise.all(
      selected.map(async ([bank, id]) => {
        await bank.load(id, context);
        if (!bank.verifyRetained(id)) throw Error("assetFailed");
        if (token === generation) onChange();
      }),
    )
      .then(
        () => {
          if (token === generation) state = "ready";
        },
        () => {
          if (token === generation) state = "error";
        },
      )
      .finally(() => {
        if (token === generation) onChange();
      });
    pending = task;
    onChange();
    return task;
  }
  return {
    snapshot,
    hasSounds: () => jobs.length > 0,
    isReady: () => state === "ready" && context?.state !== "closed",
    select(project) {
      const ids = new Set(
        engine.arrangement ? playback.project.chain : [project.activePattern],
      );
      const patterns = project.patterns.filter((p) => ids.has(p.id));
      const roles = project.tracks
        .filter((t) => patterns.some((p) => p.steps[t.role].some(Boolean)))
        .map((t) => t.role);
      engine.sequenceRoles = new Set(roles);
      const next = [
        ...roles.map((id) => [
          engine.variants.get(id).get(engine.selectedVariant.get(id)).bank,
          id,
        ]),
        ...playback.banks.selection({ ...project, patterns }),
      ];
      if (
        jobs.length === next.length &&
        next.every(([bank, id], i) => jobs[i][0] === bank && jobs[i][1] === id)
      )
        return;
      jobs = next;
      if (enabled && !disposed) void load();
    },
    start() {
      if (disposed) return Promise.resolve();
      enabled = true;
      return state === "loading" ? pending : load();
    },
    retry: load,
    invalidate() {
      if (context?.state === "closed" && !disposed) {
        ++generation;
        state = "paused";
        onChange();
      }
    },
    releaseIdle() {
      const active = new Set([...engine.voices].map((v) => v.source.buffer));
      const needed = new Set(jobs.map(([bank]) => bank));
      let released = false;
      for (const bank of engine.banks) {
        const entries = [...bank.entries.values()];
        if (
          needed.has(bank) ||
          !entries.some((e) => e.buffer) ||
          entries.some((e) => active.has(e.buffer))
        )
          continue;
        bank.evictCache();
        released = true;
      }
      return released;
    },
    initialGain() {
      return initialScoreGain(jobs);
    },
    dispose() {
      disposed = true;
      ++generation;
    },
  };
}
