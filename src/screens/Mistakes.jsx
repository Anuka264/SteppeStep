import { fromKey } from "../lib/questions";
import { learnedPool } from "../lib/session";
import { dstr } from "../lib/store";

export default function Mistakes({ s, onBack, onReview }) {
  const pool = learnedPool(s);
  const rows = Object.entries(s.mistakes)
    .map(([key, m]) => ({ item: fromKey(key, pool), m, key }))
    .filter((r) => r.item);
  return (
    <>
      <div className="top">
        <button className="back" onClick={onBack} aria-label="Буцах">←</button>
        <h1>Алдаануудын дэвтэр</h1>
      </div>
      {!rows.length && <div className="card">Алдаа алга. Сайн байна! 🎉</div>}
      {rows.map(({ item, m, key }) => (
        <div className="card" key={key}>
          <b>{item.type === "listen" || item.type === "dictate" ? "🔊 " + item.say : item.q}</b>
          {item.hint && <p className="muted">{item.hint}</p>}
          <p>Зөв хариулт: <b>{item.a}</b></p>
          {item.tip && <p className="muted">💡 {item.tip}</p>}
          <p className="muted">{m.due <= dstr() ? "Давтах цаг боллоо" : "Дараагийн давтлага: " + m.due}</p>
        </div>
      ))}
      {rows.length > 0 && <button className="btn" onClick={onReview}>Бүгдийг давтах</button>}
    </>
  );
}
