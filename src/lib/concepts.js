import { LETTERS, UNITS as RAW } from "../data/curriculum";

// C: every teachable thing (letter, word, sentence, grammar gap) by id.
export const C = {};
// EX: word id -> the example sentence taught together with that word
export const EX = {};

const word = (en, mn, emoji) => ({ id: "W:" + en.toLowerCase(), type: "word", en, mn, emoji });
const sent = (en, mn, target, ofWord) => ({
  id: "S:" + en, type: "sent", en, mn, target, ofWord,
  words: en.replace(/[.!?]+$/, "").split(" "),
});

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
    (u.words || []).forEach(([en, mn, emoji, exEn, exMn]) => {
      const w = word(en, mn, emoji);
      add(w);
      if (exEn) {
        const e = sent(exEn, exMn, en, w.id);
        EX[w.id] = e;
        add(e);
      }
    });
    (u.sents || []).forEach(([en, mn, target]) => add(sent(en, mn, target)));
    (u.gaps || []).forEach(([q, a, opts, tip], n) => add({ id: "G:" + u.id + n, type: "gap", q, a, opts, tip }));
  }
  return { ...u, ids };
});
