import { C } from "./concepts";
import { learnedPool } from "./session";
import { dstr } from "./store";
import { shuffle } from "./util";

export function taughtWords(s) {
  return learnedPool(s).filter((c) => c.type === "word");
}

export function buildDeck(s, size = 10) {
  const cards = s.flashcards || {};
  const words = taughtWords(s);
  const due = shuffle(words.filter((word) => !cards[word.id] || cards[word.id].due <= dstr()));
  const fresh = shuffle(words.filter((word) => !cards[word.id]));
  const old = shuffle(words.filter((word) => cards[word.id] && cards[word.id].due > dstr()));
  const selected = [...due, ...fresh, ...old];
  return selected.filter((word, index, all) => all.findIndex((x) => x.id === word.id) === index).slice(0, size);
}

export function exampleFor(word) {
  const sentence = Object.values(C).find((c) => c.type === "sent" && c.ofWord === word.id);
  return sentence || null;
}
