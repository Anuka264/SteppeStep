import { SKILL_MN } from "../data/items";

const GOALS = [
  { q: 10, label: "≈ 5 мин" },
  { q: 20, label: "≈ 10 мин" },
  { q: 40, label: "≈ 20 мин" },
];

export default function Home({ s, onPractice, onMistakes, onGoal }) {
  const pct = Math.min(100, Math.round((s.todayCount / s.goal) * 100));
  const nMistakes = Object.keys(s.mistakes).length;
  return (
    <>
      <div className="top">
        <h1>SteppeStep</h1>
        <span className="pill">🔥 {s.streak}</span>
        <span className="pill">⭐ {s.xp}</span>
      </div>

      <div className="card">
        <b>Өнөөдрийн зорилго</b>
        <div className="bar"><i style={{ width: pct + "%" }} /></div>
        <p className="muted">{s.todayCount} / {s.goal} асуулт {pct >= 100 && "✅"}</p>
        <button className="btn" onClick={onPractice}>Дасгал эхлэх</button>
      </div>

      <div className="card">
        <b>Алдаануудын дэвтэр</b>
        <p className="muted">{nMistakes ? `${nMistakes} асуулт давтахыг хүлээж байна` : "Одоогоор алдаа алга 🎉"}</p>
        <button className="btn alt" onClick={onMistakes}>Нээх</button>
      </div>

      <div className="card">
        <b>Өдөр бүр хичээллэх хугацаа</b>
        <div className="row">
          {GOALS.map((g) => (
            <button key={g.q} className={"chip" + (s.goal === g.q ? " on" : "")} onClick={() => onGoal(g.q)}>
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <b>Түвшин (чадвар тус бүрээр)</b>
        {Object.keys(SKILL_MN).map((k) => (
          <p className="muted" key={k}>{SKILL_MN[k]}: {"★".repeat(s.stats[k]?.diff || 1)}{"☆".repeat(3 - (s.stats[k]?.diff || 1))}</p>
        ))}
      </div>
    </>
  );
}
