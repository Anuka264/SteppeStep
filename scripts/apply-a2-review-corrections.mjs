// Apply the human-reviewed A2 glossary corrections. This intentionally edits
// only the draft catalog and candidate mirror; examples and lesson release
// status remain unchanged until the sense pass is complete.
import { readFileSync, writeFileSync } from "node:fs";

const files = ["data/vocabulary.csv", "data/review/a2-candidate-lemmas.csv"];

const glosses = {
  prison: "шорон / хорих анги", cousin: "үеэл", bucket: "хувин", feather: "өд", ankle: "шагай",
  article: "өгүүлэл / нийтлэл", argument: "маргаан / аргумент", benefit: "ашиг тус", cancel: "цуцлах",
  calculator: "тооны машин", natural: "байгалийн", interest: "сонирхол / хүү", apply: "өргөдөл гаргах / хэрэглэх",
  free: "завтай / чөлөөтэй / үнэгүй", handle: "зохицуулах / бариул", hold: "барих",
  encourage: "урамшуулах / зоригжуулах", elevator: "лифт", forecast: "урьдчилсан мэдээ", district: "дүүрэг",
  city: "хот", sure: "итгэлтэй", general: "ерөнхий", difference: "ялгаа", generous: "өгөөмөр", along: "дагуу",
  either: "аль нэг нь", took: "авсан", staircase: "шат", sailing: "дарвуулт онгоцоор аялах", swimming: "сэлэлт",
  orchestra: "найрал хөгжим", identity: "хувь хүний онцлог", disabled: "хөгжлийн бэрхшээлтэй", custom: "заншил",
  statement: "мэдэгдэл", presentation: "илтгэл / танилцуулга", produce: "үйлдвэрлэх / үйлдэх / боловсруулах",
  quality: "чанар", fair: "шударга / боломжийн", favorite: "дуртай", willing: "бэлэн / хүсэлтэй", leather: "савхи",
  kindness: "сайхан сэтгэл", pavement: "явган хүний зам / замын хучилт", close: "хаах / хаалттай / ойр",
  collect: "цуглуулах / авах", western: "барууны", change: "хариу мөнгө / өөрчлөлт", failure: "бүтэлгүйтэл",
  fault: "буруу / согог", simple: "энгийн / хялбар", normal: "хэвийн / ердийн", typical: "ердийн / жишиг",
  drawer: "шургуулга", shelf: "тавиур", document: "бичиг баримт", bottom: "доод хэсэг", minimum: "хамгийн бага",
  special: "онцгой", specific: "тодорхой", base: "суурь", basic: "үндсэн", main: "гол",
  operation: "үйл ажиллагаа", process: "явц / боловсруулах үйл явц", comment: "тайлбар", review: "хянан үзлэг / тойм",
  accept: "хүлээн авах / зөвшөөрөх", admit: "хүлээн зөвшөөрөх / элсүүлэх", contain: "агуулах",
  include: "багтаах / оруулах", enter: "нэвтрэх / орох", upload: "байршуулах", bicycle: "унадаг дугуй",
  circle: "тойрог", awake: "сэрсэн", cool: "сэрүүн", comfort: "тав тух", danger: "аюул", success: "амжилт",
  garage: "гараж", coast: "эрэг", environment: "орчин", list: "жагсаалт", return: "буцах / буцаах",
  notice: "анзаарах", adult: "насанд хүрсэн хүн", audience: "үзэгчдийн бүлэг", reserve: "нөөц",
  empty: "хоосон", number: "дугаар", period: "хугацаа", reason: "шалтгаан", score: "оноо", note: "тэмдэглэл",
  growth: "өсөлт", guide: "заавар", wonderful: "гайхалтай", discovery: "нээлт",
  mean: "гэсэн үг / зорих / муухай / харгис / харамч / дундаж",
  treat: "дайллага / зоог / зугаа / амттан / даах / харьцах / эмчлэх / боловсруулах",
};

const partOfSpeech = {
  comfort: "noun", danger: "noun", success: "noun", garage: "noun", coast: "noun", environment: "noun",
  list: "noun", adult: "noun", audience: "noun", identity: "noun", statement: "noun", presentation: "noun",
  quality: "noun", benefit: "noun", difference: "noun", kindness: "noun", property: "noun", process: "noun",
  return: "verb", notice: "verb", apply: "verb", cancel: "verb", collect: "verb", encourage: "verb",
  handle: "verb", hold: "verb", produce: "verb", replace: "verb", contain: "verb", include: "verb", enter: "verb",
  upload: "verb", change: "verb", accept: "verb", admit: "verb", treat: "verb", support: "verb",
};

