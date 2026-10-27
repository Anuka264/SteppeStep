import { LETTERS, UNITS as RAW } from "../data/curriculum";

// C: every teachable thing (letter, word, sentence, grammar gap) by id.
export const C = {};

const word = (en, mn, emoji) => ({ id: "W:" + en.toLowerCase(), type: "word", en, mn, emoji });

export const UNITS = RAW.map((u) => {
  const ids = [];
  const add = (c) => { C[c.id] = c; ids.push(c.id); };
  if (u.kind === "letters") {
    for (let i = u.from; i < u.to; i++) {
      const [up, name, sound, w, wmn, emoji, tts] = LETTERS[i];
      add({ id: "L:" + up, type: "letter", up, lo: up.toLowerCase(), name, sound, tts, word: w });
      add(word(w, wmn, emoji));
    }
  } else {
    (u.words || []).forEach(([en, mn, emoji]) => add(word(en, mn, emoji)));
    (u.sents || []).forEach(([en, mn]) => add({ id: "S:" + en, type: "sent", en, mn, words: en.split(" ") }));
    (u.gaps || []).forEach(([q, a, opts, tip], n) => add({ id: "G:" + u.id + n, type: "gap", q, a, opts, tip }));
  }
  return { ...u, ids };
});
