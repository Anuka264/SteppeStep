// THE COURSE. Add content here and the app builds the questions by itself.
// Run `npm run check` after editing: it warns if a sentence uses a word that
// has not been taught yet (the "teach first" rule).
//
// NOTE: Mongolian text should be reviewed by a Mongolian speaker.

// Names are allowed in any sentence.
export const NAMES = ["Bat", "Sarnai", "Tuya", "Temuulen"];

// [Letter, name (mn), starting sound (mn), example word, word (mn), emoji, speech text]
export const LETTERS = [
  ["A", "эй", "э", "apple", "Алим", "🍎", "ay"],
  ["B", "би", "б", "ball", "Бөмбөг", "⚽", "bee"],
  ["C", "си", "к", "cat", "Муур", "🐱", "see"],
  ["D", "ди", "д", "dog", "Нохой", "🐶", "dee"],
  ["E", "и", "э", "egg", "Өндөг", "🥚", "ee"],
  ["F", "эф", "ф", "fish", "Загас", "🐟", "eff"],
  ["G", "жи", "г", "goat", "Ямаа", "🐐", "gee"],
  ["H", "эйч", "х", "hat", "Малгай", "🎩", "aitch"],
  ["I", "ай", "ай", "ice", "Мөс", "🧊", "eye"],
  ["J", "жэй", "ж", "juice", "Жүүс", "🧃", "jay"],
  ["K", "кэй", "к", "kite", "Цаасан шувуу", "🪁", "kay"],
  ["L", "эл", "л", "lion", "Арслан", "🦁", "el"],
  ["M", "эм", "м", "milk", "Сүү", "🥛", "em"],
  ["N", "эн", "н", "nose", "Хамар", "👃", "en"],
  ["O", "оу", "о", "orange", "Жүрж", "🍊", "oh"],
  ["P", "пи", "п", "pig", "Гахай", "🐷", "pee"],
  ["Q", "кью", "кв", "queen", "Хатан хаан", "👑", "cue"],
  ["R", "ар", "р", "rabbit", "Туулай", "🐰", "are"],
  ["S", "эс", "с", "sun", "Нар", "☀️", "ess"],
  ["T", "ти", "т", "tree", "Мод", "🌳", "tee"],
  ["U", "ю", "а", "umbrella", "Шүхэр", "☂️", "you"],
  ["V", "ви", "в", "van", "Фургон", "🚐", "vee"],
  ["W", "дабл-ю", "в", "water", "Ус", "💧", "double you"],
  ["X", "экс", "кс", "fox", "Үнэг", "🦊", "ex"],
  ["Y", "вай", "й", "yak", "Сарлаг", "🐃", "why"],
  ["Z", "зи", "з", "zebra", "Зебра", "🦓", "zee"],
];

