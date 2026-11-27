import { C } from "./concepts";
import { shuffle } from "./util";

export const KINDS = {
  letter: ["Llisten", "Lcase", "Lword", "Lfirst"],
  word: ["Wen2mn", "Wmn2en", "Wlisten", "Wlmn", "Wspell", "Wmissing", "Wtype"],
  sent: ["Sorder", "Smn", "Sen", "Slisten", "Sdict", "Sgap", "Sgapt", "Stype", "Sfix"],
  gap: ["Gfill"],
};
export const SKILL = {
  Llisten: "listening", Wlisten: "listening", Wlmn: "listening", Slisten: "listening", Sdict: "listening",
  Lcase: "alphabet", Lword: "alphabet", Lfirst: "alphabet",
  Wen2mn: "vocab", Wmn2en: "vocab",
  Smn: "reading", Sen: "reading",
  Wspell: "writing", Wmissing: "writing", Wtype: "writing", Sorder: "writing", Stype: "writing", Sfix: "writing", Sgapt: "writing",
  Sgap: "grammar", Gfill: "grammar",
};
export const KIND_DIFF = { Lcase: 1, Llisten: 1, Lword: 2, Lfirst: 2, Wen2mn: 1, Wmn2en: 2, Wlisten: 1, Wlmn: 2, Wspell: 2, Wmissing: 2, Wtype: 3, Smn: 2, Sen: 2, Slisten: 2, Sdict: 3, Sorder: 3, Stype: 3, Sfix: 3, Sgap: 2, Sgapt: 3, Gfill: 2 };
export const SKILL_MN = { alphabet: "Цагаан толгой", vocab: "Үгсийн сан", reading: "Унших", grammar: "Дүрэм", listening: "Сонсгол", writing: "Бичих" };

// Mongolian "Тэр" does not reveal whether the subject is male or female.
// Accept both English pronouns when the source sentence uses He/She and the
// translation is intentionally gender-neutral.
const sentenceAnswers = (c) => {
  const answers = [c.en];
  if (/^Тэр(?:\s|$)/.test(String(c.mn || "").trim()) && /\b(He|She)\b/.test(c.en)) {
    const other = /\bHe\b/.test(c.en) ? "She" : "He";
    answers.push(c.en.replace(/\b(He|She)\b/, other));
  }
  return answers;
};

