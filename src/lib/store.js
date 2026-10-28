// Progress is kept in this browser's localStorage, and backed up to Supabase when signed in.
const KEY = "steppestep.v2";

export const dstr = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("en-CA"); // YYYY-MM-DD, local time
};

export const fresh = () => ({
  xp: 0,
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
});

export function load() {
  try {
    const s = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || "{}") };
    if (s.day !== dstr()) {
      s.day = dstr();
      s.todayCount = 0;
    }
    if (s.streak && s.lastGoalDay !== dstr() && s.lastGoalDay !== dstr(-1)) s.streak = 0;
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
  const n = { ...s, stats: { ...s.stats }, mistakes: { ...s.mistakes } };
  n.todayCount += 1;
  n.history = Object.fromEntries(
    Object.entries({ ...s.history, [n.day]: ((s.history || {})[n.day] || 0) + 1 }).sort().slice(-30)
  );
  if (ok) n.xp += 10;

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

  // Streak counts days the daily goal was reached
  if (n.todayCount >= n.goal && n.lastGoalDay !== n.day) {
    n.streak = n.lastGoalDay === dstr(-1) ? n.streak + 1 : 1;
    n.lastGoalDay = n.day;
  }
  return n;
}
