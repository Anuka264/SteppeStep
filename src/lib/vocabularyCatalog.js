import entries from "../data/generated/vocabulary.json";

export const VOCABULARY = entries;
export const VOCABULARY_BY_ID = Object.fromEntries(entries.map((entry) => [entry.id, entry]));
export const VOCABULARY_BY_LEMMA = Object.fromEntries(
  entries.map((entry) => [entry.lemma.toLowerCase(), entry]),
);

export function vocabularyEntry(idOrLemma) {
  if (!idOrLemma) return null;
  return VOCABULARY_BY_ID[idOrLemma]
    || VOCABULARY_BY_LEMMA[String(idOrLemma).toLowerCase()]
    || null;
}
