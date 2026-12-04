import { cleanTitle, ProjectError } from "./schema.js";

export const SONG_PROJECT_BYTES = 256 * 1024;
export const MAX_SONG_BARS = 256;
export const songEnabled = (project) =>
  !!project.song && project.song.enabled !== false;
export const sectionBars = (section) =>
  section.patterns.length * section.repeat;

export function validateSong(song, patterns, bpm) {
  if (
    !song ||
    Object.keys(song).some(
      (k) => !["version", "loop", "sections", "enabled"].includes(k),
    ) ||
    (Object.hasOwn(song, "enabled") && typeof song.enabled !== "boolean") ||
    song.version !== 1 ||
    typeof song.loop !== "boolean" ||
    !Array.isArray(song.sections) ||
    !song.sections.length ||
    song.sections.length > 64
  )
    throw new ProjectError("invalidProject");
  const ids = new Set(patterns.map((p) => p.id));
  let bars = 0;
  for (const part of song.sections) {
    if (
      !part ||
      Object.keys(part).length !== 3 ||
      !Number.isInteger(part.repeat) ||
      part.repeat < 1 ||
      part.repeat > MAX_SONG_BARS ||
      !Array.isArray(part.patterns) ||
      !part.patterns.length ||
      part.patterns.length > 16 ||
      part.patterns.some((id) => !ids.has(id))
    )
      throw new ProjectError("invalidProject");
    cleanTitle(part.name);
    bars += sectionBars(part);
  }
  if (bars > MAX_SONG_BARS || (bars * 240) / bpm > 600)
    throw new ProjectError("songLimit");
}

export function songChain(project) {
  if (!songEnabled(project)) return project.chain;
  return project.song.sections.flatMap((s) =>
    Array.from({ length: s.repeat }, () => s.patterns).flat(),
  );
}

export function songPosition(song, bar) {
  let first = 0;
  for (const [index, section] of song.sections.entries()) {
    const next = first + sectionBars(section);
    if (bar < next) return { index, bar: bar - first, name: section.name };
    first = next;
  }
  return null;
}
