// Progress is kept in this browser's localStorage, and backed up to Supabase when signed in.
const KEY = "steppestep.v2";

export const dstr = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("en-CA"); // YYYY-MM-DD, local time
};

export const fresh = () => ({
  xp: 0,
  gamesPlayed: 0,
  streak: 0,
  lastGoalDay: "",
  goal: 10, // questions per day
  day: dstr(),
  todayCount: 0,
  history: {},
  rounds: {}, // unitId -> { 1..4: true } = practice rounds passed, // date -> questions answered that day (last 30 days)
  savedAt: 0, // used to decide which copy is newer (this device or the cloud)
  learned: {}, // unitId: true once the lesson cards were viewed
  passed: {}, // unitId: true once the unit practice was passed
  stats: {}, // per skill: { diff, recent[] }
  mistakes: {}, // question key: { box, due }
  restDays: [], // weekday numbers (0 = Sunday) that never break a streak
  freezes: 0,
  freezeNotice: "",
  flashcards: {}, // concept id -> { strength, due, seen }
  exams: [], // { date, score, total, topics }
  learnedAt: {}, // unit id -> YYYY-MM-DD
});

const dateFrom = (iso) => new Date(iso + "T12:00:00");
const addDays = (iso, amount) => {
  const d = dateFrom(iso);
  d.setDate(d.getDate() + amount);
  return d.toLocaleDateString("en-CA");
};

export const isRestDay = (s, iso) => (s.restDays || []).includes(dateFrom(iso).getDay());

function settleStreak(s) {
  const n = { ...s, restDays: [...(s.restDays || [])], freezes: s.freezes || 0 };
  const today = dstr();
  if (n.streakSettledDay === today) return n;
  let freezeUsed = 0;
  let covered = true;
  if (n.lastGoalDay && n.lastGoalDay !== today) {
    for (let day = addDays(n.lastGoalDay, 1); day < today; day = addDays(day, 1)) {
      if (isRestDay(n, day)) continue;
      if (n.freezes > 0) {
        n.freezes -= 1;
        freezeUsed += 1;
        covered = true;
      } else {
        n.streak = 0;
        covered = false;
        break;
      }
    }
  }
  if (freezeUsed) n.freezeNotice = `❄️ ${freezeUsed} streak freeze ашиглагдлаа`;
  n.streakReady = covered;
  n.streakSettledDay = today;
  return n;
}

function finishGoal(n) {
  if (n.todayCount < n.goal || n.lastGoalDay === n.day) return n;
  const continued = n.streakReady || n.lastGoalDay === dstr(-1) || !n.lastGoalDay;
  const streak = continued ? n.streak + 1 : 1;
  const earnedFreeze = streak > 0 && streak % 7 === 0 && n.freezes < 2;
  return {
    ...n,
    streak,
    lastGoalDay: n.day,
    streakReady: false,
    streakSettledDay: n.day,
    freezes: earnedFreeze ? n.freezes + 1 : n.freezes,
    freezeNotice: earnedFreeze ? "❄️ 7 өдрийн streak! Нэг freeze авлаа" : n.freezeNotice,
  };
}

export function recordActivity(s, amount = 1, xp = 0) {
  const n = {
    ...s,
    todayCount: s.todayCount + amount,
    xp: s.xp + xp,
    history: { ...(s.history || {}) },
  };
  n.history[n.day] = (n.history[n.day] || 0) + amount;
  n.history = Object.fromEntries(Object.entries(n.history).sort().slice(-30));
  return finishGoal(n);
}

export function recordGame(s, ok) {
  return { ...recordActivity(s, 1, ok ? 8 : 1), gamesPlayed: (s.gamesPlayed || 0) + 1 };
}

export function recordFlashcard(s, id, known) {
  const cards = { ...(s.flashcards || {}) };
  const old = cards[id] || { strength: 0, due: dstr(), seen: 0 };
  const strength = known ? Math.min(5, old.strength + 1) : Math.max(0, old.strength - 1);
  const days = known ? [1, 1, 2, 4, 7, 14][strength] : 1;
  cards[id] = { strength, due: dstr(days), seen: (old.seen || 0) + 1 };
  return { ...recordActivity(s, 1, known ? 4 : 1), flashcards: cards };
}

export function recordExam(s, result) {
  const exams = [{ ...result, date: dstr() }, ...(s.exams || [])].slice(0, 12);
  return { ...s, xp: s.xp + result.score * 2, exams };
}

export function load() {
  try {
    const s = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || "{}") };
    Object.assign(s, settleStreak(s));
    if (s.day !== dstr()) {
      s.day = dstr();
      s.todayCount = 0;
    }
    return s;
  } catch {
    return fresh();
  }
}

export function save(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable */
  }
}

// Spaced repetition: a wrong answer returns after 1, 3, 7, 14, 30 days.
const BOX_DAYS = [0, 1, 3, 7, 14, 30];

export function record(s, item, ok) {
  const n = { ...recordActivity(s, 1, ok ? 10 : 0), stats: { ...s.stats }, mistakes: { ...s.mistakes } };

  // Adaptive difficulty per skill: 85%+ goes up, 50% or less goes down.
  const st = n.stats[item.skill] || { diff: 1, recent: [] };
  let recent = [...st.recent, ok ? 1 : 0].slice(-10);
  let diff = st.diff;
  if (recent.length >= 5) {
    const acc = recent.reduce((a, b) => a + b, 0) / recent.length;
    if (acc >= 0.85 && diff < 3) {
      diff += 1;
      recent = [];
    } else if (acc <= 0.5 && diff > 1) {
      diff -= 1;
      recent = [];
    }
  }
  n.stats[item.skill] = { diff, recent };

  // Mistake notebook
  const m = n.mistakes[item.id];
  if (!ok) {
    n.mistakes[item.id] = { box: 1, due: dstr(BOX_DAYS[1]) };
  } else if (m) {
    const box = m.box + 1;
    if (box >= BOX_DAYS.length) delete n.mistakes[item.id];
    else n.mistakes[item.id] = { box, due: dstr(BOX_DAYS[box]) };
  }

  return n;
}
