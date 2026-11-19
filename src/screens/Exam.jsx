import { useState } from "react";
import { Exercise } from "./Session";
import { record } from "../lib/store";

export default function Exam({ state, items, onChange, onBack, onFinish }) {
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [right, setRight] = useState(0);

  if (!items.length) return <div className="card res"><h2>Шалгалт хийх зүйл алга</h2><button className="btn" onClick={onBack}>Буцах</button></div>;
  if (index >= items.length) {
    return <div className="card res"><div className="big">{right >= items.length * 0.7 ? "🏆" : "💪"}</div><h2>7 хоногийн шалгалт</h2><p className="big2">{right} / {items.length} зөв</p><p className="muted">{right >= items.length * 0.7 ? "Сайн байна! Дараагийн долоо хоногт ахиад үзээрэй." : "Дахин сураад, дараа нь дахин оролдоорой."}</p><button className="btn" onClick={() => onFinish(right, items.length, items)}>Үр дүнг хадгалах</button></div>;
  }

  const item = items[index];
  const submit = (ok) => {
    onChange(record(state, item, ok));
    setResult({ ok });
    if (ok) setRight((value) => value + 1);
  };
  const next = () => { setResult(null); setIndex((value) => value + 1); };

  return (
    <>
      <div className="top"><button className="back" onClick={onBack}>✕</button><div className="bar grow"><i style={{ width: (index / items.length) * 100 + "%" }} /></div><span className="pill">{index + 1} / {items.length}</span></div>
      <div className="card"><b>📝 7 хоногийн шалгалт</b><p className="muted">Энэ долоо хоногийн хичээл болон алдаануудаас.</p></div>
      <Exercise key={item.id + index} item={item} locked={!!result} onSubmit={submit} autoSpeak={false} />
      {result && <div className={"fb " + (result.ok ? "good" : "bad")}><b>{result.ok ? "Зөв! 🎉" : "Буруу"}</b>{!result.ok && <p>Зөв хариулт: <b>{item.a}</b></p>}{item.tip && <p>💡 {item.tip}</p>}<button className="btn" onClick={next}>Үргэлжлүүлэх</button></div>}
    </>
  );
}
