import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const vocabularyFile = "data/vocabulary.csv";
const candidateFile = "data/review/a2-candidate-lemmas.csv";
const placeholder = "[МОНГОЛ ОРЧУУЛГА ШАЛГАХ]";
const source = readFileSync(vocabularyFile, "utf8");
const lines = source.trimEnd().split(/\r?\n/);
const keep = [];
const candidates = [];
for (const line of lines) {
  if (line.includes(`"${placeholder}"`) && line.includes(`"A2"`)) {
    const fields = line.match(/^"([^"]+)","([^"]+)"/);
    if (fields) candidates.push([fields[1], fields[2], "a2-candidate", "", "", "A2", "", "", "", "", "needs_translation"]);
  } else keep.push(line);
}
writeFileSync(vocabularyFile, `${keep.join("\n")}\n`);
mkdirSync("data/review", { recursive: true });
const escape = (value) => `"${String(value).replaceAll('"', '""')}"`;
const header = ["id", "lemma", "sense", "sense_key", "usage_note", "cefr_band", "mongolian_gloss", "frequency_band", "example_en", "example_mn", "review_status"];
writeFileSync(candidateFile, [header, ...candidates].map((row) => row.map(escape).join(",")).join("\n") + "\n");
console.log(`Moved ${candidates.length} untranslated A2 candidates out of the app catalog.`);
