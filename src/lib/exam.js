import { C, UNITS } from "./concepts";
import { fromKey, makeQ } from "./questions";
import { learnedPool } from "./session";
import { dstr } from "./store";
import { shuffle } from "./util";

const WORD_KINDS = ["Wen2mn", "Wmn2en", "Wlisten", "Wspell"];
const SENTENCE_KINDS = ["Smn", "Sen", "Slisten", "Sorder", "Stype"];
const GAP_KINDS = ["Gfill"];
const kindsFor = (concept) => concept.type === "word" ? WORD_KINDS : concept.type === "sent" ? SENTENCE_KINDS : concept.type === "gap" ? GAP_KINDS : [];

export function recentUnits(s) {
  const learned = UNITS.filter((unit) => s.learned[unit.id]);
  const recent = learned.filter((unit) => (s.learnedAt?.[unit.id] || "") >= dstr(-6));
  return (recent.length ? recent : learned.slice(-3));
}

export function buildWeeklyExam(s, total = 20) {
  const pool = learnedPool(s);
  if (!pool.length) return [];
  const focusIds = new Set(recentUnits(s).flatMap((unit) => unit.ids));
  const focus = [...focusIds].map((id) => C[id]).filter(Boolean);
  const candidates = shuffle(focus.flatMap((concept) => shuffle(kindsFor(concept)).map((kind) => makeQ(kind, concept, pool)).filter(Boolean)));
  const due = shuffle(Object.keys(s.mistakes || {}).map((key) => fromKey(key, pool)).filter(Boolean));
  const out = [];
  const seen = new Set();
  [...due, ...candidates].forEach((question) => {
    if (out.length >= total || seen.has(question.key)) return;
    seen.add(question.key);
    out.push(question);
  });
  if (out.length < total) {
    pool.flatMap((concept) => shuffle(kindsFor(concept)).map((kind) => makeQ(kind, concept, pool)).filter(Boolean)).forEach((question) => {
      if (out.length < total && !seen.has(question.key)) {
        seen.add(question.key);
        out.push(question);
      }
    });
  }
  return shuffle(out).slice(0, total);
}
