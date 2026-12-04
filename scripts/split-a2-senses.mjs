// Split the highest-risk polysemous A2 entries into sense-specific rows.
// The first sense keeps the original ID so existing lesson references remain
// valid; additional senses receive stable suffix IDs.
import { readFileSync, writeFileSync } from "node:fs";

const files = ["data/vocabulary.csv", "data/review/a2-candidate-lemmas.csv"];
const splits = {
  case: [
    ["", "тохиолдол / нөхцөл", "situation", "Нөхцөл байдал эсвэл тодорхой тохиолдол."],
    ["legal", "хэрэг", "legal-matter", "Хууль, хэрэг явдлын тухайд хэрэглэнэ."],
    ["container", "цүнх / чемодан / хайрцаг", "container", "Юм хийх сав, хайрцаг, цүнхний утга."],
    ["grammar", "тийн ялгал", "grammar-case", "Дүрмийн нэр томьёо; noun case."],
  ],
  draw: [
    ["", "зурах", "sketch", "Зураг зурах үйлдэл."],
    ["pull", "татах / чирэх", "pull", "Юмыг өөр рүүгээ татах, чирэх."],
    ["tie", "тэнцэх", "tie-game", "Тоглолтын оноо тэнцэх."],
    ["lottery", "сугалаа", "lottery", "Сугалаа эсвэл raffle гэсэн нэр үг."],
  ],
  mean: [
    ["", "гэсэн үг / зорих", "signify-or-intend", "Утга илэрхийлэх эсвэл зорилго тавих үйл үг."],
    ["unkind", "муухай / харгис", "unkind", "Хүнтэй муухай, харгис харьцах тэмдэг нэр."],
    ["stingy", "харамч", "stingy", "Мөнгө, зүйлээ хуваалцах дургүй тэмдэг нэр."],
    ["average", "дундаж", "average", "Тоон дундаж утга."],
  ],
  treat: [
    ["", "дайллага / зоог / зугаа / амттан", "special-pleasure", "Тусгай зоог, амттан эсвэл зугаа гэсэн нэр үг."],
    ["pay", "даах", "pay-for-someone", "Бусдын төлбөрийг төлөх; my treat."],
    ["interpersonal", "харьцах / хандах", "interpersonal", "Хэн нэгэнд хэрхэн хандах, харьцах."],
    ["medical", "эмчлэх / эмнэх", "medical", "Өвчин, өвчтөнийг эмчлэх."],
    ["process", "боловсруулах", "process-material", "Материал, бодисыг боловсруулах."],
  ],
  screen: [
    ["", "дэлгэц / самбар", "display", "Дэлгэц эсвэл мэдээлэл харуулах самбар."],
    ["partition", "халхавч", "partition", "Тусгаарлах, халхлах дэлгэц."],
    ["mesh", "тор", "mesh", "Цонхны тор, шүүлтүүрэн тор."],
    ["filter", "шигших", "filter-verb", "Шигших, шүүх үйл үг."],
  ],
  block: [
    ["", "хаах", "obstruct", "Зам, нэвтрэх боломжийг хаах үйл үг."],
    ["section", "блок", "section-unit", "Хэсэг, нэгж гэсэн нэр үг."],
    ["cube", "шоо", "cube", "Шоо хэлбэрийн биет."],
    ["timber", "гуалин", "timber", "Боловсруулаагүй модон гуалин."],
  ],
  property: [
    ["", "өмч / өмч хөрөнгө / эд хөрөнгө", "ownership", "Эзэмшил, өмч хөрөнгө."],
    ["real-estate", "үл хөдлөх хөрөнгө", "real-estate", "Газар, барилга зэрэг үл хөдлөх хөрөнгө."],
    ["characteristic", "шинж чанар", "characteristic", "Бодис, зүйл, системийн шинж чанар."],
  ],
  point: [
    ["", "газар", "place-spot", "Газар, цэг, байршил."],
    ["idea", "санаа / гол санаа", "main-idea", "Яриа, тайлбарын гол санаа."],
    ["score", "оноо", "score", "Тоглоом, шалгалтын оноо."],
    ["verb", "заах", "point-verb", "Хуруугаараа заах, чиглүүлэх үйл үг."],
  ],
  interest: [
    ["", "сонирхол", "curiosity", "Сонирхол, анхаарал татсан зүйл."],
    ["finance", "хүү", "finance", "Зээл, хадгаламжийн санхүүгийн хүү."],
  ],
  apply: [
    ["", "өргөдөл гаргах", "application", "Ажил, хөтөлбөрт өргөдөл гаргах."],
    ["use", "хэрэглэх / ашиглах", "use-method", "Дүрэм, арга, хэрэгслийг хэрэглэх."],
  ],
  free: [
    ["", "завтай / чөлөөтэй", "available", "Цаг завтай, хязгаарлалтаас чөлөөтэй."],
    ["no-cost", "үнэгүй", "no-cost", "Төлбөр төлөхгүй."],
  ],
  handle: [
    ["", "зохицуулах", "manage", "Асуудал, нөхцөл байдлыг зохицуулах."],
    ["object", "бариул", "grip", "Юм барих хэсэг буюу бариул."],
  ],
  close: [
    ["", "хаах / хаалттай", "shut", "Хаах үйл үг эсвэл хаалттай тэмдэг нэр."],
    ["near", "ойр", "near", "Зай бага, ойрхон гэсэн тэмдэг нэр."],
  ],
  collect: [
    ["", "цуглуулах", "gather", "Олон зүйл нэг дор цуглуулах."],
    ["pickup", "авах", "pick-up", "Тодорхой зүйл, хүнийг очиж авах."],
  ],
  produce: [
    ["", "үйлдвэрлэх", "manufacture", "Бараа, бүтээгдэхүүн үйлдвэрлэх."],
    ["create", "үйлдэх / боловсруулах", "create-or-process", "Юм хийх, материал боловсруулах."],
  ],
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
let created = 0;
for (const file of files) {
  const rows = parseCsv(readFileSync(file, "utf8"));
  const header = rows.shift() || [];
  const index = Object.fromEntries(header.map((name, position) => [name, position]));
  const next = [];
  for (const row of rows) {
    const lemma = String(row[index.lemma] || "").toLowerCase();
    const definitions = splits[lemma];
    if (!definitions) { next.push(row); continue; }
    const currentSenseKey = String(row[index.sense_key] || "");
    if (definitions.some(([, , senseKey]) => senseKey === currentSenseKey)) {
      next.push(row);
      continue;
    }
    const baseId = String(row[index.id] || "");
    for (const [suffix, gloss, senseKey, usageNote] of definitions) {
      const copy = [...row];
      copy[index.id] = suffix ? `${baseId}-${suffix}` : baseId;
      copy[index.mongolian_gloss] = gloss;
      if (index.sense_key !== undefined) copy[index.sense_key] = senseKey;
      if (index.usage_note !== undefined) copy[index.usage_note] = usageNote;
      next.push(copy);
      created += 1;
    }
  }
  writeFileSync(file, [header, ...next].map((row) => row.map(quote).join(",")).join("\n") + "\n");
}
console.log(`Created ${created} sense-specific rows across the catalog and candidate mirror.`);