// A word is [English, Mongolian, emoji, example sentence (English), example sentence (Mongolian)].
// The example is optional. A sentence is [English, Mongolian, word to blank out].
// `known` = small function words explained in the rule card (usable in later sentences).
export const UNITS = [
  { id: "abc1", title: "Цагаан толгой: A – E", emoji: "🔤", kind: "letters", from: 0, to: 5 },
  { id: "abc2", title: "Цагаан толгой: F – J", emoji: "🔤", kind: "letters", from: 5, to: 10 },
  { id: "abc3", title: "Цагаан толгой: K – O", emoji: "🔤", kind: "letters", from: 10, to: 15 },
  { id: "abc4", title: "Цагаан толгой: P – T", emoji: "🔤", kind: "letters", from: 15, to: 20 },
  { id: "abc5", title: "Цагаан толгой: U – Z", emoji: "🔤", kind: "letters", from: 20, to: 26 },
  {
    id: "hello", title: "Мэндчилгээ", emoji: "👋", kind: "words",
    words: [
      ["Hello", "Сайн уу", "👋", "Hello, Bat!", "Сайн уу, Бат!"],
      ["Goodbye", "Баяртай", "🙋", "Goodbye, Sarnai.", "Баяртай, Сарнай."],
      ["Thank you", "Баярлалаа", "🙏", "Thank you, Bat.", "Баярлалаа, Бат."],
      ["Please", "Гуйя", "🥺", "Yes, please.", "Тийм ээ, гуйя."],
      ["Sorry", "Уучлаарай", "😔", "Sorry, Sarnai.", "Уучлаарай, Сарнай."],
      ["Yes", "Тийм", "✅", "Yes, thank you.", "Тийм ээ, баярлалаа."],
      ["No", "Үгүй", "❌", "No, thank you.", "Үгүй, баярлалаа."],
    ],
  },
  {
    id: "pron", title: "Би, чи, тэр…", emoji: "🧍", kind: "words",
    words: [["I", "Би", "🙋"], ["you", "Чи", "👉"], ["he", "Тэр (эр)", "👨"], ["she", "Тэр (эм)", "👩"], ["we", "Бид", "👫"], ["they", "Тэд", "👥"]],
  },
  {
    id: "tobe", title: "I am · You are · He is", emoji: "🧩", kind: "grammar",
    known: ["am", "is", "are", "a"],
    rule: {
      title: "am, is, are гэж юу вэ?",
      body: [
        "Англи хэлэнд өгүүлбэр бүрт «байна / бол» гэсэн утгатай үг заавал орно.",
        "I → am:  I am fine.",
        "You, We, They → are:  You are a teacher.",
        "He, She → is:  He is a student.",
        "Монголоор «Би сурагч» гэхэд «байна» хэрэггүй, харин англиар I am a student гэж хэлнэ.",
        "a гэдэг нь «нэг» гэсэн жижиг үг: a student, a teacher.",
      ],
    },
    words: [["fine", "Сайн", "😊"], ["tired", "Ядарсан", "😴"], ["student", "Сурагч", "🧑‍🎓"], ["teacher", "Багш", "🧑‍🏫"]],
    sents: [
      ["I am fine", "Би сайн байна", "fine"],
      ["I am tired", "Би ядарсан байна", "tired"],
      ["I am a student", "Би сурагч", "student"],
      ["You are a teacher", "Чи багш", "teacher"],
      ["He is a student", "Тэр сурагч", "student"],
      ["She is fine", "Тэр сайн байна", "fine"],
    ],
    gaps: [
      ["I ___ a student.", "am", ["am", "is", "are"], "I үгтэй хамт am: I am."],
      ["You ___ a teacher.", "are", ["am", "is", "are"], "You үгтэй хамт are: You are."],
      ["He ___ tired.", "is", ["am", "is", "are"], "He / She-тэй хамт is: He is."],
      ["She ___ fine.", "is", ["am", "is", "are"], "He / She-тэй хамт is: She is."],
      ["They ___ tired.", "are", ["am", "is", "are"], "They-тэй хамт are: They are."],
    ],
  },
  {
    id: "num", title: "Тоо 1 – 10 ба нас", emoji: "🔢", kind: "words",
    words: [
      ["One", "Нэг", "1️⃣", "He is one.", "Тэр нэг настай."],
      ["Two", "Хоёр", "2️⃣", "She is two.", "Тэр хоёр настай."],
      ["Three", "Гурав", "3️⃣", "I am three.", "Би гурван настай."],
      ["Four", "Дөрөв", "4️⃣", "He is four.", "Тэр дөрвөн настай."],
      ["Five", "Тав", "5️⃣", "I am five.", "Би таван настай."],
      ["Six", "Зургаа", "6️⃣", "She is six.", "Тэр зургаан настай."],
      ["Seven", "Долоо", "7️⃣", "He is seven.", "Тэр долоон настай."],
      ["Eight", "Найм", "8️⃣", "You are eight.", "Чи найман настай."],
      ["Nine", "Ес", "9️⃣", "We are nine.", "Бид есөн настай."],
      ["Ten", "Арав", "🔟", "They are ten.", "Тэд арван настай."],
    ],
  },
];