const senseMeta = {
  article: ["written-publication", "өгүүлэл эсвэл нийтлэл; гарчиг биш"],
  argument: ["disagreement-or-claim", "маргаан эсвэл аргумент; баталгаа биш"],
  apply: ["application-or-use", "өргөдөл гаргах; дүрэм, арга хэрэглэхдээ хэрэглэх"],
  free: ["availability-or-cost", "завтай/чөлөөтэй эсвэл төлбөргүй; өгүүлбэрийн нөхцлөөр ялгана"],
  interest: ["curiosity-or-finance", "сонирхол; санхүүгийн утгаар хүү"],
  handle: ["manage-or-grip", "асуудлыг зохицуулах эсвэл бариул; аргалах гэсэн утга биш"],
  close: ["shut-or-near", "хаах/хаалттай эсвэл ойр; үйл үг ба тэмдэг нэрийн ялгааг шалгана"],
  collect: ["gather-or-pickup", "цуглуулах нь үндсэн утга; авах нь нөхцөлөөс хамаарна"],
  produce: ["manufacture-or-process", "үйлдвэрлэх, үйлдэх, боловсруулах; илэрхийлэх утгыг энд хэрэглэхгүй"],
  quality: ["quality-noun", "нэр үг; чанарын collocation-уудыг тусад нь заана"],
  mean: ["meaning-or-attitude", "гэсэн үг/зорих, муухай/харгис, харамч, дундаж утгыг тусад нь заана"],
  treat: ["treat-context", "амттан/зоог, төлөх, харьцах, эмчлэх утгуудыг өгүүлбэрээр ялгана"],
  case: ["case-context", "тохиолдол, хууль, сав, дүрмийн тийн ялгалын утгыг тусад нь заана"],
  draw: ["draw-context", "зурах, татах, тэнцэх, сугалаа гэсэн утгуудыг тусад нь заана"],
  screen: ["screen-context", "дэлгэц, халхавч, тор, шигших утгыг тусад нь заана"],
  block: ["block-context", "хаах, блок, шоо, гуалин гэсэн утгыг тусад нь заана"],
  property: ["property-context", "өмч хөрөнгө эсвэл шинж чанарын утгыг тусад нь заана"],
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
const normalize = (value) => {
  let result = String(value ?? "").trim();
  result = result.replace(/^\*\s*|\s*\*\s*\/$/g, "").trim();
  result = result.replace(/[,:·]+$/g, "").trim();
  result = result.replace(/[;,]+/g, " / ").replace(/\s*\/\s*/g, " / ").replace(/\s{2,}/g, " ").trim();
  if (result === "(Хоосон)") result = "хоосон";
  if (result === "Discovery") result = "нээлт";
  if (result === "Gaihaltai") result = "гайхалтай";
  if (result && result === result.toUpperCase() && /[А-ЯӨҮ]/.test(result)) result = result.toLowerCase();
  return result;
};

let updated = 0;
for (const file of files) {
  const rows = parseCsv(readFileSync(file, "utf8"));
  const header = rows.shift() || [];
  const index = Object.fromEntries(header.map((name, position) => [name, position]));
  const next = [];
  for (const row of rows) {
    const id = String(row[index.id] || "");
    const lemma = String(row[index.lemma] || "").toLowerCase();
    if (file === "data/vocabulary.csv" && id === "W:bat") { updated += 1; continue; }
    const before = JSON.stringify(row);
    if (glosses[lemma]) row[index.mongolian_gloss] = glosses[lemma];
    else row[index.mongolian_gloss] = normalize(row[index.mongolian_gloss]);
    if (partOfSpeech[lemma] && index.part_of_speech !== undefined) row[index.part_of_speech] = partOfSpeech[lemma];
    if (senseMeta[lemma]) {
      if (index.sense_key !== undefined) row[index.sense_key] = senseMeta[lemma][0];
      if (index.usage_note !== undefined) row[index.usage_note] = senseMeta[lemma][1];
    }
    if (JSON.stringify(row) !== before) updated += 1;
    next.push(row);
  }
  writeFileSync(file, [header, ...next].map((row) => row.map(quote).join(",")).join("\n") + "\n");
}

console.log(`Applied A2 review corrections (${updated} changed or removed rows).`);
