// Progress is kept in this browser's localStorage, and backed up to Supabase when signed in.
import { updateVocabulary } from "./vocabulary";
const KEY = "steppestep.v2";
const GAME_COUNT_VERSION = 2;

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
  todayXp: 0,
  history: {},
  activeDays: {}, // dates on which the complete daily task was completed
  dailyTasks: { day: dstr(), flashcards: false, game: false },
  rounds: {}, // unitId -> { 1..4: true } = practice rounds passed, // date -> questions answered that day (last 30 days)
  savedAt: 0, // used to decide which copy is newer (this device or the cloud)
  learned: {}, // unitId: true once the lesson cards were viewed
  passed: {}, // unitId: true once the unit practice was passed
  stats: {}, // per skill: adaptive diff plus evidence for displayed proficiency
  vocabulary: {}, // lemma id -> { seen, recalled, used }
  readingProgress: {}, // passage id -> { reads, attempts, bestScore }
  mistakes: {}, // question key: { box, due }
  restDays: [], // weekday numbers (0 = Sunday) that never break a streak
  freezes: 0,
  freezeNotice: "",
  flashcards: {}, // concept id -> { strength, due, seen }
  exams: [], // { date, score, total, topics }
  learnedAt: {}, // unit id -> YYYY-MM-DD
  tutorMessages: [],
});

const dateFrom = (iso) => new Date(iso + "T12:00:00");
const addDays = (iso, amount) => {
  const d = dateFrom(iso);
  d.setDate(d.getDate() + amount);
  return d.toLocaleDateString("en-CA");
};

export const isRestDay = (s, iso) => (s.restDays || []).includes(dateFrom(iso).getDay());

export const activeDayCount = (s) => Object.keys(s.activeDays || {}).length;

export const nextExamMilestone = (s) => {
  const exams = s.exams || [];
  const recorded = Math.max(0, ...exams.map((exam) => Number(exam.milestone) || 0));
  // Results from before milestone tracking was added are still completed
  // weekly exams. Count those legacy records as seven-day exam slots so an
  // old test history cannot unlock the first new exam prematurely.
  const legacyMilestones = exams.filter((exam) => !Number(exam.milestone)).length * 7;
  return Math.max(recorded, legacyMilestones) + 7;
};

export const isWeeklyExamDue = (s) => activeDayCount(s) >= nextExamMilestone(s);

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

// The app can stay open across midnight. Refresh the daily counters at the
// moment activity is recorded instead of waiting for a full page reload.
function prepareForToday(s) {
  const n = settleStreak(s);
  const today = dstr();
  if (n.day === today) {
    return {
      ...n,
      todayXp: n.todayXp || 0,
      dailyTasks: n.dailyTasks?.day === today ? n.dailyTasks : { day: today, flashcards: false, game: false },
    };
  }
  return { ...n, day: today, todayCount: 0, todayXp: 0, dailyTasks: { day: today, flashcards: false, game: false } };
}

function reconcileGoalDays(s) {
  const existing = { ...(s.activeDays || {}) };
  const next = { ...existing };
  let changed = false;

  const today = dstr();
  const tasks = s.dailyTasks?.day === today ? s.dailyTasks : null;
  const todayTaskDone = Boolean(tasks?.flashcards && tasks?.game && (s.todayXp || 0) >= 10);
  // Only the complete right-panel task can authorize today's active day.
  if (!todayTaskDone && next[today]) {
    delete next[today];
    changed = true;
  }
  if (s.lastGoalDay && (s.lastGoalDay !== today || todayTaskDone) && !next[s.lastGoalDay]) {
    next[s.lastGoalDay] = true;
    changed = true;
  }

  if (s.lastGoalDay === today && !todayTaskDone) {
    const priorDates = Object.keys(next).filter((day) => day < today).sort();
    const correctedLastGoalDay = priorDates[priorDates.length - 1] || "";
    if (correctedLastGoalDay !== s.lastGoalDay) changed = true;
    return changed ? { ...s, activeDays: next, lastGoalDay: correctedLastGoalDay } : s;
  }

  const dates = Object.keys(next).sort();
  const latest = dates[dates.length - 1] || "";
  const lastGoalDay = s.lastGoalDay || latest;
  if (lastGoalDay !== s.lastGoalDay) changed = true;
  return changed ? { ...s, activeDays: next, lastGoalDay } : s;
}

