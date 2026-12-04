// Learner-facing vocabulary evidence. A lemma is counted once per state,
// regardless of how many times it was encountered.
export const vocabularyId = (itemOrId) => {
  if (typeof itemOrId === "string") return itemOrId.startsWith("W:") ? itemOrId : null;
  return itemOrId?.type === "word" ? itemOrId.id : null;
};

export function updateVocabulary(vocabulary, itemOrId, event = "seen") {
  const id = vocabularyId(itemOrId);
  if (!id) return vocabulary || {};
  const current = vocabulary?.[id] || { seen: 0, recalled: 0, used: 0 };
  const next = { ...current, seen: (current.seen || 0) + 1 };
  if (event === "recalled" || event === "used") next.recalled = (current.recalled || 0) + 1;
  if (event === "used") next.used = (current.used || 0) + 1;
  return { ...(vocabulary || {}), [id]: next };
}

export function vocabularyCounts(state) {
  const entries = Object.values(state?.vocabulary || {});
  return {
    seen: entries.filter((item) => item.seen > 0).length,
    recalled: entries.filter((item) => item.recalled > 0).length,
    used: entries.filter((item) => item.used > 0).length,
  };
}
