// Buffer admission already measured each peak. This fixed starting level is
// available before rendering and is reproducible from the same score for WAV.
export function initialScoreGain(jobs) {
  let sum = 0;
  for (const [bank, id] of jobs) {
    const entry = bank.get(id);
    sum += (entry.metrics?.peak ?? 0) * entry.stem.gainTrim;
  }
  return sum > 0 ? Math.max(1, Math.min(4, 0.82 / (sum * 0.65))) : 1;
}

export function arrangementGain(project, drums, banks) {
  const used = new Set(project.chain);
  const patterns = project.patterns.filter((pattern) => used.has(pattern.id));
  const hits = project.tracks.filter((track) =>
    patterns.some((p) => p.steps[track.role].some(Boolean)),
  );
  return initialScoreGain([
    ...hits.map((track) => [drums, track.role]),
    ...banks.selection({ ...project, patterns }),
  ]);
}
