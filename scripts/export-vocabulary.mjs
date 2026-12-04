// One-time migration helper: export the current curriculum into a spreadsheet
// friendly lemma table. Edit the resulting CSV after export; future lesson
// generation can consume the reviewed rows without changing lesson IDs.
import { writeFileSync, mkdirSync } from "node:fs";
import { LETTERS, UNITS } from "../src/data/curriculum.js";

const out = process.argv[2] || "data/vocabulary.csv";
const csv = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
const rows = [];
const seen = new Set();

function add({ id, lemma, mn, level, topic, exampleEn = "", exampleMn = "", kind = "word" }) {
  const key = `${lemma.toLowerCase()}|${kind}`;
  if (seen.has(key)) return;
  seen.add(key);
  // Existing curriculum rows are a migration seed. A human must confirm the
  // frequency band and Mongolian/example quality before marking them reviewed.
  rows.push([id, lemma, "", kind === "word" ? "word" : kind, mn, topic || "", "", "", level || "A1", "", exampleEn, exampleMn, "", "draft"]);
}

for (const unit of UNITS) {
  if (unit.kind === "letters") {
    for (let i = unit.from; i < unit.to; i += 1) {
      const [, , , lemma, mn] = LETTERS[i];
      add({ id: `W:${lemma.toLowerCase()}`, lemma, mn, level: unit.level, topic: unit.topic });
    }
    continue;
  }
  for (const [lemma, mn, , exampleEn, exampleMn] of unit.words || []) {
    add({ id: `W:${lemma.toLowerCase()}`, lemma, mn, level: unit.level, topic: unit.topic, exampleEn, exampleMn });
  }
}

mkdirSync(out.split(/[\\/]/).slice(0, -1).join("/") || ".", { recursive: true });
const header = ["id", "lemma", "base_lemma", "part_of_speech", "mongolian_gloss", "sense", "sense_key", "usage_note", "cefr_band", "frequency_band", "example_en", "example_mn", "collocations", "review_status"];
writeFileSync(out, [header, ...rows].map((row) => row.map(csv).join(",")).join("\n") + "\n");
console.log(`Exported ${rows.length} lemma rows to ${out}`);
