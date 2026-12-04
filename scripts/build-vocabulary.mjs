import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const input = process.argv[2] || "data/vocabulary.csv";
const output = process.argv[3] || "src/data/generated/vocabulary.json";

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '"' && quoted && text[i + 1] === '"') {
      cell += '"';
      i += 1;
      continue;
    }
    if (ch === '"') {
      quoted = !quoted;
      continue;
    }
    if (ch === "," && !quoted) {
      row.push(cell);
      cell = "";
      continue;
    }
    if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      row.push(cell);
      cell = "";
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      continue;
    }
    cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

const rows = parseCsv(readFileSync(input, "utf8"));
const header = rows.shift() || [];
const index = Object.fromEntries(header.map((name, i) => [name, i]));
const required = [
  "id", "lemma", "base_lemma", "part_of_speech", "mongolian_gloss", "sense", "sense_key", "usage_note", "cefr_band",
  "frequency_band", "example_en", "example_mn", "collocations", "review_status",
];
const missing = required.filter((name) => index[name] === undefined);
if (missing.length) throw new Error(`Missing columns: ${missing.join(", ")}`);

const value = (row, name) => String(row[index[name]] || "").trim();
const entries = rows.map((row) => ({
  id: value(row, "id"),
  lemma: value(row, "lemma"),
  baseLemma: value(row, "base_lemma"),
  partOfSpeech: value(row, "part_of_speech"),
  mongolian: value(row, "mongolian_gloss"),
  sense: value(row, "sense"),
  senseKey: value(row, "sense_key"),
  usageNote: value(row, "usage_note"),
  level: value(row, "cefr_band"),
  frequency: value(row, "frequency_band"),
  exampleEn: value(row, "example_en"),
  exampleMn: value(row, "example_mn"),
  collocations: value(row, "collocations").split("|").map((item) => item.trim()).filter(Boolean),
  status: value(row, "review_status"),
}));

mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, `${JSON.stringify(entries, null, 2)}\n`);
console.log(`Built ${entries.length} vocabulary entries at ${output}.`);
