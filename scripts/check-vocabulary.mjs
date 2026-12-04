import { readFileSync } from "node:fs";

const file = process.argv[2] || "data/vocabulary.csv";
const text = readFileSync(file, "utf8");
const rows = [];
let row = [], cell = "", quoted = false;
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

const required = ["id", "lemma", "base_lemma", "part_of_speech", "mongolian_gloss", "sense", "sense_key", "usage_note", "cefr_band", "frequency_band", "example_en", "example_mn", "collocations", "review_status"];
const header = rows.shift() || [];
const index = Object.fromEntries(header.map((name, i) => [name, i]));
const missing = required.filter((name) => index[name] === undefined);
if (missing.length) throw new Error(`Missing columns: ${missing.join(", ")}`);

const levels = new Set(["A1", "A2", "B1", "B2", "C1", "C2"]);
const statuses = new Set(["reviewed", "draft", "coming_soon"]);
const ids = new Set();
const lemmaSenses = new Set();
let errors = 0;
const value = (r, name) => String(r[index[name]] || "").trim();
for (const [n, r] of rows.entries()) {
  const line = n + 2;
  const id = value(r, "id");
  const lemma = value(r, "lemma");
  const reviewed = value(r, "review_status") === "reviewed";
  if (!id || !lemma || !value(r, "mongolian_gloss")) {
    console.log(`✗ line ${line}: id, lemma, and Mongolian gloss are required`); errors += 1;
  }
  if (reviewed && (!value(r, "example_en") || !value(r, "example_mn") || !value(r, "frequency_band") || !value(r, "sense_key"))) {
    console.log(`✗ line ${line}: reviewed rows require bilingual examples, a frequency band, and a sense_key`); errors += 1;
  }
  if (reviewed && value(r, "mongolian_gloss").includes("/") && !value(r, "usage_note")) {
    console.log(`✗ line ${line}: multi-meaning reviewed rows require a usage_note`); errors += 1;
  }
  if (ids.has(id)) { console.log(`✗ line ${line}: duplicate id ${id}`); errors += 1; }
  const senseKey = value(r, "sense_key");
  const baseLemma = value(r, "base_lemma");
  if (baseLemma && !/^[a-z][a-z-]*$/.test(baseLemma)) { console.log(`✗ line ${line}: invalid base_lemma ${baseLemma}`); errors += 1; }
  const lemmaSense = `${lemma.toLowerCase()}|${senseKey}`;
  if (lemmaSenses.has(lemmaSense)) { console.log(`✗ line ${line}: duplicate lemma/sense ${lemma} / ${senseKey || "(blank)"}`); errors += 1; }
  ids.add(id); lemmaSenses.add(lemmaSense);
  if (!levels.has(value(r, "cefr_band"))) { console.log(`✗ line ${line}: invalid cefr_band`); errors += 1; }
  if (!statuses.has(value(r, "review_status"))) { console.log(`✗ line ${line}: invalid review_status`); errors += 1; }
}
console.log(`${rows.length} vocabulary rows checked.`);
if (errors) { console.log(`${errors} problem(s) found.`); process.exit(1); }
console.log("✓ Vocabulary schema and uniqueness checks passed.");
