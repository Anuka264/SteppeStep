// Add base-lemma links for inflected forms that are intentionally used by
// grammar lessons (for example, took -> take). The surface form remains in
// `lemma` so existing lesson IDs and answer keys do not change.
import { readFileSync, writeFileSync } from "node:fs";

const file = "data/vocabulary.csv";
const formOf = {
  visited: "visit", played: "play", watched: "watch", cleaned: "clean", opened: "open", closed: "close",
  called: "call", finished: "finish", went: "go", saw: "see", ate: "eat", made: "make", bought: "buy",
  took: "take", gave: "give", came: "come", studies: "study", cooks: "cook", reads: "read", works: "work",
  listens: "listen", rains: "rain",
};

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
const rows = parseCsv(readFileSync(file, "utf8"));
const header = rows.shift() || [];
let formIndex = header.indexOf("base_lemma");
const lemmaIndex = header.indexOf("lemma");
if (lemmaIndex < 0) throw new Error("Missing lemma column");
if (formIndex < 0) {
  formIndex = lemmaIndex + 1;
  header.splice(formIndex, 0, "base_lemma");
  for (const row of rows) row.splice(formIndex, 0, "");
}
let linked = 0;
for (const row of rows) {
  const base = formOf[String(row[lemmaIndex] || "").toLowerCase()] || "";
  if (base) { row[formIndex] = base; linked += 1; }
}
writeFileSync(file, [header, ...rows].map((row) => row.map(quote).join(",")).join("\n") + "\n");
console.log(`Linked ${linked} inflected forms to their base lemmas.`);
