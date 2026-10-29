import { C } from "./concepts";
import { shuffle } from "./util";

export const KINDS = {
  letter: ["Llisten", "Lcase", "Lword"],
  word: ["Wen2mn", "Wmn2en", "Wlisten", "Wtype"],
  sent: ["Sorder", "Smn", "Sen", "Slisten", "Sdict", "Sgap"],
  gap: ["Gfill"],
};
export const SKILL = {
  Llisten: "listening", Wlisten: "listening", Slisten: "listening",
  Lcase: "alphabet", Lword: "alphabet",
  Wen2mn: "vocab", Wmn2en: "vocab",
  Smn: "reading", Sen: "reading",
  Wtype: "writing", Sorder: "writing", Sdict: "writing",
  Sgap: "grammar", Gfill: "grammar",
};
export const KIND_DIFF = { Lcase: 1, Llisten: 1, Lword: 2, Wen2mn: 1, Wmn2en: 2, Wlisten: 2, Wtype: 3, Smn: 2, Sen: 2, Slisten: 2, Sdict: 3, Sorder: 3, Sgap: 2, Gfill: 2 };
export const SKILL_MN = { alphabet: "Цагаан толгой", vocab: "Үгсийн сан", reading: "Унших", grammar: "Дүрэм", listening: "Сонсгол", writing: "Бичих" };

// Builds one question about concept c. `pool` = everything the student has been
// taught so far. Wrong answers come ONLY from the pool, so a question can never
// contain something that has not been taught yet.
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
      const o = opts(W, (x) => x.en, c.en);
      if (o) q = { type: "listen", say: c.en, a: c.en, opts: o, ask: "Сонсоод зөв үгийг сонго" };
      break;
    }
    case "Wtype":
      if (typeable(c.en)) q = { type: "type", q: c.emoji + " " + c.mn, a: c.en, ask: "Англиар бич" };
      break;
    case "Sorder":
      q = { type: "order", q: c.mn, a: c.words.join(" "), words: c.words, ask: "Англиар өгүүлбэр байгуул" };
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
      const o = opts(S, (x) => x.en, c.en);
      if (o) q = { type: "listen", say: c.en, a: c.en, opts: o, ask: "Сонсоод өгүүлбэрийг сонго" };
      break;
    }
    case "Sdict":
      if (typeable(c.en)) q = { type: "dictate", say: c.en, a: c.en, ask: "Сонсоод бич" };
      break;
    case "Sgap": {
      // blank out one taught word; the Mongolian translation is shown so only one answer fits
      const t = c.target && C["W:" + c.target.toLowerCase()];
      if (!t || !pool.includes(t)) break;
      const re = new RegExp("\\b" + c.target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
      if (!re.test(c.en)) break;
      const o = opts(W, (x) => x.en, t.en);
      if (o) q = { type: "mc", q: c.en.replace(re, "___"), hint: c.mn, a: t.en, opts: o, ask: "Хоосон зайг бөглө" };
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