// Builds one question about concept c. `pool` = everything the student has been
// taught so far. Wrong answers come ONLY from the pool, so a question can never
// contain something that has not been taught yet.
//
// LISTENING questions: audio first, and NO English text on screen (pictures or
// Mongolian meanings instead), so they test hearing, not spelling.
// WRITING questions: the student PRODUCES English (spells, types or builds it)
// from a Mongolian meaning, a picture or a wrong sentence.
export function makeQ(kind, c, pool) {
  const L = pool.filter((x) => x.type === "letter");
  const W = pool.filter((x) => x.type === "word");
  const S = pool.filter((x) => x.type === "sent");
  const opts = (arr, f, ans, n = 3) => {
    const wrong = [...new Set(shuffle(arr).map(f))].filter((v) => v !== ans).slice(0, n);
    return wrong.length ? shuffle([ans, ...wrong]) : null;
  };
  // Typing is only asked once every letter in the text has been taught
  const have = new Set(L.map((x) => x.up));
  const typeable = (t) => [...t.toUpperCase().replace(/[^A-Z]/g, "")].every((ch) => have.has(ch));
  // the sentence with one taught word blanked out (null if that is not possible)
  const blanked = () => {
    const t = c.target && C["W:" + c.target.toLowerCase()];
    if (!t || !pool.includes(t)) return null;
    const re = new RegExp("\\b" + c.target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
    return re.test(c.en) ? { t, text: c.en.replace(re, "___") } : null;
  };

  let q = null;
  switch (kind) {
    case "Llisten": {
      const o = opts(L, (x) => x.up, c.up);
      if (o) q = { type: "listen", say: c.tts, a: c.up, opts: o, ask: "Сонсоод үсгийг сонго" };
      break;
    }
    case "Lcase": {
      const o = opts(L, (x) => x.lo, c.lo);
      if (o) q = { type: "mc", q: c.up, a: c.lo, opts: o, ask: "Жижиг үсгийг сонго" };
      break;
    }
    case "Lword": {
      const w = C["W:" + c.word];
      const o = opts(L, (x) => x.up, c.up);
      if (w && o && w.en[0].toUpperCase() === c.up) {
        q = { type: "mc", q: w.emoji + " " + w.en, a: c.up, opts: o, ask: "Энэ үг ямар үсгээр эхэлдэг вэ?" };
      }
      break;
    }
    case "Lfirst": {
      // type the first letter of the English word (alphabet recognition, kept out of the writing round)
      const w = C["W:" + c.word];
      if (w && w.en[0].toUpperCase() === c.up) q = { type: "type", q: w.emoji + " " + w.mn, a: c.up, tip: w.en, ask: "Англи үг ямар үсгээр эхэлдэг вэ? Үсгийг бич" };
      break;
    }
    case "Wen2mn": {
      const o = opts(W, (x) => x.mn, c.mn);
      if (o) q = { type: "mc", q: c.emoji + " " + c.en, a: c.mn, opts: o, ask: "Монголоор юу вэ?" };
      break;
    }
    case "Wmn2en": {
      const o = opts(W, (x) => x.en, c.en);
      if (o) q = { type: "mc", q: c.emoji + " " + c.mn, a: c.en, opts: o, ask: "Англиар юу вэ?" };
      break;
    }
    case "Wlisten": {
      // hear the word, pick the PICTURE. Only pictures that belong to exactly one word are used.
      const count = {};
      W.forEach((x) => (count[x.emoji] = (count[x.emoji] || 0) + 1));
      const pics = W.filter((x) => count[x.emoji] === 1);
      if (!pics.includes(c)) break;
      const o = opts(pics, (x) => x.emoji, c.emoji);
      if (o) q = { type: "listen", say: c.en, a: c.emoji, opts: o, tip: c.en + " — " + c.mn, ask: "Сонсоод зөв зургийг сонго" };
      break;
    }
    case "Wlmn": {
      // hear the word, pick its Mongolian meaning
      const o = opts(W, (x) => x.mn, c.mn);
      if (o) q = { type: "listen", say: c.en, a: c.mn, opts: o, tip: c.en, ask: "Сонсоод монгол утгыг нь сонго" };
      break;
    }
    case "Wspell": {
      // WRITING: spell the word from its picture and Mongolian meaning, using letter tiles
      if (c.en.includes(" ")) break;
      const letters = c.en.toLowerCase().split("");
      if (letters.length < 2 || letters.length > 10) break;
      q = { type: "order", q: c.emoji + " " + c.mn, a: letters.join(" "), words: letters, ask: "Үгийг үсгээр нь бич: үсгүүдийг зөв дарааллаар нь дар" };
      break;
    }
    case "Wmissing": {
      // WRITING: a word with one letter missing: type the missing letter.
      // Only a letter that has already been taught is ever blanked out.
      if (c.en.includes(" ")) break;
      const chars = c.en.toLowerCase().split("");
      if (chars.length < 3) break;
      const spots = chars.map((ch, i) => i).filter((i) => have.has(chars[i].toUpperCase()));
      if (!spots.length) break;
      const at = spots[Math.floor(Math.random() * spots.length)];
      const shown = chars.map((ch, i) => (i === at ? "_" : ch)).join(" ");
      q = { type: "type", q: shown, hint: c.emoji + " " + c.mn, a: chars[at], tip: c.en, ask: "Дутуу үсгийг бич" };
      break;
    }
    case "Wtype":
      // WRITING: type the word from its Mongolian meaning
      if (typeable(c.en)) q = { type: "type", q: c.emoji + " " + c.mn, a: c.en, ask: "Англиар бич" };
      break;
    case "Sorder":
      // WRITING: build the sentence from word tiles
      if (c.type === "sent" && c.words?.length) q = { type: "order", q: c.mn, a: c.words.join(" "), answers: sentenceAnswers(c), words: c.words, ask: "Англиар өгүүлбэр байгуул" };
      break;
    case "Stype":
      // WRITING: translate the whole sentence by typing it
      if (c.type === "sent" && typeable(c.en)) q = { type: "type", q: c.mn, a: c.en, answers: sentenceAnswers(c), ask: "Англиар бүтэн өгүүлбэрээр бич" };
      break;
    case "Smn": {
      const o = opts(S, (x) => x.mn, c.mn);
      if (o) q = { type: "mc", q: c.en, a: c.mn, opts: o, ask: "Монголоор юу вэ?" };
      break;
    }
    case "Sen": {
      const o = opts(S, (x) => x.en, c.en);
      if (o) q = { type: "mc", q: c.mn, a: c.en, opts: o, ask: "Англиар юу вэ?" };
      break;
    }
    case "Slisten": {
      // hear a sentence, pick its Mongolian meaning (no English text on screen)
      const o = opts(S, (x) => x.mn, c.mn);
      if (o) q = { type: "listen", say: c.en, a: c.mn, opts: o, tip: c.en, ask: "Сонсоод утгыг нь сонго" };
      break;
    }
    case "Sdict":
      // dictation is the hardest listening step: hear it, type it
      if (typeable(c.en)) q = { type: "dictate", say: c.en, a: c.en, tip: c.mn, ask: "Сонсоод бич" };
      break;
    case "Sfix": {
      // WRITING: a sentence with a wrong am / is / are: type the corrected sentence
      const m = c.type === "sent" && c.en?.match(/\b(am|is|are)\b/i);
      if (!m || !typeable(c.en)) break;
      const others = ["am", "is", "are"].filter((x) => x !== m[1].toLowerCase());
      const pick = others[Math.floor(Math.random() * others.length)];
      const wrong = c.en.replace(m[0], m[0][0] === m[0][0].toUpperCase() ? pick[0].toUpperCase() + pick.slice(1) : pick);
      q = { type: "type", q: wrong, hint: c.mn, a: c.en, answers: sentenceAnswers(c), ask: "Алдааг засаад зөв өгүүлбэрийг бич" };
      break;
    }
    case "Sgap": {
      // choose the missing word; the Mongolian translation is shown so only one answer fits
      const b = blanked();
      const o = b && opts(W, (x) => x.en, b.t.en);
      if (o) q = { type: "mc", q: b.text, hint: c.mn, a: b.t.en, opts: o, ask: "Хоосон зайг бөглө" };
      break;
    }
    case "Sgapt": {
      // WRITING: type the missing word
      const b = blanked();
      if (b && typeable(b.t.en)) q = { type: "type", q: b.text, hint: c.mn, a: b.t.en, ask: "Дутуу үгийг бич" };
      break;
    }
    case "Gfill":
      q = { type: "mc", q: c.q, a: c.a, opts: shuffle(c.opts), tip: c.tip, ask: "Хоосон зайг бөглө" };
      break;
  }
  if (!q) return null;
  const key = kind + "|" + c.id;
  return {
    ...q,
    id: key,
    key,
    kind,
    cid: c.id,
    skill: SKILL[kind],
    level: c.level || "A1",
    topic: c.topic || "general",
    grammarPoints: c.grammarPoints || [],
  };
}

export const fromKey = (key, pool) => {
  const [kind, cid] = key.split("|");
  return C[cid] ? makeQ(kind, C[cid], pool) : null;
};
