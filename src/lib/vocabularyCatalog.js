import entries from "../data/generated/vocabulary.json";

export const VOCABULARY = entries;
export const VOCABULARY_BY_ID = Object.fromEntries(entries.map((entry) => [entry.id, entry]));
export const VOCABULARY_BY_LEMMA = entries.reduce((catalog, entry) => {
  const key = entry.lemma.toLowerCase();
  if (!catalog[key]) catalog[key] = [];
  catalog[key].push(entry);
  return catalog;
}, {});

export const vocabularyEntries = (lemma) => VOCABULARY_BY_LEMMA[String(lemma || "").toLowerCase()] || [];

export function vocabularyEntry(idOrLemma) {
  if (!idOrLemma) return null;
  return VOCABULARY_BY_ID[idOrLemma]
    || vocabularyEntries(idOrLemma)[0]
    || null;
}
