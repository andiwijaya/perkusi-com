import { projectReadLimit, ProjectError } from "./schema.js";

export function withDraftLock(key, work, locks = globalThis.navigator?.locks) {
  return locks ? locks.request(`${key}.write`, work) : work();
}

function sameDraft(a, b) {
  return a?.key === b?.key && a?.raw === b?.raw;
}

function readPending(storage, key, catalog) {
  const text = storage.getItem(key);
  if (!text || text.length > 4 * projectReadLimit(catalog) + 1024) return null;
  try {
    const pending = JSON.parse(text);
    return typeof pending?.raw === "string" && pending.raw.length > 0
      ? pending
      : null;
  } catch {
    return null;
  }
}

// Write each tab's pending edit before the tab can leave. Only its owner can
// update the slot, and a new tab only recovers slots with no live owner.
export function createDraftSession(store, onError) {
  const key = store.keys.draft;
  const prefix = `${key}.pending.`;
  const separateKey = `${key}.copy`;
  let slot;
  let stopped = false;
  let release = () => {};
  let source;
  let queued = false;
  let locks;
  let separate = false;

  // The storage cache of another renderer may lag behind a Web Lock grant.
  // While holding the write lock, also check the live revisions that were
  // present when this editor opened. Only an opaque nonce is exposed. Each
  // writer holds at most one revision until its next write or tab closure.
  const revisionPrefix = `${key}.revision.`;
  let knownRevisions = new Set();
  let releaseRevision = () => {};
  async function liveRevisions() {
    const { held } = await locks.query();
    return held
      .map((lock) => lock.name)
      .filter((name) => name.startsWith(revisionPrefix));
  }
  async function commit(storage) {
    const changed = (await liveRevisions()).some(
      (name) => !knownRevisions.has(name),
    );
    const revision = revisionPrefix + globalThis.crypto.randomUUID();
    return new Promise((resolve, reject) => {
      void locks
        .request(revision, async () => {
          queued = false;
          if (stopped) return resolve();
          const pending = readPending(storage, slot, store.catalog);
          if (!pending) return resolve();
          if (changed || !sameDraft(store.draftSnapshot(), pending.source)) {
            storage.removeItem(slot);
            throw new ProjectError("draftConflict");
          }
          storage.setItem(key, pending.raw);
          source = { key, raw: pending.raw };
          storage.removeItem(slot);
          releaseRevision();
          knownRevisions.add(revision);
          const lifetime = new Promise((releaseLock) => {
            releaseRevision = () => {
              knownRevisions.delete(revision);
              releaseLock();
            };
          });
          resolve();
          await lifetime;
        })
        .catch(reject);
    });
  }

  // A visit owns its copy, even if another history entry opens the same demo.
  // Keep the token out of public URLs. Older copies have no history token.
  let visit;
  const copyKey = (id) => (id ? `${separateKey}.${id}` : separateKey);
  function setSeparateMode(enabled, id) {
    const url = new URL(globalThis.location.href);
    if (enabled) url.searchParams.set("draft", "copy");
    else url.searchParams.delete("draft");
    const state = { ...globalThis.history.state };
    if (id) state.perkusiDemoCopy = id;
    else delete state.perkusiDemoCopy;
    globalThis.history.replaceState(state, "", url);
    visit = id;
    separate = enabled;
  }

  function readSeparate() {
    if (new URL(globalThis.location.href).searchParams.get("draft") !== "copy")
      return null;
    const id = globalThis.history.state?.perkusiDemoCopy;
    if (
      id !== undefined &&
      (typeof id !== "string" || !/^[a-f0-9-]{36}$/.test(id))
    )
      throw new ProjectError("storageUnavailable");
    const project = store.readDraft({
      raw: globalThis.sessionStorage.getItem(copyKey(id)),
    });
    // Never silently fall back to the shared draft if a visit lost its copy.
    if (id && !project) throw new ProjectError("storageUnavailable");
    visit = id;
    if (project) separate = true;
    else setSeparateMode(false);
    return project;
  }

  async function recoverPending() {
    const storage = store.storage();
    const slots = Array.from({ length: storage.length }, (_, i) =>
      storage.key(i),
    ).filter((name) => name?.startsWith(prefix) && name !== slot);
    for (const name of slots) {
      await locks.request(name, { ifAvailable: true }, (owner) => {
        if (!owner) return;
        const pending = readPending(storage, name, store.catalog);
        if (pending && sameDraft(store.draftSnapshot(), pending.source)) {
          let project;
          try {
            project = store.readDraft({ raw: pending.raw });
          } catch {
            // A damaged pending slot cannot replace the active draft.
          }
          if (project) storage.setItem(key, store.draftText(project));
        }
        storage.removeItem(name);
      });
    }
    return store.draftSnapshot();
  }

  async function open() {
    locks = globalThis.navigator?.locks;
    if (!locks?.query) throw new ProjectError("draftAutosaveUnavailable");
    slot = prefix + globalThis.crypto.randomUUID();
    const lifetime = new Promise((resolve) => (release = resolve));
    return new Promise((resolve, reject) => {
      void locks
        .request(slot, async () => {
          if (stopped) return resolve(null);
          source = await withDraftLock(
            key,
            async () => {
              knownRevisions = new Set(await liveRevisions());
              return recoverPending();
            },
            locks,
          );
          resolve(source);
          await lifetime;
        })
        .catch(reject);
    });
  }

  function save(project) {
    if (stopped) return;
    try {
      const raw = store.draftText(project);
      if (separate) {
        globalThis.sessionStorage.setItem(copyKey(visit), raw);
        return;
      }
      if (!source) throw new ProjectError("storageUnavailable");
      const storage = store.storage();
      if (!sameDraft(store.draftSnapshot(), source))
        throw new ProjectError("draftConflict");
      if (sameDraft(source, { key, raw })) {
        // An Undo back to the saved version cancels any queued edit.
        storage.removeItem(slot);
        return;
      }
      storage.setItem(slot, JSON.stringify({ source, raw }));
      if (queued) return;
      queued = true;
      void withDraftLock(key, () => commit(storage), locks).catch((error) => {
        queued = false;
        if (!stopped) onError(error);
      });
    } catch (error) {
      if (!stopped) onError(error);
    }
  }

  return {
    open,
    save,
    readSeparate,
    get isSeparate() {
      return separate;
    },
    openSeparate(project, { demo = false } = {}) {
      try {
        const id = demo ? globalThis.crypto.randomUUID() : visit;
        globalThis.sessionStorage.setItem(
          copyKey(id),
          store.draftText(project),
        );
        setSeparateMode(true, id);
      } catch {
        throw new ProjectError("storageUnavailable");
      }
    },
    leaveSeparate() {
      setSeparateMode(false);
    },
    shouldSaveSeparate() {
      if (separate) return true;
      try {
        return !!source && !sameDraft(store.draftSnapshot(), source);
      } catch {
        return false;
      }
    },
    // Transfer delivery uses the same write lock while installing its draft.
    adopt() {
      if (source) source = store.draftSnapshot();
      if (separate) setSeparateMode(false);
    },
    close() {
      stopped = true;
      releaseRevision();
      release();
    },
  };
}
