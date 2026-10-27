import { ITEMS } from "../data/items";
import { dstr } from "./store";

export const shuffle = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

// Mixed session: due mistakes first, then new questions close to the
// student's current level in each skill, rotating through all skills.
export function buildSession(s, n = 8, reviewOnly = false) {
  const byId = (id) => ITEMS.find((i) => i.id === id);
  const ids = Object.keys(s.mistakes);
  const dueIds = reviewOnly ? ids : ids.filter((id) => s.mistakes[id].due <= dstr());
  const due = shuffle(dueIds).map(byId).filter(Boolean).slice(0, reviewOnly ? n : 3);
  if (reviewOnly) return due;

  const used = new Set(due.map((i) => i.id));
  const gap = (i) => Math.abs(i.diff - (s.stats[i.skill]?.diff || 1));
  const pool = shuffle(ITEMS.filter((i) => !used.has(i.id))).sort((a, b) => gap(a) - gap(b));
  const skills = shuffle([...new Set(ITEMS.map((i) => i.skill))]);
  const picked = [];
  while (picked.length + due.length < n && pool.length) {
    for (const sk of skills) {
      const k = pool.findIndex((i) => i.skill === sk);
      if (k >= 0 && picked.length + due.length < n) picked.push(pool.splice(k, 1)[0]);
    }
  }
  return shuffle([...due, ...picked]);
}
