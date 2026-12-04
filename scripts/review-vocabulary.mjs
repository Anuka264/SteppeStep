import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const file = process.argv[2] || "data/vocabulary.csv";
const requestedLevel = process.argv.find((arg) => arg.startsWith("--level="))?.split("=")[1];
const outputPath = process.argv.find((arg) => arg.startsWith("--output="))?.split("=").slice(1).join("=");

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

const rows = parseCsv(readFileSync(file, "utf8"));
const header = rows.shift() || [];
const index = Object.fromEntries(header.map((name, i) => [name, i]));
const value = (row, name) => String(row[index[name]] || "").trim();
const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
const selected = requestedLevel ? rows.filter((row) => value(row, "cefr_band") === requestedLevel) : rows;
if (requestedLevel && !levels.includes(requestedLevel)) throw new Error(`Unknown level ${requestedLevel}. Use ${levels.join(", ")}.`);

const missingForReview = (row) => [
  ["Mongolian gloss", "mongolian_gloss"],
  ["sense key", "sense_key"],
  ["frequency band", "frequency_band"],
  ["English example", "example_en"],
  ["Mongolian example", "example_mn"],
  ].filter(([, column]) => {
  const current = value(row, column);
  return !current || current.includes("[МОНГОЛ") || current.includes("[REVIEW");
}).map(([label]) => label);

const needsUsageNote = (row) => {
  const gloss = value(row, "mongolian_gloss");
  const sense = value(row, "sense");
  return (gloss.includes("/") || gloss.includes(";") || sense.includes("/") || sense.includes(";"))
    && !value(row, "usage_note");
};

const counts = Object.fromEntries(levels.map((level) => [level, { total: 0, reviewed: 0, draft: 0, comingSoon: 0, needsReview: 0 }]));
for (const row of selected) {
  const level = value(row, "cefr_band");
  if (!counts[level]) continue;
  const status = value(row, "review_status");
  counts[level].total += 1;
  if (status === "reviewed") counts[level].reviewed += 1;
  else if (status === "coming_soon") counts[level].comingSoon += 1;
  else counts[level].draft += 1;
  if (status !== "reviewed" && (missingForReview(row).length || needsUsageNote(row))) counts[level].needsReview += 1;
}

console.log(`Vocabulary review queue: ${file}${requestedLevel ? ` · ${requestedLevel}` : ""}`);
console.log("Level | Total | Reviewed | Draft | Coming soon | Needs review");
console.log("------|-------|----------|-------|-------------|-------------");
for (const level of levels) {
  const c = counts[level];
  if (c.total) console.log(`${level} | ${c.total} | ${c.reviewed} | ${c.draft} | ${c.comingSoon} | ${c.needsReview}`);
}

const queue = selected.filter((row) => value(row, "review_status") !== "reviewed");
if (outputPath) {
  const escape = (cell) => `"${String(cell || "").replaceAll('"', '""')}"`;
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, [header, ...queue].map((row) => row.map(escape).join(",")).join("\n") + "\n");
  console.log(`\nWrote ${queue.length} review rows to ${outputPath}.`);
}
if (!queue.length) {
  console.log("\nNo unreleased rows remain in this selection.");
} else {
  console.log(`\nRows to review: ${queue.length}`);
  for (const row of queue.slice(0, 20)) {
    const missing = missingForReview(row);
    if (needsUsageNote(row)) missing.push("usage note for multiple meanings");
    console.log(`- ${value(row, "id")} · ${value(row, "lemma")} [${value(row, "cefr_band")}]${missing.length ? ` · missing: ${missing.join(", ")}` : ""}`);
  }
  if (queue.length > 20) console.log(`… and ${queue.length - 20} more. Use --level=A2 (or another level) to narrow the queue.`);
}
