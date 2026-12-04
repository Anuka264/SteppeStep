import { readFileSync } from "node:fs";

const candidateFile = "data/review/a2-candidate-lemmas.csv";
const vocabularyFile = "data/vocabulary.csv";
function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '"' && quoted && text[i + 1] === '"') { cell += '"'; i += 1; continue; }
    if (ch === '"') { quoted = !quoted; continue; }
    if (ch === "," && !quoted) { row.push(cell); cell = ""; continue; }
    if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      row.push(cell); cell = "";
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      continue;
    }
    cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
const parsed = parseCsv(readFileSync(candidateFile, "utf8"));
const header = parsed.shift() || [];
const index = Object.fromEntries(header.map((name, i) => [name, i]));
const required = ["id", "lemma", "sense", "sense_key", "usage_note", "cefr_band", "mongolian_gloss", "frequency_band", "example_en", "example_mn", "review_status"];
const missing = required.filter((name) => index[name] === undefined);
if (missing.length) throw new Error(`Missing candidate columns: ${missing.join(", ")}`);
const rows = parsed;
const catalogIds = new Set(readFileSync(vocabularyFile, "utf8").split(/\r?\n/).map((line) => line.match(/^"([^"]+)"/)?.[1]).filter(Boolean));
const ids = new Set();
let errors = 0;
for (const [n, line] of rows.entries()) {
  const value = (name) => String(line[index[name]] || "").trim();
  const id = value("id");
  const lemma = value("lemma");
  const sense = value("sense");
  const level = value("cefr_band");
  const gloss = value("mongolian_gloss");
  const frequency = value("frequency_band");
  const exampleEn = value("example_en");
  const exampleMn = value("example_mn");
  const status = value("review_status");
  if (!id || !lemma) { console.log(`✗ line ${n + 2}: invalid candidate row`); errors += 1; continue; }
  if (ids.has(id)) { console.log(`✗ line ${n + 2}: duplicate candidate id ${id}`); errors += 1; }
  if (!lemma || !sense || level !== "A2" || !["needs_translation", "imported_draft"].includes(status)) { console.log(`✗ line ${n + 2}: invalid candidate metadata for ${id}`); errors += 1; }
  if (status === "needs_translation" && (catalogIds.has(id) || gloss || frequency || exampleEn || exampleMn)) { console.log(`✗ line ${n + 2}: untranslated candidate ${id} must be blank and outside the catalog`); errors += 1; }
  if (status === "imported_draft" && (!catalogIds.has(id) || !gloss)) { console.log(`✗ line ${n + 2}: imported draft ${id} must have a gloss and catalog row`); errors += 1; }
  ids.add(id);
}
console.log(`${rows.length} A2 candidate rows checked.`);
if (errors) { console.log(`${errors} problem(s) found.`); process.exit(1); }
console.log("✓ Candidate IDs are unique; pending rows stay outside the catalog and imported drafts match it.");
