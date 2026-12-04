// Adaptive question difficulty and demonstrated proficiency are different
// concepts. Keep the former internal and expose the latter to learners.
export const CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
export const MASTERY_LABELS = { notStarted: "Эхлээгүй", developing: "Хөгжүүлж байна", secure: "Баттай" };

const evidenceFor = (stats, level) => stats?.levelEvidence?.[level] || { attempts: 0, correct: 0 };

export function skillBand(stats) {
  if (!stats) return null;
  const demonstrated = CEFR_LEVELS.filter((level) => {
    const evidence = evidenceFor(stats, level);
    return evidence.attempts >= 10 && evidence.correct / evidence.attempts >= 0.8;
  });
  return demonstrated.at(-1) || (stats.attempts > 0 ? "A1" : null);
}

export function skillMastery(stats) {
  if (typeof stats === "number") return stats >= 3 ? MASTERY_LABELS.secure : stats > 0 ? MASTERY_LABELS.developing : MASTERY_LABELS.notStarted;
  if (!stats || !stats.attempts) return MASTERY_LABELS.notStarted;
  const accuracy = (stats.correct || 0) / Math.max(1, stats.attempts);
  return stats.attempts >= 10 && accuracy >= 0.8 ? MASTERY_LABELS.secure : MASTERY_LABELS.developing;
}

export function skillDisplay(stats) {
  if (typeof stats === "number") return stats ? `A1 · ${skillMastery(stats)}` : MASTERY_LABELS.notStarted;
  const band = skillBand(stats);
  return band ? `${band} · ${skillMastery(stats)}` : MASTERY_LABELS.notStarted;
}
