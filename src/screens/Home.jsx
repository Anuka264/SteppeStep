import { AVAILABLE_UNITS, LEVEL_BADGES, LEVEL_LABELS, ROADMAP_LEVELS, UNITS } from "../lib/concepts";
import { SKILL_MN } from "../lib/questions";
import { activeDayCount, dstr, isWeeklyExamDue, nextExamMilestone } from "../lib/store";
import { skillDisplay } from "../lib/mastery";
import { vocabularyCounts } from "../lib/vocabulary";
import { READINGS } from "../data/readings";
import Mascot from "../components/Mascot";

const GOALS = [{ q: 10, label: "≈ 5 мин" }, { q: 20, label: "≈ 10 мин" }, { q: 40, label: "≈ 20 мин" }];
const DAYS = ["Ня", "Да", "Мя", "Лх", "Пү", "Ба", "Бя"];
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

export default function Home({ s, len, onOpenUnit, onPractice, onGoal, onRestDays, onFlashcards, onGames, onExam, onMistakes, onReading }) {
  const pct = Math.min(100, Math.round((s.todayCount / Math.max(1, s.goal)) * 100));
  const anyLearned = AVAILABLE_UNITS.some((u) => s.learned[u.id]);
  const firstIncomplete = AVAILABLE_UNITS.findIndex((u) => !s.passed[u.id]);
  const current = firstIncomplete >= 0 ? firstIncomplete : Math.max(0, AVAILABLE_UNITS.length - 1);
  const currentLevel = AVAILABLE_UNITS[current]?.level || "A1";
  const nextLevel = LEVELS[Math.min(LEVELS.length - 1, Math.max(0, LEVELS.indexOf(currentLevel) + 1))];
  const weeklyHistory = Object.entries(s.history || {}).filter(([day, count]) => day >= dstr(-6) && count > 0);
  const weeklyAnswers = weeklyHistory.reduce((sum, [, count]) => sum + count, 0);
  const dailyTasks = s.dailyTasks?.day === s.day ? s.dailyTasks : { flashcards: false, game: false };
  const todayXp = Math.min(10, s.todayXp || 0);
  const completedUnits = AVAILABLE_UNITS.filter((u) => s.passed[u.id]).length;
  const skillEntries = Object.keys(SKILL_MN).filter((key) => s.stats?.[key]);
  const vocabulary = vocabularyCounts(s);
  const examDue = isWeeklyExamDue(s);
  const examMilestone = nextExamMilestone(s);
  const readingLevels = LEVELS.map((level) => {
    const passages = READINGS.filter((reading) => reading.level === level);
    return { level, reviewed: passages.filter((reading) => reading.status === "reviewed").length, total: passages.length };
  });

  return <div className="home-layout">
    <section className="home-main">
      <div className="top"><div><span className="muted top-kicker">ӨНӨӨДРИЙН АЯЛАЛ</span><h1>SteppeStep</h1></div><span className="pill">🔥 {s.streak}</span><span className="pill">⭐ {s.xp}</span></div>
      <div className="home-hero"><div><span className="eyebrow">ӨНӨӨДРИЙН АЯЛАЛ</span><h2>Жижиг алхам,<br /><em>том ахиц</em> ✨</h2><p>Өнөөдөр англи хэлээрээ нэг шинэ зүйл нээгээрэй.</p></div><span className="hero-mascot">🦊</span></div>

      <div className="card daily-card"><div className="section-heading"><div><b>Асуултын зорилго</b><p className="muted">Тогтмол бага багаар сураарай.</p></div><strong>{s.todayCount} / {s.goal}</strong></div><div className="bar"><i style={{ width: pct + "%" }} /></div><button className="btn" disabled={!anyLearned} onClick={onPractice}>Холимог дасгал · {len} асуулт</button>{!anyLearned && <p className="muted">Эхлээд доорх 1-р хичээлийг үзээрэй.</p>}</div>
      {s.freezeNotice && <div className="notice">{s.freezeNotice}</div>}
      {s.weeklyExamNotice && <div className="notice">{s.weeklyExamNotice}</div>}

      <div className="section-heading path-heading"><div><h2 className="sec">Хичээлийн зам</h2><p className="muted">Одоогоор хүний шалгасан A1 хөтөлбөр нээлттэй.</p></div><span className="path-count">{completedUnits} / {AVAILABLE_UNITS.length}</span></div>
      <div className="lesson-path">{AVAILABLE_UNITS.map((u, i) => { const locked = i > 0 && !s.passed[AVAILABLE_UNITS[i - 1].id]; const done = s.passed[u.id]; const steps = [1, 2, 3, 4].filter((n) => s.rounds?.[u.id]?.[n]).length; return <div className="path-step" key={u.id}><button className={"node" + (done ? " done" : "") + (i === current ? " now" : "")} disabled={locked} onClick={() => onOpenUnit(UNITS.indexOf(u))}><span className="ic">{locked ? "🔒" : u.emoji}</span><span className="nt"><b><span className={"level-badge level-" + u.level.toLowerCase()} title={`${u.level} · ${LEVEL_LABELS[u.level]}`}>{LEVEL_BADGES[u.level]} {u.level}</span>{i + 1}. {u.title}</b><span>{locked ? "Түгжээтэй" : done ? "Давсан ✅" : s.learned[u.id] ? `Дасгалын шат ${steps} / 4` : "Шинэ хичээл"}</span></span><span className="node-arrow">›</span></button>{i < AVAILABLE_UNITS.length - 1 && <div className={"path-line" + (done ? " filled" : "")} />}</div>; })}</div>
      <div className="roadmap-card card"><div className="section-heading"><div><b>Дараагийн түвшнүүд</b><p className="muted">Шалгасан контент нэмэгдэхэд дарааллаар нээгдэнэ.</p></div><span>🗺️</span></div><div className="roadmap-grid">{ROADMAP_LEVELS.filter((group) => group.level !== "A1").map((group) => <div className={"roadmap-level" + (group.available.length ? " ready" : "")} key={group.level}><span className={"level-badge level-" + group.level.toLowerCase()}>{group.badge} {group.level}</span><b>{group.label}</b><small>{group.available.length ? `${group.available.length} хичээл нээлттэй` : "Удахгүй · контент шалгагдана"}</small></div>)}</div></div>

      <div className="card compact-settings"><div className="section-heading"><div><b>Өдөр бүр хичээллэх хугацаа</b><p className="muted">Өөртөө тохирох хэмнэлийг сонго.</p></div><span>⏱️</span></div><div className="row">{GOALS.map((g) => <button key={g.q} className={"chip" + (s.goal === g.q ? " on" : "")} onClick={() => onGoal(g.q)}>{g.label}</button>)}</div></div>
    </section>

    <aside className="home-rail">
      <div className="rail-card level-card"><Mascot className="rail-icon" /><div><span className="muted">Таны түвшин</span><h2><span className={"level-badge level-" + currentLevel.toLowerCase()}>{LEVEL_BADGES[currentLevel]} {currentLevel}</span>{LEVEL_LABELS[currentLevel]}</h2><p className="muted">{currentLevel === "C2" && !firstIncomplete ? "Бүх түвшин дууссан" : `Дараагийн алхам: ${nextLevel}`}</p></div><div className="mini-bar"><i style={{ width: Math.max(8, Math.min(100, completedUnits / Math.max(1, AVAILABLE_UNITS.length) * 100)) + "%" }} /></div></div>
      <div className="rail-card rest-card"><div className="section-heading"><b>Streak хамгаалалт</b><span>❄️ {s.freezes || 0} / 2</span></div><p className="muted">Хичээллэхгүй өдрөө сонгоно уу.</p><div className="row days">{DAYS.map((label, day) => <button key={day} className={"chip" + ((s.restDays || []).includes(day) ? " on" : "")} onClick={() => { const selected = s.restDays || []; if (selected.includes(day)) onRestDays(selected.filter((value) => value !== day)); else if (selected.length < 2) onRestDays([...selected, day]); }}>{label}</button>)}</div></div>
      <div className="rail-card"><div className="section-heading"><b>Сургалтын явц</b><span>📈</span></div><div className="rail-stats"><div><strong>{weeklyAnswers}</strong><small>асуулт</small></div><div><strong>{completedUnits}</strong><small>хичээл</small></div><div><strong>{activeDayCount(s)}</strong><small>идэвхтэй өдөр</small></div></div><button className="linkish" onClick={onExam}>{examDue ? "7 хоногийн шалгалт →" : "Шалгалтын түүх →"}</button><small className="muted exam-required">Дараагийн шалгалт: {examMilestone}-р идэвхтэй өдөр{examDue ? " · Одоо заавал өгнө" : ""}</small></div>
      <div className="rail-card vocabulary-card"><div className="section-heading"><b>Үгсийн сан</b><span>📚</span></div><div className="vocabulary-stats"><div><strong>{vocabulary.recalled}</strong><small>эргүүлэн санасан</small></div><div><strong>{vocabulary.seen}</strong><small>танилцсан</small></div><div><strong>{vocabulary.used}</strong><small>бичиж хэрэглэсэн</small></div></div><p className="muted">Зөвхөн үзсэнээр биш, хэрэглэснээр баттай болно.</p></div>
      <div className="rail-card reading-roadmap-card"><div className="section-heading"><div><b>Унших дадлага</b><p className="muted">Шалгасан түвшнүүдийг нээнэ.</p></div><span>📖</span></div><div className="reading-level-grid">{readingLevels.map((item) => <div className={"reading-level-item" + (item.reviewed ? " ready" : "")} key={item.level}><span className={"level-badge level-" + item.level.toLowerCase()}>{LEVEL_BADGES[item.level]} {item.level}</span><small>{item.reviewed ? `${item.reviewed} нээлттэй` : "Удахгүй"}</small></div>)}</div><button className="linkish" onClick={onReading}>Унших хэсэг →</button></div>
      <div className="rail-card"><div className="section-heading"><b>Өнөөдрийн даалгавар</b><span>🎯</span></div><div className="quest"><span>⚡</span><div><b>10 XP цуглуулах</b><div className="mini-bar"><i style={{ width: todayXp * 10 + "%" }} /></div><small>{todayXp} / 10 XP</small></div></div><div className="quest"><span>🧠</span><div><b>Flashcards давтах {dailyTasks.flashcards ? "✅" : ""}</b><small>{dailyTasks.flashcards ? "Өнөөдөр дууссан" : "Үгсээ бататгаарай"}</small></div><button className="round-link" onClick={onFlashcards}>›</button></div><div className="quest"><span>🎮</span><div><b>Нэг тоглоом тоглох {dailyTasks.game ? "✅" : ""}</b><small>{dailyTasks.game ? "Өнөөдөр дууссан" : "Хөгжилтэйгээр сураарай"}</small></div><button className="round-link" onClick={onGames}>›</button></div></div>
      <div className="rail-card encouragement"><span>✨</span><div><b>Чи чадна!</b><p>Өнөөдөр 5 минут ч гэсэн хийвэл маргааш илүү амар болно.</p></div></div>
      {skillEntries.length > 0 && <div className="rail-card skills"><div className="section-heading"><b>Чадварын түвшин</b><span>💡</span></div>{skillEntries.map((key) => <div className="skill-row" key={key}><span>{SKILL_MN[key]}</span><strong>{skillDisplay(s.stats[key])}</strong></div>)}<button className="linkish" onClick={onMistakes}>Алдааны дэвтэр →</button></div>}
    </aside>
  </div>;
}
