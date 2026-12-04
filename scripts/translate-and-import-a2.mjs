import { readFileSync, writeFileSync } from "node:fs";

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

const quote = (value) => `"${String(value || "").replaceAll('"', '""')}"`;
const candidateRows = parseCsv(readFileSync(candidateFile, "utf8"));
const header = candidateRows.shift() || [];
const index = Object.fromEntries(header.map((name, i) => [name, i]));
const value = (row, name) => String(row[index[name]] || "").trim();
const vocabularyText = readFileSync(vocabularyFile, "utf8");
const existingIds = new Set(vocabularyText.split(/\r?\n/).map((line) => line.match(/^"([^"]+)"/)?.[1]).filter(Boolean));

async function translate(lemma) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(lemma)}&langpair=en%7Cmn`;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { "User-Agent": "SteppeStep vocabulary draft" } });
      if (!response.ok) continue;
      const json = await response.json();
      const result = String(json?.responseData?.translatedText || "").trim();
      if (result && !result.toLowerCase().includes("mymemory warning")) return result;
    } catch { /* retry */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return "";
}

const translatedRows = [...candidateRows];
const additions = [];
let translated = 0;
let skipped = 0;
let failed = 0;
let cursor = 0;
async function worker() {
  while (cursor < translatedRows.length) {
    const rowIndex = cursor;
    cursor += 1;
    const row = translatedRows[rowIndex];
    const id = value(row, "id");
    const lemma = value(row, "lemma");
    const currentGloss = value(row, "mongolian_gloss");
    if (currentGloss && currentGloss !== "[МОНГОЛ ОРЧУУЛГА ШАЛГАХ]") {
      if (!existingIds.has(id)) additions.push([id, lemma, "", "word", currentGloss, value(row, "sense"), value(row, "sense_key"), value(row, "usage_note"), "A2", "", "", "", "", "draft"]);
      skipped += 1;
      continue;
    }
    const gloss = await translate(lemma);
    if (!gloss) { failed += 1; continue; }
    row[index.mongolian_gloss] = gloss;
    row[index.review_status] = "imported_draft";
    translated += 1;
    if (!existingIds.has(id)) {
      existingIds.add(id);
      additions.push([id, lemma, "", "word", gloss, value(row, "sense"), value(row, "sense_key"), value(row, "usage_note"), "A2", "", "", "", "", "draft"]);
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}
await Promise.all(Array.from({ length: 6 }, () => worker()));

const candidateOutput = [header, ...translatedRows].map((row) => row.map(quote).join(",")).join("\n") + "\n";
writeFileSync(candidateFile, candidateOutput);
if (additions.length) {
  writeFileSync(vocabularyFile, `${vocabularyText.trimEnd()}\n${additions.map((row) => row.map(quote).join(",")).join("\n")}\n`);
}
console.log(`Translated ${translated} A2 candidates, skipped ${skipped} already translated, ${failed} failed.`);
console.log(`Imported ${additions.length} rows into the draft vocabulary catalog.`);
