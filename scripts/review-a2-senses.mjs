// Create a spreadsheet-ready queue for the A2 meaning pass. This report does
// not edit the catalog: it surfaces entries whose intended meaning or usage
// context still needs a human decision before an A2 lesson is released.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const input = process.argv.find((arg) => arg.startsWith("--input="))?.split("=").slice(1).join("=") || "data/vocabulary.csv";
const output = process.argv.find((arg) => arg.startsWith("--output="))?.split("=").slice(1).join("=") || "data/review/a2-sense-review.csv";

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

const quote = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
const rows = parseCsv(readFileSync(input, "utf8"));
const header = rows.shift() || [];
const index = Object.fromEntries(header.map((name, position) => [name, position]));
const value = (row, name) => String(row[index[name]] || "").trim();
const ambiguous = (gloss) => /[/;,]/.test(gloss);

const queue = rows
  .filter((row) => value(row, "cefr_band") === "A2")
  .map((row) => {
    const gloss = value(row, "mongolian_gloss");
    const needsSenseKey = !value(row, "sense_key");
    const needsUsageNote = ambiguous(gloss) && !value(row, "usage_note");
    return {
      id: value(row, "id"),
      lemma: value(row, "lemma"),
      partOfSpeech: value(row, "part_of_speech"),
      topic: value(row, "sense"),
      mongolianGloss: gloss,
      senseKey: value(row, "sense_key"),
      usageNote: value(row, "usage_note"),
      reviewStatus: value(row, "review_status"),
      needsSenseKey: needsSenseKey ? "yes" : "no",
      needsUsageNote: needsUsageNote ? "yes" : "no",
      reviewPrompt: needsUsageNote
        ? "Choose the intended Mongolian meaning and add a context/grammar note."
        : needsSenseKey
          ? "Choose the intended meaning for this lesson; do not copy the broad topic name."
          : "Ready for example-sentence review.",
    };
  })
  .sort((a, b) => (b.needsUsageNote.localeCompare(a.needsUsageNote)
    || b.needsSenseKey.localeCompare(a.needsSenseKey)
    || a.lemma.localeCompare(b.lemma)));

const reportHeader = [
  "id", "lemma", "part_of_speech", "topic", "mongolian_gloss", "sense_key", "usage_note",
  "review_status", "needs_sense_key", "needs_usage_note", "review_prompt",
];
const reportRows = queue.map((entry) => [
  entry.id, entry.lemma, entry.partOfSpeech, entry.topic, entry.mongolianGloss, entry.senseKey,
  entry.usageNote, entry.reviewStatus, entry.needsSenseKey, entry.needsUsageNote, entry.reviewPrompt,
]);
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, [reportHeader, ...reportRows].map((row) => row.map(quote).join(",")).join("\n") + "\n");

const usageCount = queue.filter((entry) => entry.needsUsageNote === "yes").length;
const senseCount = queue.filter((entry) => entry.needsSenseKey === "yes").length;
console.log(`Wrote ${queue.length} A2 sense-review rows to ${output}.`);
console.log(`${senseCount} need a sense_key; ${usageCount} also need a usage_note because their gloss has multiple meanings.`);
