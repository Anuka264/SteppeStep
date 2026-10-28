import { useState } from "react";
import { say } from "../lib/speech";
import { C, EX } from "../lib/concepts";

function Card({ c }) {
  if (c.rule) {
    return (
      <div className="card">
        <h2>{c.rule.title}</h2>
        {c.rule.body.map((p, i) => <p key={i}>{p}</p>)}
      </div>
    );
  }
  if (c.type === "letter") {
    const w = C["W:" + c.word];
    return (
      <div className="card q">
        <div className="bigl">{c.up}{c.lo}</div>
        <p>Нэр: <b>{c.name}</b> · Эхлэх дуу: <b>{c.sound}</b></p>
        <button className="spk" onClick={() => say(c.tts)} aria-label="Үсгийг сонсох">🔊</button>
        <p className="ex">{w.emoji} <b>{w.en}</b> — {w.mn}
          <button className="spk sm" onClick={() => say(w.en)} aria-label="Үгийг сонсох">🔊</button>
        </p>
      </div>
    );
  }
  if (c.type === "word") {
    const e = EX[c.id];
    return (
      <div className="card q">
        <div className="em">{c.emoji}</div>
        <h2>{c.en}</h2>
        <p className="muted">{c.mn}</p>
        <button className="spk" onClick={() => say(c.en)} aria-label="Сонсох">🔊</button>
        {e && (
          <div className="exs">
            <b>{e.en}</b>
            <button className="spk sm" onClick={() => say(e.en)} aria-label="Өгүүлбэрийг сонсох">🔊</button>
            <small>{e.mn}</small>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="card q">
      <h2>{c.en}</h2>
      <p className="muted">{c.mn}</p>
      <button className="spk" onClick={() => say(c.en)} aria-label="Сонсох">🔊</button>
    </div>
  );
}

export default function Learn({ unit, onBack, onFinish }) {
  // example sentences are shown inside their word's card, gap exercises are not cards
  const cards = [
    ...(unit.rule ? [{ rule: unit.rule }] : []),
    ...unit.ids.map((id) => C[id]).filter((c) => c.type !== "gap" && !c.ofWord),
  ];
  const [i, setI] = useState(0);
  const last = i === cards.length - 1;
  return (
    <>
      <div className="top">
        <button className="back" onClick={onBack} aria-label="Буцах">✕</button>
        <div className="bar grow"><i style={{ width: ((i + 1) / cards.length) * 100 + "%" }} /></div>
      </div>
      <p className="muted">{i + 1} / {cards.length} · 🔊 дээр дарж сонс, чанга давтан хэл!</p>
      <Card c={cards[i]} />
      <div className="row">
        {i > 0 && <button className="btn alt" onClick={() => setI(i - 1)}>←</button>}
        {!last ? (
          <button className="btn" onClick={() => setI(i + 1)}>Дараагийнх</button>
        ) : (
          <button className="btn" onClick={onFinish}>Дасгал эхлэх 🎯</button>
        )}
      </div>
    </>
  );
}
