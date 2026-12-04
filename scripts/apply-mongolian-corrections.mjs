import { readFileSync, writeFileSync } from "node:fs";

const vocabularyFile = "data/vocabulary.csv";
const candidateFile = "data/review/a2-candidate-lemmas.csv";
const corrections = {
  able: "боломжтой / чаддаг",
  capable: "чадварлаг",
  artist: "уран бүтээлч",
  article: "гарчиг / өгүүлэл",
  behavior: "ааш аяг / биеэ авч явах байдал",
  character: "зан чанар",
  choice: "сонголт",
  collect: "авах / хураах",
  complete: "дууссан / бүрэн бүтэн",
  control: "хяналт / удирдлага / удирдах",
  cost: "үнэ / өртөг",
  discover: "олох / нээх",
  expect: "найдах / хүлээх",
  extra: "нэмэлт / илүү",
  favorite: "онцгой / дуртай",
  grant: "тэтгэлэг / олгох",
  habit: "дадал зуршил",
  half: "тал / хагас",
  handle: "аргалах / бариул",
  hard: "хэцүү / хатуу",
  hold: "тэвчих / барих",
  information: "мэдээлэл",
  issue: "асуудал / дугаар",
  lead: "хөтлөх / манлайлах",
  limit: "хязгаар / хүрээ",
  local: "орон нутаг / нутгийн",
  level: "түвшин",
  mean: "гэсэн үг / зорих; муухай / харгис; харамч; дундаж",
  opinion: "үзэл бодол / санал",
  personal: "хувийн",
  point: "газар / санаа / оноо / заах",
  polite: "эелдэг",
  popular: "алдартай",
  produce: "үйлдвэрлэх / үйлдэх / боловсруулах / илэрхийлэх",
  quality: "сайн чанарын / өндөр чанарын / чанарын зэрэг / чанарын удирдлага / чанарыг муутгах",
  relationship: "харилцаа",
  replace: "солих / орлох",
  type: "төрөл / зүйл / бичих",
  treat: "дайллага / зоог; зугаа / баяр цэнгэл; амттан; даах; харьцах / хандах; эмчлэх / эмнэх; боловсруулах",
  trouble: "зовлон / төвөг / гай",
  willing: "зөвшөөрсөн / дуртай",
  adopt: "үрчлэн авах / өргөж авах",
  apply: "хэрэглэх / ашиглах",
  bake: "жигнэх",
  depend: "найдах / хамаарах",
  develop: "хөгжүүлэх",
  waste: "хог / хог хаягдал",
  background: "дэвсгэр / суурь",
  argument: "маргаан / баталгаа / учир, тайлбарлалт",
  carpet: "хивс",
  transport: "тээвэр / тээвэрлэлт / тээврийн хэрэгсэл / зөөвөр",
  task: "үүрэг / зорилт / ажил / даалгавар",
  album: "цомог",
  alcohol: "согтууруулах ундаа / архи",
  block: "хаах / блок / шоо / гуалин",
  case: "тохиолдол / нөхцөл / хэрэг / цүнх / чемодан / хайрцаг / тийн ялгал",
  date: "болзоо / огноо",
  draw: "зурах / татах / чирэх / тэнцэх / сугалаа",
  duty: "үүрэг / ажил төрлийн хариуцлага / гаалийн татвар",
  humor: "хошигнол",
  industry: "аж үйлдвэр",
  method: "арга",
  program: "програм / хөтөлбөр",
  screen: "дэлгэц / халхавч / тор / самбар / шигших",
  treatment: "эмчилгээ / засал / горим / боловсруулалт",
  absolutely: "үнэхээр / туйлын / маргаангүй / гарцаагүй",
  accurate: "нарийвчлалтай / зөв",
  afraid: "айсан / айх",
  attractive: "сэтгэл татам / дур булаам / сонирхол татахуйц",
  aware: "ухамсарласан / мэддэг",
  beautiful: "сайхан / үзэсгэлэнтэй",
  campaign: "кампанит ажил / аян / явуулга",
  nervous: "сандарсан / сандарч буй",
  property: "өмч / өмч хөрөнгө / эд хөрөнгө / үл хөдлөх хөрөнгө / шинж чанар",
  triangle: "гурвалжин",
  commercial: "арилжааны / арилжаа",
  diet: "хоолны дэглэм / хоол хүнс",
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

const quote = (value) => `"${String(value || "").replaceAll('"', '""')}"`;
function updateFile(file, requiredHeader, updater) {
  const rows = parseCsv(readFileSync(file, "utf8"));
  const header = rows.shift() || requiredHeader;
  const index = Object.fromEntries(header.map((name, i) => [name, i]));
  const ids = new Set();
  for (const row of rows) {
    const id = String(row[index.id] || "");
    ids.add(id);
    updater(row, index);
  }
  return { header, rows, index, ids };
}

const main = updateFile(vocabularyFile, ["id", "lemma", "base_lemma", "part_of_speech", "mongolian_gloss", "sense", "sense_key", "usage_note", "cefr_band", "frequency_band", "example_en", "example_mn", "collocations", "review_status"], (row, index) => {
  const lemma = String(row[index.lemma] || "").toLowerCase();
  if (corrections[lemma]) row[index.mongolian_gloss] = corrections[lemma];
});
if (!main.ids.has("W:capable")) main.rows.push(["W:capable", "capable", "", "word", corrections.capable, "a2-candidate", "", "", "A2", "", "", "", "", "draft"]);
writeFileSync(vocabularyFile, [main.header, ...main.rows].map((row) => row.map(quote).join(",")).join("\n") + "\n");

const candidate = updateFile(candidateFile, ["id", "lemma", "sense", "sense_key", "usage_note", "cefr_band", "mongolian_gloss", "frequency_band", "example_en", "example_mn", "review_status"], (row, index) => {
  const lemma = String(row[index.lemma] || "").toLowerCase();
  if (corrections[lemma]) {
    row[index.mongolian_gloss] = corrections[lemma];
    row[index.review_status] = "imported_draft";
  }
});
if (!candidate.ids.has("W:capable")) candidate.rows.push(["W:capable", "capable", "a2-candidate", "", "", "A2", corrections.capable, "", "", "", "imported_draft"]);
writeFileSync(candidateFile, [candidate.header, ...candidate.rows].map((row) => row.map(quote).join(",")).join("\n") + "\n");
console.log(`Applied ${Object.keys(corrections).length} Mongolian correction entries and added capable.`);
