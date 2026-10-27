import { ITEMS } from "../data/items";
import { dstr } from "../lib/store";

export default function Mistakes({ s, onBack, onReview }) {
  const rows = Object.entries(s.mistakes)
    .map(([id, m]) => ({ item: ITEMS.find((i) => i.id === id), m }))
    .filter((r) => r.item);
  return (
    <>
      <div className="top">
        <button className="back" onClick={onBack} aria-label="Буцах">←</button>
        <h1>Алдаануудын дэвтэр</h1>
      </div>
      {!rows.length && <div className="card">Алдаа алга. Сайн байна! 🎉</div>}
      {rows.map(({ item, m }) => (
        <div className="card" key={item.id}>
          <b>{item.passage ? item.passage + " — " : ""}{item.q || item.say}</b>
          <p>Зөв хариулт: <b>{item.a}</b></p>
          {item.tip && <p className="muted">💡 {item.tip}</p>}
          <p className="muted">{m.due <= dstr() ? "Давтах цаг боллоо" : "Дараагийн давтлага: " + m.due}</p>
        </div>
      ))}
      {rows.length > 0 && <button className="btn" onClick={onReview}>Бүгдийг давтах</button>}
    </>
  );
}
