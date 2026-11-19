import { UNITS } from "../lib/concepts";
import { SKILL_MN } from "../lib/questions";
import { dstr } from "../lib/store";
import Mascot from "../components/Mascot";

const GOALS = [{ q: 10, label: "≈ 5 мин" }, { q: 20, label: "≈ 10 мин" }, { q: 40, label: "≈ 20 мин" }];
const DAYS = ["Ня", "Да", "Мя", "Лх", "Пү", "Ба", "Бя"];

export default function Home({ s, len, onOpenUnit, onPractice, onGoal, onRestDays, onFlashcards, onGames, onExam, onMistakes }) {
  const pct = Math.min(100, Math.round((s.todayCount / Math.max(1, s.goal)) * 100));
  const anyLearned = UNITS.some((u) => s.learned[u.id]);
  const current = Math.max(0, UNITS.findIndex((u) => !s.passed[u.id]));
  const weeklyAnswers = Object.entries(s.history || {}).filter(([day]) => day >= dstr(-6)).reduce((sum, [, count]) => sum + count, 0);
  const completedUnits = UNITS.filter((u) => s.passed[u.id]).length;
  const skillEntries = Object.keys(SKILL_MN).filter((key) => s.stats?.[key]);

  return <div className="home-layout">
    <section className="home-main">
      <div className="top"><div><span className="muted top-kicker">ӨНӨӨДРИЙН АЯЛАЛ</span><h1>SteppeStep</h1></div><span className="pill">🔥 {s.streak}</span><span className="pill">⭐ {s.xp}</span></div>
      <div className="home-hero"><div><span className="eyebrow">ӨНӨӨДРИЙН АЯЛАЛ</span><h2>Жижиг алхам,<br /><em>том ахиц</em> ✨</h2><p>Өнөөдөр англи хэлээрээ нэг шинэ зүйл нээгээрэй.</p></div><span className="hero-mascot">🦊</span></div>

      <div className="card daily-card"><div className="section-heading"><div><b>Өнөөдрийн зорилго</b><p className="muted">Тогтмол бага багаар сураарай.</p></div><strong>{s.todayCount} / {s.goal}</strong></div><div className="bar"><i style={{ width: pct + "%" }} /></div><button className="btn" disabled={!anyLearned} onClick={onPractice}>Холимог дасгал · {len} асуулт</button>{!anyLearned && <p className="muted">Эхлээд доорх 1-р хичээлийг үзээрэй.</p>}</div>
      {s.freezeNotice && <div className="notice">{s.freezeNotice}</div>}

      <div className="section-heading path-heading"><div><h2 className="sec">Хичээлийн зам</h2><p className="muted">Алхам бүр чамайг C1 түвшин рүү ойртуулна.</p></div><span className="path-count">{completedUnits} / {UNITS.length}</span></div>
      <div className="lesson-path">{UNITS.map((u, i) => { const locked = i > 0 && !s.passed[UNITS[i - 1].id]; const done = s.passed[u.id]; const steps = [1, 2, 3, 4].filter((n) => s.rounds?.[u.id]?.[n]).length; return <div className="path-step" key={u.id}><button className={"node" + (done ? " done" : "") + (i === current ? " now" : "")} disabled={locked} onClick={() => onOpenUnit(i)}><span className="ic">{locked ? "🔒" : u.emoji}</span><span className="nt"><b>{i + 1}. {u.title}</b><span>{locked ? "Түгжээтэй" : done ? "Давсан ✅" : s.learned[u.id] ? `Дасгалын шат ${steps} / 4` : "Шинэ хичээл"}</span></span><span className="node-arrow">›</span></button>{i < UNITS.length - 1 && <div className={"path-line" + (done ? " filled" : "")} />}</div>; })}</div>

      <div className="card compact-settings"><div className="section-heading"><div><b>Өдөр бүр хичээллэх хугацаа</b><p className="muted">Өөртөө тохирох хэмнэлийг сонго.</p></div><span>⏱️</span></div><div className="row">{GOALS.map((g) => <button key={g.q} className={"chip" + (s.goal === g.q ? " on" : "")} onClick={() => onGoal(g.q)}>{g.label}</button>)}</div></div>
    </section>

    <aside className="home-rail">
      <div className="rail-card level-card"><Mascot className="rail-icon" /><div><span className="muted">Таны түвшин</span><h2>A1 · Эхлэгч</h2><p className="muted">Дараагийн алхам: A2</p></div><div className="mini-bar"><i style={{ width: Math.max(8, Math.min(100, completedUnits / Math.max(1, UNITS.length) * 100)) + "%" }} /></div></div>
      <div className="rail-card rest-card"><div className="section-heading"><b>Streak хамгаалалт</b><span>❄️ {s.freezes || 0} / 2</span></div><p className="muted">Хичээллэхгүй өдрөө сонгоно уу.</p><div className="row days">{DAYS.map((label, day) => <button key={day} className={"chip" + ((s.restDays || []).includes(day) ? " on" : "")} onClick={() => { const selected = s.restDays || []; if (selected.includes(day)) onRestDays(selected.filter((value) => value !== day)); else if (selected.length < 2) onRestDays([...selected, day]); }}>{label}</button>)}</div></div>
      <div className="rail-card"><div className="section-heading"><b>Энэ долоо хоног</b><span>📈</span></div><div className="rail-stats"><div><strong>{weeklyAnswers}</strong><small>асуулт</small></div><div><strong>{completedUnits}</strong><small>хичээл</small></div><div><strong>{s.streak}</strong><small>өдөр</small></div></div><button className="linkish" onClick={onExam}>7 хоногийн шалгалт →</button></div>
      <div className="rail-card"><div className="section-heading"><b>Өнөөдрийн даалгавар</b><span>🎯</span></div><div className="quest"><span>⚡</span><div><b>10 XP цуглуулах</b><div className="mini-bar"><i style={{ width: Math.min(100, s.todayCount * 10) + "%" }} /></div><small>{Math.min(10, s.todayCount * 10)} / 10 XP</small></div></div><div className="quest"><span>🧠</span><div><b>Flashcards давтах</b><small>Үгсээ бататгаарай</small></div><button className="round-link" onClick={onFlashcards}>›</button></div><div className="quest"><span>🎮</span><div><b>Нэг тоглоом тоглох</b><small>Хөгжилтэйгээр сураарай</small></div><button className="round-link" onClick={onGames}>›</button></div></div>
      <div className="rail-card encouragement"><span>✨</span><div><b>Чи чадна!</b><p>Өнөөдөр 5 минут ч гэсэн хийвэл маргааш илүү амар болно.</p></div></div>
      {skillEntries.length > 0 && <div className="rail-card skills"><div className="section-heading"><b>Чадварын түвшин</b><span>💡</span></div>{skillEntries.map((key) => <div className="skill-row" key={key}><span>{SKILL_MN[key]}</span><strong>{"★".repeat(s.stats[key].diff)}{"☆".repeat(3 - s.stats[key].diff)}</strong></div>)}<button className="linkish" onClick={onMistakes}>Алдааны дэвтэр →</button></div>}
    </aside>
  </div>;
}
