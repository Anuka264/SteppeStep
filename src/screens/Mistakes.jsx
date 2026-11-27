import { useMemo, useState } from "react";
import { fromKey } from "../lib/questions";
import { learnedPool } from "../lib/session";
import { dstr } from "../lib/store";

const CATEGORIES = [
  { id: "writing", icon: "✍️", label: "Бичих" },
  { id: "grammar", icon: "📚", label: "Дүрэм" },
  { id: "listening", icon: "🎧", label: "Сонсох" },
  { id: "reading", icon: "📖", label: "Унших" },
  { id: "vocab", icon: "🧠", label: "Үгсийн сан" },
  { id: "alphabet", icon: "🔤", label: "Цагаан толгой" },
];

const KIND_LABELS = {
  type: "Бичих",
  dictate: "Сонсож бичих",
  order: "Үгсийг зөв дараалалд оруулах",
  mc: "Сонгох",
  listen: "Сонсож сонгох",
};

const answerText = (item) => (
  item.type === "order" && item.words?.every((word) => String(word).trim().length === 1)
    ? String(item.a).replace(/s+/g, "")
    : item.a
);

export default function Mistakes({ s, onBack, onReview }) {
  const [filter, setFilter] = useState("all");
  const pool = learnedPool(s);
  const rows = useMemo(() => Object.entries(s.mistakes || {})
    .map(([key, m]) => ({ item: fromKey(key, pool), m, key }))
    .filter((row) => row.item), [pool, s.mistakes]);
  const dueCount = rows.filter(({ m }) => !m.due || m.due <= dstr()).length;
  const visibleRows = filter === "all" ? rows : rows.filter(({ item }) => item.skill === filter);
  const groups = CATEGORIES
    .map((category) => ({ ...category, rows: visibleRows.filter(({ item }) => item.skill === category.id) }))
    .filter((category) => category.rows.length);

  return (
    <>
      <div className="top">
        <button className="back" onClick={onBack} aria-label="Буцах">←</button>
        <h1>Алдааны дэвтэр</h1>
      </div>

      <div className="mistake-summary card">
        <div><span className="mistake-summary-number">{rows.length}</span><span>Нийт алдаа</span></div>
        <div><span className="mistake-summary-number">{dueCount}</span><span>Давтах цаг болсон</span></div>
        <div><span className="mistake-summary-number">{groups.length}</span><span>Ангилал</span></div>
      </div>

      {rows.length > 0 && (
        <div className="mistake-filters" role="tablist" aria-label="Алдааны ангилал">
          <button className={"chip" + (filter === "all" ? " on" : "")} onClick={() => setFilter("all")}>Бүгд <small>{rows.length}</small></button>
          {CATEGORIES.map((category) => {
            const count = rows.filter(({ item }) => item.skill === category.id).length;
            return count > 0 ? <button key={category.id} className={"chip" + (filter === category.id ? " on" : "")} onClick={() => setFilter(category.id)}>{category.icon} {category.label} <small>{count}</small></button> : null;
          })}
        </div>
      )}

      {!rows.length && <div className="card empty-mistakes"><div className="big">🎉</div><h2>Алдаа алга!</h2><p className="muted">Сайн байна. Дараагийн хичээлээ үргэлжлүүлээрэй.</p></div>}

      {groups.map((group) => (
        <section className="mistake-group" key={group.id}>
          <div className="mistake-group-heading">
            <div><h2>{group.icon} {group.label}</h2><span>{group.rows.length} алдаа</span></div>
            <button className="btn alt" onClick={() => onReview(group.rows.map(({ key }) => key))}>Энэ ангиллыг давтах</button>
          </div>
          <div className="mistake-list">
            {group.rows.map(({ item, m, key }) => {
              const due = !m.due || m.due <= dstr();
              return (
                <article className="mistake-card" key={key}>
                  <div className="mistake-card-main">
                    <div className="mistake-card-title">{item.type === "listen" || item.type === "dictate" ? "🔊 " + item.say : item.q}</div>
                    {item.hint && <p className="muted">{item.hint}</p>}
                    <p className="mistake-answer">Зөв хариулт: <b>{answerText(item)}</b></p>
                    {item.tip && <p className="muted">💡 {item.tip}</p>}
                    <div className="mistake-meta">
                      <span>{item.level || "A1"} · {item.topic || "ерөнхий"}</span>
                      <span>{KIND_LABELS[item.type] || "Дасгал"}</span>
                      <span>{m.wrongCount || 1} удаа алдсан</span>
                      {m.lastWrong && <span>Сүүлд: {m.lastWrong}</span>}
                    </div>
                    <p className={"mistake-due" + (due ? " due" : "")}>{due ? "🔁 Одоо давтахад бэлэн" : "Дараагийн давтлага: " + m.due}</p>
                  </div>
                  <button className="mistake-review-btn" onClick={() => onReview([key])}>Давтах</button>
                </article>
              );
            })}
          </div>
        </section>
      ))}

      {rows.length > 0 && <button className="btn mistake-review-all" onClick={() => onReview(visibleRows.map(({ key }) => key))}>{filter === "all" ? "Бүх алдааг давтах" : "Энэ жагсаалтыг давтах"}</button>}
    </>
  );
}
