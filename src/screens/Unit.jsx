import { useState } from "react";
import { ROUNDS } from "../lib/session";

export default function Unit({ unit, index, s, onBack, onLearn, onRound, onFree }) {
  const [len, setLen] = useState(20);
  const learned = !!s.learned[unit.id];
  const ok = (n) => !!(s.passed[unit.id] || s.rounds?.[unit.id]?.[n]);
  const allDone = ROUNDS.every((r) => ok(r.n));
  return (
    <>
      <div className="top">
        <button className="back" onClick={onBack} aria-label="Буцах">←</button>
        <h1>{index + 1}. {unit.title}</h1>
      </div>

      <div className="card">
        <b>📖 Сурах</b>
        <p className="muted">Эхлээд шинэ зүйлсийг үзэж, дуудлагыг нь сонсоно. Асуулт зөвхөн үзсэн зүйлээс гарна.</p>
        <button className="btn" onClick={onLearn}>{learned ? "Дахин үзэх" : "Хичээл эхлэх"}</button>
      </div>

      <h2 className="sec">Дасгалын шат</h2>
      <p className="muted">Шат бүрийг 70%-иар давна. 4 шатыг бүгдийг давбал дараагийн хичээл нээгдэнэ.</p>
      <div className="ladder-intro"><span>🗺️</span><div><b>Түвшний аялал</b><small>Алхам бүрээр нэг шинэ чадвар нээнэ.</small></div><span>🌸</span></div>
      <div className="ladder-map">
        {ROUNDS.map((r) => {
          const locked = !learned || (r.n > 1 && !ok(r.n - 1));
          return <div className={"map-step stop-" + r.n} key={r.n}><button className={"step" + (ok(r.n) ? " ok" : "")} disabled={locked} onClick={() => onRound(r.n)}><span className="no">{ok(r.n) ? "✅" : r.emoji}</span><span><b>{r.n}. {r.title}</b><span className="sub">{r.sub}</span></span><span className="step-go">{locked ? "🔒" : "→"}</span></button></div>;
        })}
        <div className="map-finish">🏁 <span>Энд хүрээд дараагийн хичээл нээгдэнэ!</span></div>
      </div>
      {allDone && <div className="card res"><b>Хичээл давлаа! 🎉 Дараагийн хичээл нээгдсэн.</b></div>}

      <div className="card">
        <b>♾️ Дахин дасгал (хязгааргүй)</b>
        <p className="muted">Энэ хичээлийн шинэ асуултууд. Алдсан зүйлс нь илүү олон гарна.</p>
        <div className="row">
          {[10, 20, 40].map((n) => (
            <button key={n} className={"chip" + (len === n ? " on" : "")} onClick={() => setLen(n)}>{n} асуулт</button>
          ))}
        </div>
        <button className="btn alt" disabled={!learned} onClick={() => onFree(len)}>Эхлэх</button>
      </div>
    </>
  );
}
