// Every question is tagged: skill, topic, diff (1-3), type, grammar tip (Mongolian).
// type: mc | type | order | listen
export const ITEMS = [
  // ---- vocabulary ----
  { id: "v1", skill: "vocab", topic: "animals", diff: 1, type: "mc", q: "Dog", a: "Нохой", opts: ["Нохой", "Муур", "Морь", "Хонь"], ask: "Монголоор юу вэ?" },
  { id: "v2", skill: "vocab", topic: "food", diff: 1, type: "mc", q: "Water", a: "Ус", opts: ["Ус", "Сүү", "Цай", "Талх"], ask: "Монголоор юу вэ?" },
  { id: "v3", skill: "vocab", topic: "family", diff: 1, type: "mc", q: "Нялх хүүхэд", a: "Baby", opts: ["Baby", "Friend", "Teacher", "Mother"], ask: "Англиар юу вэ?" },
  { id: "v4", skill: "vocab", topic: "food", diff: 1, type: "type", q: "Талх", a: "bread", ask: "Англиар бич" },
  { id: "v5", skill: "vocab", topic: "food", diff: 1, type: "type", q: "Сүү", a: "milk", ask: "Англиар бич" },
  { id: "v6", skill: "vocab", topic: "actions", diff: 2, type: "mc", q: "Sleep", a: "Унт", opts: ["Унт", "Уу", "Ид", "Гүй"], ask: "Монголоор юу вэ?" },
  { id: "v7", skill: "vocab", topic: "family", diff: 2, type: "mc", q: "Grandmother", a: "Эмээ", opts: ["Эмээ", "Өвөө", "Ээж", "Аав"], ask: "Монголоор юу вэ?" },
  { id: "v8", skill: "vocab", topic: "people", diff: 2, type: "type", q: "Багш", a: "teacher", ask: "Англиар бич" },
  // ---- listening ----
  { id: "l1", skill: "listening", topic: "food", diff: 1, type: "listen", say: "apple", a: "Apple", opts: ["Apple", "Table", "Water", "Teacher"] },
  { id: "l2", skill: "listening", topic: "greetings", diff: 2, type: "listen", say: "Good morning", a: "Good morning", opts: ["Good morning", "Good night", "Goodbye", "Thank you"] },
  { id: "l3", skill: "listening", topic: "greetings", diff: 3, type: "listen", say: "How are you", a: "How are you", opts: ["How are you", "Who are you", "How old are you", "Where are you"] },
  // ---- grammar ----
  { id: "g1", skill: "grammar", topic: "to-be", diff: 1, type: "mc", q: "I ___ a student.", a: "am", opts: ["am", "is", "are"], ask: "Хоосон зайг бөглө", tip: "“I” үгтэй хамт am хэрэглэнэ: I am." },
  { id: "g2", skill: "grammar", topic: "to-be", diff: 1, type: "mc", q: "She ___ happy.", a: "is", opts: ["am", "is", "are"], ask: "Хоосон зайг бөглө", tip: "He / She / It-тэй хамт is хэрэглэнэ: She is." },
  { id: "g3", skill: "grammar", topic: "to-be", diff: 1, type: "mc", q: "They ___ friends.", a: "are", opts: ["am", "is", "are"], ask: "Хоосон зайг бөглө", tip: "You / We / They-тэй хамт are хэрэглэнэ: They are." },
  { id: "g4", skill: "grammar", topic: "word-order", diff: 2, type: "order", q: "Би талх иднэ", a: "I eat bread", words: ["I", "eat", "bread"], ask: "Англиар өгүүлбэр байгуул", tip: "Англи хэлэнд үйл үг дунд ордог: I eat bread. Монголд төгсгөлд нь: иднэ." },
  { id: "g5", skill: "grammar", topic: "word-order", diff: 2, type: "order", q: "Энэ бол ном", a: "This is a book", words: ["This", "is", "a", "book"], ask: "Англиар өгүүлбэр байгуул", tip: "Англи хэлэнд a / an байдаг, монголд байдаггүй: a book." },
  { id: "g6", skill: "grammar", topic: "articles", diff: 2, type: "mc", q: "I have ___ apple.", a: "an", opts: ["a", "an", "the"], ask: "Хоосон зайг бөглө", tip: "Эгшиг дуугаар эхэлсэн үгийн өмнө an: an apple." },
  { id: "g7", skill: "grammar", topic: "articles", diff: 2, type: "mc", q: "I have ___ cat.", a: "a", opts: ["a", "an"], ask: "Хоосон зайг бөглө", tip: "Гийгүүлэгчээр эхэлсэн үгийн өмнө a: a cat." },
  { id: "g8", skill: "grammar", topic: "plurals", diff: 2, type: "mc", q: "I see two ___.", a: "dogs", opts: ["dog", "dogs"], ask: "Хоосон зайг бөглө", tip: "Нэгээс олон бол үгийн ард -s залгана: two dogs." },
  { id: "g9", skill: "grammar", topic: "to-be", diff: 3, type: "mc", q: "My mother ___ a doctor.", a: "is", opts: ["is", "are", "am"], ask: "Хоосон зайг бөглө", tip: "Нэг хүн (mother) бол is хэрэглэнэ." },
  { id: "g10", skill: "grammar", topic: "there-is", diff: 3, type: "mc", q: "There ___ two cats.", a: "are", opts: ["is", "are"], ask: "Хоосон зайг бөглө", tip: "Олон тоотой хамт There are: There are two cats." },
  { id: "g11", skill: "grammar", topic: "word-order", diff: 3, type: "order", q: "Миний нэр Бат", a: "My name is Bat", words: ["My", "name", "is", "Bat"], ask: "Англиар өгүүлбэр байгуул", tip: "My name is ... гэж өөрийгөө танилцуулна." },
  { id: "g12", skill: "grammar", topic: "to-be", diff: 3, type: "type", q: "Би сайн байна", a: "I am fine", alts: ["I'm fine"], ask: "Англиар орчуулж бич", tip: "I am = I’m гэж товчилно." },
  // ---- reading ----
  { id: "r1", skill: "reading", topic: "colors", diff: 1, type: "mc", passage: "This is a cat. The cat is white.", q: "Is the cat white?", a: "Yes", opts: ["Yes", "No"], ask: "Эхлээд уншаад хариул" },
  { id: "r2", skill: "reading", topic: "colors", diff: 2, type: "mc", passage: "Bat has a dog. The dog is black.", q: "What colour is the dog?", a: "Black", opts: ["Black", "White", "Red", "Green"], ask: "Эхлээд уншаад хариул" },
  { id: "r3", skill: "reading", topic: "food", diff: 3, type: "mc", passage: "Sarnai eats bread and drinks milk every morning.", q: "What does Sarnai drink?", a: "Milk", opts: ["Milk", "Tea", "Water", "Juice"], ask: "Эхлээд уншаад хариул" },
];

export const SKILL_MN = { vocab: "Үгсийн сан", grammar: "Дүрэм", listening: "Сонсгол", reading: "Унших" };
