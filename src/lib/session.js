import { C, UNITS } from "./concepts";
import { KINDS, KIND_DIFF, makeQ, fromKey } from "./questions";
import { shuffle } from "./util";
import { dstr } from "./store";

// Everything the student has been taught (plus the unit being learned right now)
export const learnedPool = (s, extraUnitId) =>
  UNITS.filter((u) => s.learned[u.id] || u.id === extraUnitId).flatMap((u) => u.ids.map((id) => C[id]));

const candidates = (concepts, pool) =>
  concepts.flatMap((c) => KINDS[c.type].map((k) => makeQ(k, c, pool)).filter(Boolean));

// Take k questions, rotating between concepts so one word does not dominate.
function spread(cands, k) {
  const groups = {};
  shuffle(cands).forEach((q) => (groups[q.cid] ||= []).push(q));
  const lists = shuffle(Object.values(groups));
  const out = [];
  while (out.length < k && lists.some((l) => l.length)) {
    for (const l of lists) if (l.length && out.length < k) out.push(l.shift());
  }
  return out;
}

const dueMistakes = (s, pool, max) =>
  shuffle(Object.keys(s.mistakes).filter((k) => s.mistakes[k].due <= dstr()))
    .map((k) => fromKey(k, pool)).filter(Boolean).slice(0, max);

// Practice for one unit: mostly the new material, plus review of older material.
export function buildUnitSession(s, unit, n = 8) {
  const pool = learnedPool(s, unit.id);
  const focus = unit.ids.map((id) => C[id]);
  const older = pool.filter((c) => !unit.ids.includes(c.id));
  const review = dueMistakes(s, pool, 2);
  const seen = new Set(review.map((q) => q.key));
  const extra = older.length ? spread(candidates(older, pool).filter((q) => !seen.has(q.key)), 2 - review.length) : [];
  const main = spread(candidates(focus, pool).filter((q) => !seen.has(q.key)), n - review.length - extra.length);
  return shuffle([...review, ...extra, ...main]);
}

// Daily mixed practice over everything learned, at the student's current level per skill.
export function buildMixed(s, n = 8) {
  const pool = learnedPool(s);
  if (!pool.length) return [];
  const due = dueMistakes(s, pool, 3);
  const used = new Set(due.map((q) => q.cid));
  const gap = (q) => Math.abs(KIND_DIFF[q.kind] - (s.stats[q.skill]?.diff || 1));
  const bySkill = {};
  shuffle(candidates(pool, pool)).sort((a, b) => gap(a) - gap(b)).forEach((q) => (bySkill[q.skill] ||= []).push(q));
  const lists = shuffle(Object.values(bySkill));
  const picked = [];
  while (picked.length + due.length < n && lists.some((l) => l.length)) {
    for (const l of lists) {
      while (l.length && used.has(l[0].cid)) l.shift();
      if (l.length && picked.length + due.length < n) {
        const q = l.shift();
        used.add(q.cid);
        picked.push(q);
      }
    }
  }
  return shuffle([...due, ...picked]);
}

export function buildReview(s, n = 8) {
  const pool = learnedPool(s);
  return shuffle(Object.keys(s.mistakes)).map((k) => fromKey(k, pool)).filter(Boolean).slice(0, n);
}