function rebuildStreak(s) {
  const days = s.activeDays || {};
  if (!s.lastGoalDay || !days[s.lastGoalDay]) return s.streak === 0 ? s : { ...s, streak: 0 };
  let cursor = s.lastGoalDay;
  let count = 0;
  let freezes = s.freezes || 0;
  for (let guard = 0; guard < 365 && cursor; guard += 1) {
    if (days[cursor]) {
      count += 1;
    } else if (isRestDay(s, cursor)) {
      cursor = addDays(cursor, -1);
      continue;
    } else if (freezes > 0) {
      freezes -= 1;
      cursor = addDays(cursor, -1);
      continue;
    } else {
      break;
    }
    cursor = addDays(cursor, -1);
  }
  // `streak` counts consecutive-day links, not the first active day itself.
  // A learner who completes the task for the first time has an active day,
  // but no consecutive pair yet, so the visible streak remains zero.
  const links = Math.max(0, count - 1);
  return links === s.streak ? s : { ...s, streak: links };
}

// Re-evaluate the streak when the app remains open across midnight.
export function refreshDay(s) {
  const today = dstr();
  // Older builds incremented gamesPlayed once per answer. Reset that legacy
  // value once so the counter can represent completed games accurately.
  const migrated = s.gameCountVersion === GAME_COUNT_VERSION
    ? s
    : { ...s, gamesPlayed: 0, gameCountVersion: GAME_COUNT_VERSION };
  const normalized = reconcileGoalDays(migrated);
  const prepared = normalized.day === today && normalized.streakSettledDay === today ? normalized : prepareForToday(normalized);
  return rebuildStreak(prepared);
}

function finishGoal(n) {
  const tasks = n.dailyTasks || { flashcards: false, game: false };
  const dailyTaskDone = n.todayXp >= 10 && tasks.flashcards && tasks.game;
  if (!dailyTaskDone || n.lastGoalDay === n.day) return n;
  // A weekly exam must be completed before another active day can be added.
  if (isWeeklyExamDue(n)) {
    return { ...n, weeklyExamNotice: `📝 ${nextExamMilestone(n)} дахь идэвхтэй өдрийн шалгалтаа өгөөд үргэлжлүүлээрэй` };
  }
  const hasPreviousGoal = Boolean(n.lastGoalDay);
  const continued = n.streakReady || n.lastGoalDay === dstr(-1);
  // The first completed day is tracked in activeDays but does not form a
  // streak until the learner completes the task on a consecutive day.
  const streak = !hasPreviousGoal ? 0 : continued ? n.streak + 1 : 0;
  const earnedFreeze = streak > 0 && streak % 7 === 0 && n.freezes < 2;
  const activeDays = { ...(n.activeDays || {}), [n.day]: true };
  return {
    ...n,
    streak,
    lastGoalDay: n.day,
    streakReady: false,
    streakSettledDay: n.day,
    activeDays: Object.fromEntries(Object.entries(activeDays).sort().slice(-365)),
    freezes: earnedFreeze ? n.freezes + 1 : n.freezes,
    freezeNotice: earnedFreeze ? "❄️ 7 өдрийн streak! Нэг freeze авлаа" : n.freezeNotice,
  };
}

export function recordActivity(s, amount = 1, xp = 0) {
  const base = refreshDay(s);
  const n = {
    ...base,
    todayCount: base.todayCount + amount,
    todayXp: base.todayXp + xp,
    xp: base.xp + xp,
    history: { ...(base.history || {}) },
  };
  n.history[n.day] = (n.history[n.day] || 0) + amount;
  n.history = Object.fromEntries(Object.entries(n.history).sort().slice(-30));
  return finishGoal(n);
}

function recordBonusActivity(s, task, xp) {
  const base = refreshDay(s);
  const n = {
    ...base,
    todayXp: base.todayXp + xp,
    xp: base.xp + xp,
    dailyTasks: { ...(base.dailyTasks || {}), day: base.day, [task]: true },
  };
  return finishGoal(n);
}

export function recordGame(s, _ok) {
  const base = refreshDay(s);
  // Game answers are tracked for the game result, not rewarded individually.
  // The completed game receives one fixed XP reward in completeGame().
  return base;
}

