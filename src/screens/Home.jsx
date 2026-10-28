import { UNITS } from "../lib/concepts";
import { SKILL_MN } from "../lib/questions";

const GOALS = [
  { q: 10, label: "≈ 5 мин" },
  { q: 20, label: "≈ 10 мин" },
  { q: 40, label: "≈ 20 мин" },
];

export default function Home({ s, len, cloudOn, profile, onAccount, onOpenUnit, onPractice, onMistakes, onGoal }) {
  const pct = Math.min(100, Math.round((s.todayCount / s.goal) * 100));
  const nMistakes = Object.keys(s.mistakes).length;
  const anyLearned = UNITS.some((u) => s.learned[u.id]);
  const current = UNITS.findIndex((u) => !s.passed[u.id]);
  return (
    <>
      <div className="top">
        <h1>SteppeStep</h1>
        <span className="pill">🔥 {s.streak}</span>
        <span className="pill">⭐ {s.xp}</span>
      </div>

      {cloudOn && (
        <button className="acct" onClick={onAccount}>
          <span>👤</span>
          <span className="nt">
            <b>{profile ? profile.name : "Нэвтрэх / Бүртгүүлэх"}</b>
            <span>{profile ? "Багшид явцаа харуулах" : "Багшдаа явцаа харуулахын тулд нэвтэр"}</span>
          </span>
        </button>
      )}

      <div className="card">
        <b>Өнөөдрийн зорилго</b>
        <div className="bar"><i style={{ width: pct + "%" }} /></div>
        <p className="muted">{s.todayCount} / {s.goal} асуулт {pct >= 100 && "✅"}</p>
        <button className="btn" disabled={!anyLearned} onClick={onPractice}>Холимог дасгал · {len} асуулт</button>
        {!anyLearned && <p className="muted">Эхлээд доорх 1-р хичээлийг үзээрэй.</p>}
      </div>

      <h2 className="sec">Хичээлийн зам</h2>
      {UNITS.map((u, i) => {
        const locked = i > 0 && !s.passed[UNITS[i - 1].id];
        const done = s.passed[u.id];
        const steps = [1, 2, 3, 4].filter((n) => s.rounds?.[u.id]?.[n]).length;
        return (
          <button key={u.id} className={"node" + (done ? " done" : "") + (i === current ? " now" : "")} disabled={locked} onClick={() => onOpenUnit(i)}>
            <span className="ic">{locked ? "🔒" : u.emoji}</span>
            <span className="nt">
              <b>{i + 1}. {u.title}</b>
              <span>{locked ? "Түгжээтэй" : done ? "Давсан ✅" : s.learned[u.id] ? `Дасгалын шат ${steps} / 4` : "Шинэ хичээл"}</span>
            </span>
          </button>
        );
      })}

      <div className="card">
        <b>Алдаануудын дэвтэр</b>
        <p className="muted">{nMistakes ? `${nMistakes} асуулт давтахыг хүлээж байна` : "Одоогоор алдаа алга 🎉"}</p>
        <button className="btn alt" onClick={onMistakes}>Нээх</button>
      </div>

      <div className="card">
        <b>Өдөр бүр хичээллэх хугацаа</b>
        <div className="row">
          {GOALS.map((g) => (
            <button key={g.q} className={"chip" + (s.goal === g.q ? " on" : "")} onClick={() => onGoal(g.q)}>{g.label}</button>
          ))}
        </div>
      </div>

      {Object.keys(s.stats).length > 0 && (
        <div className="card">
          <b>Чадварын түвшин</b>
          {Object.keys(SKILL_MN).filter((k) => s.stats[k]).map((k) => (
            <p className="muted" key={k}>{SKILL_MN[k]}: {"★".repeat(s.stats[k].diff)}{"☆".repeat(3 - s.stats[k].diff)}</p>
          ))}
        </div>
      )}
    </>
  );
}
