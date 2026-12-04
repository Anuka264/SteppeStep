// Add the sense-aware vocabulary metadata columns without changing existing
// content. The migration is intentionally idempotent so it can be rerun on a
// checkout that was exported before sense_key/usage_note existed.
import { readFileSync, writeFileSync } from "node:fs";

const files = [
  {
    path: "data/vocabulary.csv",
    after: "sense",
    fields: ["sense_key", "usage_note"],
  },
  {
    path: "data/review/a2-candidate-lemmas.csv",
    after: "sense",
    fields: ["sense_key", "usage_note"],
  },
];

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

for (const { path, after, fields } of files) {
  const rows = parseCsv(readFileSync(path, "utf8"));
  const header = rows.shift() || [];
  const positions = fields.map((field) => header.indexOf(field));
  if (positions.every((position) => position >= 0)) {
    console.log(`${path}: sense fields already present.`);
    continue;
  }
  const insertAt = header.indexOf(after);
  if (insertAt < 0) throw new Error(`${path}: cannot find ${after} column`);
  header.splice(insertAt + 1, 0, ...fields);
  const migrated = rows.map((row) => {
    row.splice(insertAt + 1, 0, ...fields.map(() => ""));
    return row;
  });
  writeFileSync(path, [header, ...migrated].map((row) => row.map(quote).join(",")).join("\n") + "\n");
  console.log(`${path}: added ${fields.join(" and ")}.`);
}
