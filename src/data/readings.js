export const READINGS = [
  {
    id: "a1-family-day",
    level: "A1",
    status: "reviewed",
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
    status: "reviewed",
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
  {
    id: "a2-daily-routine",
    level: "A2",
    status: "coming_soon",
    title: "A busy weekday",
    subtitle: "Present simple and time expressions · coming soon",
    text: "Every weekday, Sara wakes up early and walks to school. She studies English in the morning. After school, she cooks dinner with her mother and reads before bed.",
    wordIds: ["W:every", "W:weekday", "W:wakes", "W:early", "W:walks", "W:school", "W:studies", "W:english", "W:morning", "W:after", "W:cooks", "W:dinner", "W:mother", "W:reads", "W:bed"],
    glossary: {
      every: "бүр", weekday: "ажлын өдөр", wakes: "сэрдэг", early: "эрт", walks: "алхдаг", school: "сургууль", studies: "сурдаг", english: "англи хэл", morning: "өглөө", after: "дараа", cooks: "хоол хийдэг", dinner: "оройн хоол", mother: "ээж", reads: "уншдаг", bed: "ор",
    },
    questions: [
      { q: "How does Sara go to school?", options: ["She walks", "She runs", "She drives"], answer: "She walks" },
      { q: "When does she study English?", options: ["In the morning", "At night", "At the weekend"], answer: "In the morning" },
    ],
  },
  {
    id: "a2-weekend-plan",
    level: "A2",
    status: "coming_soon",
    title: "A weekend plan",
    subtitle: "Future plans and reasons · coming soon",
    text: "This weekend, Bat is going to visit his friend. They are going to play a game if the weather is good. If it rains, they will stay at home and watch a film.",
    wordIds: ["W:this", "W:weekend", "W:bat", "W:going", "W:visit", "W:friend", "W:play", "W:game", "W:if", "W:weather", "W:good", "W:rains", "W:stay", "W:home", "W:watch", "W:film"],
    glossary: {
      this: "энэ", weekend: "амралтын өдөр", bat: "Бат", going: "... хийх гэж байгаа", visit: "зочлох", friend: "найз", play: "тоглох", game: "тоглоом", if: "хэрэв", weather: "цаг агаар", good: "сайн", rains: "бороо орвол", stay: "байх", home: "гэр", watch: "үзэх", film: "кино",
    },
    questions: [
      { q: "What will Bat do if the weather is good?", options: ["Play a game", "Watch a film", "Study at school"], answer: "Play a game" },
      { q: "Where will they stay if it rains?", options: ["At home", "At school", "In a shop"], answer: "At home" },
    ],
  },
];
