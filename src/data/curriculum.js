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
  { id: "abc1", title: "Цагаан толгой: A – E", emoji: "🔤", kind: "letters", from: 0, to: 5, level: "A1", topic: "alphabet", grammarPoints: [] },
  { id: "abc2", title: "Цагаан толгой: F – J", emoji: "🔤", kind: "letters", from: 5, to: 10, level: "A1", topic: "alphabet", grammarPoints: [] },
  { id: "abc3", title: "Цагаан толгой: K – O", emoji: "🔤", kind: "letters", from: 10, to: 15, level: "A1", topic: "alphabet", grammarPoints: [] },
  { id: "abc4", title: "Цагаан толгой: P – T", emoji: "🔤", kind: "letters", from: 15, to: 20, level: "A1", topic: "alphabet", grammarPoints: [] },
  { id: "abc5", title: "Цагаан толгой: U – Z", emoji: "🔤", kind: "letters", from: 20, to: 26, level: "A1", topic: "alphabet", grammarPoints: [] },
  {
    id: "hello", title: "Мэндчилгээ", emoji: "👋", kind: "words",
    level: "A1", topic: "greetings", grammarPoints: [],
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
    level: "A1", topic: "pronouns", grammarPoints: [],
    words: [["I", "Би", "🙋"], ["you", "Чи", "👉"], ["he", "Тэр (эр)", "👨"], ["she", "Тэр (эм)", "👩"], ["we", "Бид", "👫"], ["they", "Тэд", "👥"]],
  },
  {
    id: "tobe", title: "I am · You are · He is", emoji: "🧩", kind: "grammar",
    level: "A1", topic: "introductions", grammarPoints: ["be-positive"],
    known: ["am", "is", "are", "a"],
    rule: {
      title: "am, is, are гэж юу вэ?",
      body: [
        "Хүн эсвэл зүйлийг хэн, ямар болохыг хэлэхдээ англиар am / is / are хэрэглэнэ.",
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
    level: "A1", topic: "numbers-and-age", grammarPoints: ["be-positive"],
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
  {
    id: "colors", title: "Өнгө ба тэмдэг нэр", emoji: "🎨", kind: "grammar",
    level: "A1", topic: "colors-and-adjectives", grammarPoints: ["adjective-before-noun", "be-adjective"],
    known: ["the", "is", "a"],
    rule: {
      title: "Тэмдэг нэрийн байрлал",
      body: [
        "Англи хэлэнд тэмдэг нэр ихэвчлэн нэр үгийн өмнө орно: a red ball — улаан бөмбөг.",
        "It is red гэвэл «Энэ улаан байна» гэсэн утгатай. Өнгө болон big / small зэрэг үг нь юмыг тодорхойлно.",
      ],
    },
    words: [
      ["red", "Улаан", "🔴", "The apple is red.", "Алим улаан байна."],
      ["blue", "Цэнхэр", "🔵", "The hat is blue.", "Малгай цэнхэр байна."],
      ["green", "Ногоон", "🟢", "The tree is green.", "Мод ногоон байна."],
      ["yellow", "Шар", "🟡", "The sun is yellow.", "Нар шар байна."],
      ["black", "Хар", "⚫", "The cat is black.", "Муур хар байна."],
      ["white", "Цагаан", "⚪", "The egg is white.", "Өндөг цагаан байна."],
      ["big", "Том", "🐘", "The dog is big.", "Нохой том байна."],
      ["small", "Жижиг", "🐭", "The ball is small.", "Бөмбөг жижиг байна."],
    ],
  },
  {
    id: "family", title: "Гэр бүл", emoji: "👨‍👩‍👧‍👦", kind: "words",
    level: "A1", topic: "family", grammarPoints: ["be-positive"],
    known: ["the", "is"],
    words: [
      ["mother", "Ээж", "👩", "The mother is kind.", "Ээж сайхан сэтгэлтэй."],
      ["father", "Аав", "👨", "The father is happy.", "Аав аз жаргалтай байна."],
      ["sister", "Эгч", "👧", "The sister is kind.", "Эгч сайхан сэтгэлтэй."],
      ["brother", "Ах", "👦", "The brother is happy.", "Ах аз жаргалтай байна."],
      ["grandmother", "Эмээ", "👵", "The grandmother is kind.", "Эмээ сайхан сэтгэлтэй."],
      ["grandfather", "Өвөө", "👴", "The grandfather is happy.", "Өвөө аз жаргалтай байна."],
      ["baby", "Нялх хүүхэд", "👶", "The baby is small.", "Нялх хүүхэд жижиг."],
      ["child", "Хүүхэд", "🧒", "The child is happy.", "Хүүхэд аз жаргалтай байна."],
      ["family", "Гэр бүл", "🏠", "A big family.", "Өнөр өтгөн гэр бүл."],
      ["kind", "Сайхан сэтгэлтэй", "💛", "The teacher is kind.", "Багш сайхан сэтгэлтэй."],
      ["happy", "Аз жаргалтай", "😊", "The student is happy.", "Сурагч аз жаргалтай байна."],
    ],
  },
  {
    id: "possessives", title: "Миний, чиний, түүний", emoji: "🧳", kind: "grammar",
    level: "A1", topic: "possessives", grammarPoints: ["possessive-adjectives"],
    known: ["is", "a"],
    rule: {
      title: "Хэнийх вэ?",
      body: [
        "my = миний, your = чиний / таны, his = түүний (эрэгтэй хүний), her = түүний (эмэгтэй хүний).",
        "Эдгээр үг нэр үгийн өмнө орно: my book, her bag. Англи хэлэнд his / her нь эзэмшигчийг заана.",
      ],
    },
    words: [
      ["my", "Миний", "🙋", "My book is big.", "Миний ном том."],
      ["your", "Чиний / таны", "👉", "Your bag is small.", "Чиний цүнх жижиг."],
      ["his", "Түүний (эрэгтэй)", "👦", "His bike is big.", "Түүний дугуй том."],
      ["her", "Түүний (эмэгтэй)", "👧", "Her name is Sarnai.", "Түүний нэр Сарнай."],
      ["book", "Ном", "📘"],
      ["bag", "Цүнх", "🎒"],
      ["bike", "Дугуй", "🚲"],
      ["name", "Нэр", "🏷️"],
    ],
  },
  {
    id: "demonstratives", title: "Энэ, тэр ба олон тоо", emoji: "👆", kind: "grammar",
    level: "A1", topic: "demonstratives-and-plurals", grammarPoints: ["this-that", "regular-plurals"],
    known: ["is", "are", "a"],
    rule: {
      title: "Ойр, хол зүйлсийг заах",
      body: [
        "this = энэ (ойр, ганц зүйл), that = тэр (хол, ганц зүйл).",
        "these = эдгээр (ойр, олон зүйл), those = тэдгээр (хол, олон зүйл).",
        "Ихэнх нэр үгийн олон тоог -s залгаж үүсгэнэ: book → books. Ганц зүйлтэй is, олон зүйлтэй are хэрэглэнэ.",
      ],
    },
    words: [
      ["this", "Энэ", "👇", "This is a book.", "Энэ бол ном."],
      ["that", "Тэр", "👉", "That is a bag.", "Тэр бол цүнх."],
      ["these", "Эдгээр", "👇👇", "These are hats.", "Эдгээр бол малгайнууд."],
      ["those", "Тэдгээр", "👉👉", "Those are cats.", "Тэдгээр бол муурнууд."],
      ["books", "Номууд", "📚", "My books are big.", "Миний номууд том."],
      ["bags", "Цүнхнүүд", "👜", "Her bags are small.", "Түүний цүнхнүүд жижиг."],
      ["hats", "Малгайнууд", "🎩", "The hats are big.", "Малгайнууд том."],
      ["cats", "Муурнууд", "🐈", "The cats are small.", "Муурнууд жижиг."],
    ],
  },
  {
    id: "animals", title: "Амьтад", emoji: "🐎", kind: "words",
    level: "A1", topic: "animals", grammarPoints: ["be-positive", "adjective-before-noun"],
    known: ["a", "the", "is"],
    words: [
      ["horse", "Морь", "🐎", "A horse is big.", "Морь том."],
      ["sheep", "Хонь", "🐑", "A sheep is white.", "Хонь цагаан."],
      ["cow", "Үхэр", "🐄", "A cow is big.", "Үхэр том."],
      ["camel", "Тэмээ", "🐫", "A camel is tall.", "Тэмээ өндөр."],
      ["bear", "Баавгай", "🐻", "A bear is big.", "Баавгай том."],
      ["wolf", "Чоно", "🐺", "A wolf is black.", "Чоно хар."],
      ["eagle", "Бүргэд", "🦅", "The eagle is big.", "Бүргэд том."],
      ["mouse", "Хулгана", "🐭", "The mouse is small.", "Хулгана жижиг."],
      ["tall", "Өндөр", "📏", "The teacher is tall.", "Багш өндөр."],
    ],
    sents: [
      ["A yak is big", "Сарлаг том", "yak"],
      ["A goat is small", "Ямаа жижиг", "goat"],
    ],
  },
];
