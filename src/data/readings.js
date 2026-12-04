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
  {
    id: "b1-learning-project",
    level: "B1",
    status: "coming_soon",
    title: "A learning project",
    subtitle: "Present perfect and experience · coming soon",
    text: "Nara has completed a small project about local stories. She has explored several interviews, tried a new recording tool, and improved the questions after each conversation. The project has given her useful experience.",
    wordIds: ["W:completed", "W:project", "W:explored", "W:tried", "W:improved", "W:questions", "W:conversation", "W:useful", "W:experience"],
    glossary: {
      completed: "гүйцэтгэсэн", project: "төсөл", explored: "судалсан", tried: "оролдсон", improved: "сайжруулсан", questions: "асуултууд", conversation: "яриа", useful: "хэрэгтэй", experience: "туршлага",
    },
    questions: [
      { q: "What has Nara completed?", options: ["A project", "A book", "A trip"], answer: "A project" },
      { q: "What did she improve?", options: ["The questions", "The weather", "The bridge"], answer: "The questions" },
    ],
  },
  {
    id: "b1-bridge-story",
    level: "B1",
    status: "coming_soon",
    title: "The bridge near us",
    subtitle: "Relative clauses and passive voice · coming soon",
    text: "Our neighbor lives near a bridge that was built last year. The bridge is useful for people who travel to the hospital. It was designed carefully, so families can arrive safely in every season.",
    wordIds: ["W:neighbor", "W:bridge", "W:built", "W:useful", "W:people", "W:travel", "W:hospital", "W:designed", "W:carefully", "W:families", "W:arrive", "W:safely", "W:season"],
    glossary: {
      neighbor: "хөрш", bridge: "гүүр", built: "баригдсан", useful: "хэрэгтэй", people: "хүмүүс", travel: "аялах", hospital: "эмнэлэг", designed: "зураг төсөл гаргасан", carefully: "болгоомжтойгоор", families: "гэр бүлүүд", arrive: "ирэх", safely: "аюулгүйгээр", season: "улирал",
    },
    questions: [
      { q: "Who uses the bridge?", options: ["People going to the hospital", "Only teachers", "Only drivers"], answer: "People going to the hospital" },
      { q: "When was the bridge built?", options: ["Last year", "Yesterday", "Next year"], answer: "Last year" },
    ],
  },
  {
    id: "b2-balanced-approach",
    level: "B2",
    status: "coming_soon",
    title: "A balanced approach",
    subtitle: "Academic collocations and cause-effect reasoning · coming soon",
    text: "A regular study approach can have a positive impact, but achieving a long-term goal requires careful planning. Learners need to maintain a healthy balance between practice and rest, because progress is more effective when the routine is realistic.",
    wordIds: ["W:regular", "W:study", "W:approach", "W:positive", "W:impact", "W:achieving", "W:goal", "W:requires", "W:planning", "W:maintain", "W:healthy", "W:balance", "W:effective", "W:progress"],
    glossary: {
      regular: "тогтмол", study: "суралцах", approach: "арга барил", positive: "эерэг", impact: "нөлөө", achieving: "хүрэх / биелүүлэх", goal: "зорилго", requires: "шаарддаг", planning: "төлөвлөлт", maintain: "хадгалах", healthy: "эрүүл", balance: "тэнцвэр", effective: "үр дүнтэй", progress: "ахиц",
    },
    questions: [
      { q: "What can a regular study approach have?", options: ["A positive impact", "A delayed flight", "A locked door"], answer: "A positive impact" },
      { q: "What should learners maintain?", options: ["A healthy balance", "A new deadline", "A difficult flight"], answer: "A healthy balance" },
    ],
  },
  {
    id: "b2-missed-deadline",
    level: "B2",
    status: "coming_soon",
    title: "A missed deadline",
    subtitle: "Evidence, explanation, and formal time clauses · coming soon",
    text: "The report was not ready by the deadline because the final file was delayed. The team sent an explanation and included evidence of the problem. They will confirm a new schedule until every part is available.",
    wordIds: ["W:report", "W:ready", "W:deadline", "W:file", "W:delayed", "W:send", "W:explanation", "W:included", "W:evidence", "W:confirm", "W:new", "W:schedule", "W:until", "W:available"],
    glossary: {
      report: "тайлан", ready: "бэлэн", deadline: "эцсийн хугацаа", file: "файл", delayed: "хойшилсон", send: "илгээх", explanation: "тайлбар", included: "багтаасан", evidence: "нотолгоо", confirm: "батлах", new: "шинэ", schedule: "хуваарь", until: "хүртэл", available: "боломжтой",
    },
    questions: [
      { q: "Why was the report not ready?", options: ["The final file was delayed", "The team was on holiday", "The schedule was easy"], answer: "The final file was delayed" },
      { q: "What did the team include?", options: ["Evidence", "A new lesson", "A flight"], answer: "Evidence" },
    ],
  },
  {
    id: "c1-reading-evidence",
    level: "C1",
    status: "coming_soon",
    title: "Reading the evidence",
    subtitle: "Academic nominalisation and cautious evaluation · coming soon",
    text: "The research analysis revealed a significant pattern in the data collected from several classes. However, the reliability of the outcome depends on the methodology and the size of the sample. The finding is arguably useful, but it should not be treated as a final conclusion.",
    wordIds: ["W:research", "W:analysis", "W:revealed", "W:significant", "W:pattern", "W:data", "W:collected", "W:reliability", "W:outcome", "W:depends", "W:methodology", "W:arguably", "W:useful", "W:conclusion"],
    glossary: {
      research: "судалгаа", analysis: "шинжилгээ", revealed: "илрүүлсэн", significant: "чухал ач холбогдолтой", pattern: "хэв маяг", data: "өгөгдөл", collected: "цуглуулсан", reliability: "найдвартай байдал", outcome: "эцсийн үр дүн", depends: "хамаардаг", methodology: "арга зүй", arguably: "маргаж болохоор", useful: "хэрэгтэй", conclusion: "дүгнэлт",
    },
    questions: [
      { q: "What did the analysis reveal?", options: ["A significant pattern", "A new policy", "A delayed flight"], answer: "A significant pattern" },
      { q: "What does the outcome depend on?", options: ["The methodology and sample size", "The weather", "The deadline"], answer: "The methodology and sample size" },
    ],
  },
  {
    id: "c1-collaborative-policy",
    level: "C1",
    status: "coming_soon",
    title: "A collaborative policy",
    subtitle: "Formal register and advanced collocations · coming soon",
    text: "A clear policy can foster trust and facilitate collaboration across an organization. Notwithstanding the potential risk, regular communication can mitigate confusion. The redesigned process is feasible, although attendance remains mandatory for every team.",
    wordIds: ["W:policy", "W:foster", "W:trust", "W:facilitate", "W:collaboration", "W:organization", "W:notwithstanding", "W:risk", "W:communication", "W:mitigate", "W:redesigned", "W:feasible", "W:attendance", "W:mandatory"],
    glossary: {
      policy: "бодлого", foster: "дэмжин хөгжүүлэх", trust: "итгэл", facilitate: "хөнгөвчлөх", collaboration: "хамтын ажиллагаа", organization: "байгууллага", notwithstanding: "хэдий тийм боловч", risk: "эрсдэл", communication: "харилцаа", mitigate: "эрсдэлийг сааруулах", redesigned: "дахин загварчилсан", feasible: "хэрэгжих боломжтой", attendance: "ирц", mandatory: "шаардлагатай",
    },
    questions: [
      { q: "What can a clear policy foster?", options: ["Trust", "A delay", "A sample"], answer: "Trust" },
      { q: "What remains mandatory?", options: ["Attendance", "The weather", "The conclusion"], answer: "Attendance" },
    ],
  },
];
