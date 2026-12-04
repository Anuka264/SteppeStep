// npm run check  ->  verifies the "teach first" rule and prints how much content exists.
import { LETTERS, UNITS, NAMES } from "../src/data/curriculum.js";
import { READINGS } from "../src/data/readings.js";

const tokens = (t) => t.toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);
const taught = new Set(NAMES.map((n) => n.toLowerCase()));
const seenWords = new Map();
const seenSents = new Map();
const seenMn = new Map();
let problems = 0, words = 0, sents = 0;
const bad = (msg) => { problems++; console.log("  ✗ " + msg); };

for (const [i, u] of UNITS.entries()) {
  let w = 0, s = 0;
  const list = [];
  if (!/^A[12]$|^B[12]$|^C[12]$/.test(u.level || "")) bad(`lesson "${u.title}" has no valid CEFR level`);
  if (!u.topic) bad(`lesson "${u.title}" has no topic tag`);
  if (!Array.isArray(u.grammarPoints)) bad(`lesson "${u.title}" must define grammarPoints as an array`);
  else if (u.grammarPoints.some((tag) => typeof tag !== "string" || !tag.trim())) bad(`lesson "${u.title}" has an empty grammar point tag`);
  if (u.kind === "letters") {
    for (let k = u.from; k < u.to; k++) list.push({ en: LETTERS[k][3], mn: LETTERS[k][4] });
  } else {
    for (const [en, mn, emoji, exEn, exMn] of u.words || []) list.push({ en, mn, emoji, exEn, exMn });
  }
  // everything introduced in this lesson may be used in this lesson's sentences
  (u.known || []).forEach((k) => taught.add(k.toLowerCase()));
  list.forEach((x) => tokens(x.en).forEach((t) => taught.add(t)));

  console.log(`${i + 1}. ${u.title}`);
  for (const x of list) {
    if (x.mn) {
      const key = x.mn.toLowerCase();
      if (seenMn.has(key)) bad(`"${x.mn}" is the Mongolian for both "${seenMn.get(key)}" and "${x.en}" (questions would have two correct answers)`);
      else seenMn.set(key, x.en);
    }
    w++;
    if (!x.mn) bad(`"${x.en}" has no Mongolian`);
    if (seenWords.has(x.en.toLowerCase())) bad(`word "${x.en}" is also in lesson ${seenWords.get(x.en.toLowerCase())}`);
    seenWords.set(x.en.toLowerCase(), i + 1);
    if (x.exEn) {
      s++;
      if (!x.exMn) bad(`example "${x.exEn}" has no Mongolian`);
      if (u.kind === "letters") bad(`letters lesson has an example sentence: "${x.exEn}"`);
      if (!tokens(x.exEn).includes(x.en.toLowerCase().split(" ")[0])) bad(`example "${x.exEn}" does not contain "${x.en}"`);
    }
  }
  const sentences = [...list.filter((x) => x.exEn).map((x) => ({ en: x.exEn, target: x.en })), ...(u.sents || []).map(([en, mn, target]) => ({ en, target, mn }))];
  (u.sents || []).forEach(([en, mn]) => { s++; if (!mn) bad(`sentence "${en}" has no Mongolian`); });
  for (const sx of sentences) {
    if (seenSents.has(sx.en)) bad(`sentence "${sx.en}" is also in lesson ${seenSents.get(sx.en)}`);
    seenSents.set(sx.en, i + 1);
    const unknown = tokens(sx.en).filter((t) => !taught.has(t));
    if (unknown.length) bad(`"${sx.en}" uses words not taught yet: ${unknown.join(", ")}`);
    if (sx.target && !tokens(sx.en).includes(sx.target.toLowerCase().split(" ")[0])) bad(`"${sx.en}" does not contain its blank word "${sx.target}"`);
  }
  for (const g of u.gaps || []) {
    const unknown = tokens(g[0]).filter((t) => !taught.has(t));
    if (unknown.length) bad(`gap "${g[0]}" uses words not taught yet: ${unknown.join(", ")}`);
  }
  console.log(`   ${w} words, ${s} sentences, ${(u.gaps || []).length} grammar gaps`);
  words += w; sents += s;
}
console.log(`\nTotal: ${UNITS.length} lessons, ${words} words, ${sents} sentences.`);
const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
console.log("\nAvailability and task-shape report:");
for (const level of levels) {
  const units = UNITS.filter((u) => u.level === level);
  const reviewed = units.filter((u) => u.level === "A1").length;
  const richerTasks = units.filter((u) => u.contentMode && u.contentMode !== "micro").length;
  console.log(`  ${level}: ${reviewed}/${units.length} available, ${richerTasks} passage/production lessons`);
}
console.log("  Note: teach-first checks lexical order; it does not certify CEFR difficulty.");
console.log(`  Graded readings: ${READINGS.length} (${[...new Set(READINGS.map((reading) => reading.level))].join(", ") || "none"})`);
console.log(problems ? `\n${problems} problem(s) found - fix them above.` : "\n✓ Teach-first rule holds: no sentence uses a word that was not taught.");
process.exit(problems ? 1 : 0);
