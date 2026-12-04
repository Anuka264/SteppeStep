import { readFileSync } from "node:fs";

const candidateFile = "data/review/a2-candidate-lemmas.csv";
const vocabularyFile = "data/vocabulary.csv";
const rows = readFileSync(candidateFile, "utf8").trim().split(/\r?\n/).slice(1);
const catalogIds = new Set(readFileSync(vocabularyFile, "utf8").split(/\r?\n/).map((line) => line.match(/^"([^"]+)"/)?.[1]).filter(Boolean));
const ids = new Set();
let errors = 0;
for (const [n, line] of rows.entries()) {
  const fields = line.match(/^"([^"]+)","([^"]+)","([^"]+)","([^"]+)","([^"]*)","([^"]*)","([^"]*)","([^"]*)","([^"]+)"$/);
  if (!fields) { console.log(`✗ line ${n + 2}: invalid candidate row`); errors += 1; continue; }
  const [, id, lemma, sense, level, gloss, frequency, exampleEn, exampleMn, status] = fields;
  if (ids.has(id)) { console.log(`✗ line ${n + 2}: duplicate candidate id ${id}`); errors += 1; }
  if (catalogIds.has(id)) { console.log(`✗ line ${n + 2}: candidate overlaps catalog id ${id}`); errors += 1; }
  if (!lemma || !sense || level !== "A2" || status !== "needs_translation") { console.log(`✗ line ${n + 2}: invalid candidate metadata for ${id}`); errors += 1; }
  if (gloss || frequency || exampleEn || exampleMn) { console.log(`✗ line ${n + 2}: untranslated candidate ${id} should keep review fields blank`); errors += 1; }
  ids.add(id);
}
console.log(`${rows.length} untranslated A2 candidates checked.`);
if (errors) { console.log(`${errors} problem(s) found.`); process.exit(1); }
console.log("✓ Candidate IDs are unique and do not overlap the app catalog.");
