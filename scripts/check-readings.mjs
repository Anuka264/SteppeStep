import { readFileSync } from "node:fs";
import { READINGS } from "../src/data/readings.js";

const catalog = JSON.parse(readFileSync("src/data/generated/vocabulary.json", "utf8"));
const vocabularyIds = new Set(catalog.map((entry) => entry.id));
const levels = new Set(["A1", "A2", "B1", "B2", "C1", "C2"]);
const statuses = new Set(["reviewed", "draft", "coming_soon"]);
const ids = new Set();
let errors = 0;

for (const passage of READINGS) {
  if (ids.has(passage.id)) { console.log(`✗ duplicate reading id: ${passage.id}`); errors += 1; }
  ids.add(passage.id);
  if (!levels.has(passage.level)) { console.log(`✗ ${passage.id}: invalid level`); errors += 1; }
  if (!statuses.has(passage.status)) { console.log(`✗ ${passage.id}: invalid status`); errors += 1; }
  if (!passage.text?.trim() || !passage.title?.trim()) { console.log(`✗ ${passage.id}: title and text are required`); errors += 1; }
  const missingWords = (passage.wordIds || []).filter((id) => !vocabularyIds.has(id));
  if (missingWords.length) { console.log(`✗ ${passage.id}: unknown vocabulary ids: ${missingWords.join(", ")}`); errors += 1; }
  for (const [n, question] of (passage.questions || []).entries()) {
    if (!question.q || !question.options?.length || !question.options.includes(question.answer)) {
      console.log(`✗ ${passage.id} question ${n + 1}: answer must be one of the options`); errors += 1;
    }
  }
}

const available = READINGS.filter((passage) => passage.status === "reviewed");
console.log(`${READINGS.length} graded readings checked (${available.length} reviewed, ${READINGS.length - available.length} locked).`);
if (errors) { console.log(`${errors} problem(s) found.`); process.exit(1); }
console.log("✓ Reading metadata, vocabulary references, and answer keys passed.");
