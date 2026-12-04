import { LETTERS, UNITS as RAW } from "../data/curriculum";

export const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
export const LEVEL_LABELS = { A1: "Эхлэгч", A2: "Анхан дунд", B1: "Дунд", B2: "Дундаас дээш", C1: "Ахисан", C2: "Мэргэжлийн" };
export const LEVEL_BADGES = { A1: "🌱", A2: "🌸", B1: "⚔️", B2: "🔥", C1: "⚡", C2: "👑" };
export const UNIT_STATUS = { reviewed: "Шалгасан", draft: "Ноорог", coming_soon: "Удахгүй" };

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
  const tags = {
    level: u.level || "A1",
    topic: u.topic || u.id,
    grammarPoints: u.grammarPoints || [],
  };
  const add = (c) => {
    const tagged = { ...tags, ...c };
    C[tagged.id] = tagged;
    ids.push(tagged.id);
  };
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
  return { ...u, ...tags, ids, status: u.status || (u.level === "A1" ? "reviewed" : "coming_soon") };
});

export const AVAILABLE_UNITS = UNITS.filter((unit) => unit.status === "reviewed");
export const ROADMAP_LEVELS = LEVELS.map((level) => ({
  level,
  label: LEVEL_LABELS[level],
  badge: LEVEL_BADGES[level],
  units: UNITS.filter((unit) => unit.level === level),
  available: UNITS.filter((unit) => unit.level === level && unit.status === "reviewed"),
}));