export function completeGame(s) {
  const base = refreshDay(s);
  const n = {
    ...base,
    todayXp: base.todayXp + 10,
    xp: base.xp + 10,
    dailyTasks: { ...(base.dailyTasks || {}), day: base.day, game: true },
  };
  return { ...finishGoal(n), gamesPlayed: (base.gamesPlayed || 0) + 1 };
}

export function recordFlashcard(s, id, known) {
  const cards = { ...(s.flashcards || {}) };
  const old = cards[id] || { strength: 0, due: dstr(), seen: 0 };
  const strength = known ? Math.min(5, old.strength + 1) : Math.max(0, old.strength - 1);
  const days = known ? [1, 1, 2, 4, 7, 14][strength] : 1;
  cards[id] = { strength, due: dstr(days), seen: (old.seen || 0) + 1 };
  return {
    ...recordBonusActivity(s, "flashcards", known ? 4 : 1),
    flashcards: cards,
    vocabulary: updateVocabulary(s.vocabulary, id, known ? "recalled" : "seen"),
  };
}

export function recordReading(s, passageId, wordIds = [], score = null, total = 0) {
  let vocabulary = s.vocabulary || {};
  wordIds.forEach((id) => { vocabulary = updateVocabulary(vocabulary, id, "seen"); });
  const previous = s.readingProgress?.[passageId] || { reads: 0, attempts: 0, bestScore: 0 };
  const progress = {
    ...previous,
    reads: previous.reads + (score === null ? 1 : 0),
    attempts: previous.attempts + (score === null ? 0 : 1),
    bestScore: score === null ? previous.bestScore : Math.max(previous.bestScore || 0, score),
    total: total || previous.total || 0,
  };
  return { ...s, vocabulary, readingProgress: { ...(s.readingProgress || {}), [passageId]: progress } };
}

export function recordExam(s, result) {
  const id = result.id || `exam-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const milestone = Number(result.milestone) || nextExamMilestone(s);
  const exams = [{ ...result, id, milestone, date: dstr() }, ...(s.exams || [])].slice(0, 12);
  // If today's daily task was already complete while the exam gate was up,
  // completing the exam immediately authorizes that pending active day.
  return finishGoal({ ...s, xp: s.xp + result.score * 2, exams, weeklyExamNotice: "" });
}

export function load() {
  try {
    const s = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || "{}") };
    return refreshDay(s);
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
  const n = {
    ...recordActivity(s, 1, ok ? 10 : 0),
    stats: { ...s.stats },
    mistakes: { ...s.mistakes },
    vocabulary: updateVocabulary(s.vocabulary, item, ok ? (item.skill === "writing" ? "used" : "recalled") : "seen"),
  };

  // Adaptive difficulty per skill: 85%+ goes up, 50% or less goes down.
  const st = n.stats[item.skill] || { diff: 1, recent: [], attempts: 0, correct: 0, levelEvidence: {} };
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
  const levelEvidence = { ...(st.levelEvidence || {}) };
  const level = item.level || "A1";
  const levelStats = levelEvidence[level] || { attempts: 0, correct: 0 };
  levelEvidence[level] = { attempts: levelStats.attempts + 1, correct: levelStats.correct + (ok ? 1 : 0) };
  n.stats[item.skill] = { diff, recent, attempts: (st.attempts || 0) + 1, correct: (st.correct || 0) + (ok ? 1 : 0), levelEvidence };

  // Mistake notebook
  const m = n.mistakes[item.id];
  if (!ok) {
    n.mistakes[item.id] = {
      box: 1,
      due: dstr(BOX_DAYS[1]),
      wrongCount: (m?.wrongCount || 0) + 1,
      lastWrong: dstr(),
      skill: item.skill,
      topic: item.topic,
      level: item.level,
    };
  } else if (item.review) {
    // A correct answer from the mistake notebook means the student has
    // understood this item for now, so remove it from the active list.
    delete n.mistakes[item.id];
  } else if (m) {
    const box = (m.box || 1) + 1;
    if (box >= BOX_DAYS.length) delete n.mistakes[item.id];
    else n.mistakes[item.id] = { ...m, box, due: dstr(BOX_DAYS[box]) };
  }

  return n;
}
