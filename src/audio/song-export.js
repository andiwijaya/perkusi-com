import { arrangementGain } from "./score-level.js";
import { songChain } from "../project/studio-song.js";
import { mixedStudioView } from "../project/composition-model.js";
import { ProjectError } from "../project/schema.js";
import {
  arrangementEvents,
  createTrackMixer,
  scheduleShot,
} from "./sequencing.js";
import { disconnectVoice } from "./voice.js";
import { programmeSample } from "./programme-output.js";
import { throwIfCancelled, wavHeader, wavWithCredits } from "./wav.js";

// Each four-bar block reconstructs the preceding two whole bars in the native
// graph. These cover the longest Studio one-shot at 180 BPM and align the
// original two-bar loops at 96 BPM. Only the new frames enter the file.
export async function renderStudioSong(
  project,
  { engine, playback, extensions, stageFactory, gain, progress, signal },
) {
  const chain = songChain(project),
    used = new Set(chain);
  const score = {
    ...project,
    chain,
    patterns: project.patterns.filter((p) => used.has(p.id)),
  };
  const roles = score.tracks
    .filter((t) => score.patterns.some((p) => p.steps[t.role].some(Boolean)))
    .map((t) => t.role);
  const kitBank = engine.variants
    .get("kick")
    .get(engine.selectedVariant.get("kick")).bank;
  const ctx = engine.ensureContext();
  progress({ phase: "loading", value: 0 });
  await Promise.all([
    playback.banks.load(score, ctx, signal),
    ...roles.map(async (id) => {
      await kitBank.load(id, ctx);
      if (!kitBank.verifyRetained(id)) throw new ProjectError("assetFailed");
    }),
  ]);
  throwIfCancelled(signal);
  const level = gain ?? arrangementGain(score, kitBank, playback.banks);
  const rate = 48000,
    barSeconds = 240 / project.timing.bpm;
  const frameAt = (bar) => Math.round(bar * barSeconds * rate);
  const frames = frameAt(chain.length);
  const parts = [wavHeader(frames, rate, 2, true).data];
  let audible = false;
  for (let bar = 0; bar < chain.length; bar += 4) {
    throwIfCancelled(signal);
    const first = Math.max(0, bar - 2),
      end = Math.min(bar + 4, chain.length);
    const origin = Math.floor(first * barSeconds * rate);
    const offset = first * barSeconds - origin / rate;
    const context = new OfflineAudioContext(2, frameAt(end) - origin, rate);
    const local = { ...score, chain: chain.slice(first, end) };
    const master = context.createGain();
    master.gain.value = project.master.volume;
    const stage = stageFactory(context, master);
    stage.output.connect(context.destination);
    const mix = createTrackMixer(
      context,
      master,
      mixedStudioView(local, local.chain[0]).tracks,
    );
    mix.update(mixedStudioView(local, local.chain[0]).tracks, 0, true);
    const voices = [],
      last = new Map(),
      extras = { banks: playback.banks };
    try {
      for (const e of arrangementEvents(local)) {
        const voice = scheduleShot(
          context,
          mix,
          kitBank.get(e.role),
          offset + e.when,
          e.velocity,
          last.get(e.role),
        );
        last.set(e.role, voice);
        voices.push(voice);
      }
      extensions.schedule(context, master, local, extras, voices, mix, offset);
      if (end === chain.length) {
        const finish = (frames - origin) / rate;
        master.gain.setValueAtTime(project.master.volume, finish - 0.004);
        master.gain.linearRampToValueAtTime(0, finish);
      }
      const pcm = await context.startRendering();
      throwIfCancelled(signal);
      const left = pcm.getChannelData(0),
        right = pcm.getChannelData(1);
      const from = frameAt(bar) - origin,
        samples = frameAt(end) - frameAt(bar);
      const data = new DataView(new ArrayBuffer(samples * 4));
      for (let i = 0; i < samples; i++) {
        const l = Math.round(programmeSample(left[from + i] * level) * 32767);
        const r = Math.round(programmeSample(right[from + i] * level) * 32767);
        data.setInt16(i * 4, l, true);
        data.setInt16(i * 4 + 2, r, true);
        if (l || r) audible = true;
      }
      parts.push(new Blob([data]));
    } finally {
      for (const v of voices) disconnectVoice(v);
      extras.mixer?.dispose();
      mix.dispose();
      stage.dispose();
      master.disconnect();
    }
    progress({ phase: "encoding", value: end / chain.length });
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  throwIfCancelled(signal);
  if (!audible) throw new ProjectError("emptyMix");
  const blob = await wavWithCredits(
    new Blob(parts, { type: "audio/wav" }),
    extensions.credits(project),
  );
  throwIfCancelled(signal);
  return {
    blob,
    project,
    frames,
    channels: 2,
    sampleRate: rate,
    seconds: frames / rate,
  };
}
