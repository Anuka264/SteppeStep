export const READINGS = [
  {
    id: "a1-family-day",
    level: "A1",
    title: "My family",
    subtitle: "A short description",
    text: "My family is big. My mother is kind. My father is happy. Our family is happy.",
    wordIds: ["W:my", "W:family", "W:big", "W:mother", "W:kind", "W:father", "W:happy"],
    glossary: {
      my: "миний", family: "гэр бүл", big: "том / өнөр өтгөн", mother: "ээж", kind: "сайхан сэтгэлтэй", father: "аав", happy: "аз жаргалтай",
    },
    questions: [
      { q: "What is the family like?", options: ["Big", "Small", "Tired"], answer: "Big" },
      { q: "Who is kind?", options: ["The mother", "The father", "The student"], answer: "The mother" },
    ],
  },
  {
    id: "a1-books-and-bags",
    level: "A1",
    title: "Books and bags",
    subtitle: "This, that, and simple descriptions",
    text: "This is a book. My book is big. That is a bag. The bag is small. These are books.",
    wordIds: ["W:this", "W:book", "W:my", "W:big", "W:that", "W:bag", "W:small", "W:books"],
    glossary: {
      this: "энэ", book: "ном", my: "миний", big: "том", that: "тэр", bag: "цүнх", small: "жижиг", books: "номууд",
    },
    questions: [
      { q: "What is big?", options: ["The book", "The bag", "The family"], answer: "The book" },
      { q: "What is small?", options: ["The book", "The bag", "The books"], answer: "The bag" },
    ],
  },
];
