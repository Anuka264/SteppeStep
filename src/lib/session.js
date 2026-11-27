import { C, UNITS } from "./concepts";
import { KINDS, KIND_DIFF, makeQ, fromKey } from "./questions";
import { shuffle } from "./util";
import { dstr } from "./store";

// The practice ladder: every lesson has 4 rounds, each passed with 70%.
export const ROUNDS = [
  { n: 1, title: "Таних", sub: "Үг, өгүүлбэрийг таньж сонго", emoji: "👀", kinds: ["Lcase", "Lword", "Lfirst", "Wen2mn", "Wmn2en", "Smn", "Sen", "Sgap", "Gfill"] },
  { n: 2, title: "Сонсох", sub: "Сонсоод ойлго", emoji: "👂", kinds: ["Llisten", "Wlisten", "Wlmn", "Slisten", "Sdict"] },
  { n: 3, title: "Бичих", sub: "Үгийг үсгээр нь бич, өгүүлбэр бич, алдааг зас", emoji: "✍️", kinds: ["Wspell", "Wmissing", "Wtype", "Sorder", "Stype", "Sfix", "Sgapt"] },
  { n: 4, title: "Холих", sub: "Бүгдийг холиод, өмнөхтэй давт", emoji: "🎯", kinds: null },
];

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

// Practice can never run out: when the distinct questions are used up we build
// fresh ones (new wrong answers, new order) until we have n.
function many(concepts, pool, n, filter) {
  const out = [];
  for (let pass = 0; pass < 6 && out.length < n; pass++) {
    const c = candidates(concepts, pool).filter(filter || (() => true));
    if (!c.length) break;
    // use questions we have not used yet; only repeat once they have all been used
    const fresh = c.filter((q) => !out.some((o) => o.key === q.key));
    out.push(...spread(fresh.length ? fresh : c, n - out.length));
  }
  return out;
}

// shuffle, then try to avoid the same word or sentence twice in a row
function shuffleApart(list) {
  let best = shuffle(list);
  for (let i = 0; i < 30; i++) {
    if (best.every((q, k) => k === 0 || q.cid !== best[k - 1].cid)) return best;
    best = shuffle(list);
  }
  return best;
}

const dueMistakes = (s, pool, max) =>
  shuffle(Object.keys(s.mistakes).filter((k) => s.mistakes[k].due <= dstr()))
    .map((k) => fromKey(k, pool)).filter(Boolean).slice(0, max);

// One round of a lesson's ladder
export function buildRound(s, unit, no) {
  const r = ROUNDS[no - 1];
  const pool = learnedPool(s, unit.id);
  const focus = unit.ids.map((id) => C[id]);
  const older = pool.filter((c) => !unit.ids.includes(c.id));
  const advanced = unit.level === "B2" || unit.level === "C1" || unit.level === "C2";
  if (no < 4) {
    const ok = (q) => r.kinds.includes(q.kind);
    const mine = candidates(focus, pool).filter(ok);
    const words = new Set(mine.map((q) => q.cid)).size;
    // Earlier vocabulary remains in the question pool for distractors and for
    // advanced sentence structures, but B2/C1 never replay an older concept.
    // Lower levels keep the small review slice used by their ladder.
    const review = older.length && !advanced ? 2 : 0;
    const own = older.length && words < 8 ? 6 : 8;
    let out = spread(mine, own - review);
    if (review) out.push(...spread(candidates(older, pool).filter(ok), review));
    if (out.length < 8 && older.length && !advanced) out.push(...spread(candidates(older, pool).filter(ok), 8 - out.length));
    if (out.length < 5) out = [...out, ...many(focus, pool, 8 - out.length, no === 3 ? (q) => q.skill !== "listening" : undefined)]; // the writing round never borrows listening
    return shuffleApart(out);
  }
  const review = dueMistakes(s, pool, 2);
  const seen = new Set(review.map((q) => q.key));
  const oldCount = advanced ? 0 : 3;
  const old = older.length ? many(older, pool, oldCount, (q) => !seen.has(q.key)) : [];
  const main = many(focus, pool, 10 - review.length - old.length);
  return shuffleApart([...review, ...old, ...main]);
}

// Unlimited extra practice for one lesson, weak items first
export function buildFree(s, unit, n) {
  const pool = learnedPool(s, unit.id);
  const focus = unit.ids.map((id) => C[id]);
  const weak = shuffle(Object.keys(s.mistakes).filter((k) => unit.ids.includes(k.split("|")[1])))
    .map((k) => fromKey(k, pool)).filter(Boolean).slice(0, Math.ceil(n * 0.3));
  const seen = new Set(weak.map((q) => q.key));
  const rest = many(focus, pool, n - weak.length, (q) => !seen.has(q.key));
  return shuffleApart([...weak, ...rest]);
}

// How many questions today's mixed practice has: it follows the daily goal.
export function sessionLen(s) {
  const left = s.goal - s.todayCount;
  return left > 0 ? Math.max(8, Math.min(40, left)) : 12;
}

// Mixed practice over everything learned, at the student's current level per skill.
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
  const out = [...due, ...picked];
  if (out.length < n) out.push(...many(pool, pool, n - out.length));
  return shuffleApart(out);
}

export function buildReview(s, n = 8, keys = null) {
  const pool = learnedPool(s);
  const source = keys || Object.keys(s.mistakes);
  return shuffle(source).map((k) => fromKey(k, pool)).filter(Boolean).map((item) => ({ ...item, review: true })).slice(0, n);
}
