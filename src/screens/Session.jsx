import { useEffect, useState } from "react";
import { record } from "../lib/store";
import { shuffle } from "../lib/session";
import { say } from "../lib/speech";

const norm = (t) =>
  t.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z' ]/g, "").replace(/\s+/g, " ").trim();

const ASK = {
  mc: "Зөв хариултыг сонго",
  type: "Англиар бич",
  order: "Үгсийг зөв дарааллаар байрлуул",
  listen: "Сонсоод зөв хариултыг сонго",
};

function Exercise({ item, locked, onSubmit }) {
  const [val, setVal] = useState("");
  const [picked, setPicked] = useState([]);
  const [sel, setSel] = useState(null);
  const [words] = useState(() => (item.words ? shuffle(item.words) : []));

  useEffect(() => {
    if (item.type === "listen") say(item.say);
  }, [item]);

  const isMc = item.type === "mc" || item.type === "listen";
  const choose = (o) => {
    if (locked) return;
    setSel(o);
    onSubmit(o === item.a);
  };
  const checkText = () => {
    const ok = [item.a, ...(item.alts || [])].some((x) => norm(x) === norm(val));
    onSubmit(ok);
  };
  const checkOrder = () => onSubmit(picked.map((k) => words[k]).join(" ") === item.a);

  return (
    <div>
      <p className="muted">{item.ask || ASK[item.type]}</p>
      <div className="card q">
        {item.passage && <p className="passage">{item.passage}</p>}
        {item.type === "listen" ? (
          <button className="spk" onClick={() => say(item.say)} aria-label="Сонсох">🔊</button>
        ) : (
          <h2>{item.q}</h2>
        )}
      </div>

      {isMc && (
        <div className="opts">
          {item.opts.map((o) => (
            <button
              key={o}
              disabled={locked}
              className={"opt" + (locked && o === item.a ? " ok" : "") + (locked && sel === o && o !== item.a ? " no" : "")}
              onClick={() => choose(o)}
            >
              {o}
            </button>
          ))}
        </div>
      )}

      {item.type === "type" && (
        <>
          <input
            className="input"
            value={val}
            disabled={locked}
            autoFocus
            autoCapitalize="none"
            autoComplete="off"
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && val.trim() && !locked && checkText()}
          />
          {!locked && <button className="btn" disabled={!val.trim()} onClick={checkText}>Шалгах</button>}
        </>
      )}

      {item.type === "order" && (
        <>
          <div className="slot">{picked.map((k) => words[k]).join(" ") || "\u00a0"}</div>
          <div className="tiles">
            {words.map((w, k) => (
              <button key={k} className="tile" disabled={locked || picked.includes(k)} onClick={() => setPicked([...picked, k])}>
                {w}
              </button>
            ))}
          </div>
          {!locked && (
            <div className="row">
              <button className="btn alt" onClick={() => setPicked(picked.slice(0, -1))}>⌫ Арилгах</button>
              <button className="btn" disabled={picked.length < words.length} onClick={checkOrder}>Шалгах</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function Session({ state, items, onChange, onExit }) {
  const [i, setI] = useState(0);
  const [res, setRes] = useState(null);
  const [right, setRight] = useState(0);

  if (!items.length) {
    return (
      <div className="card res">
        <h2>Одоогоор асуулт алга 🎉</h2>
        <button className="btn" onClick={onExit}>Буцах</button>
      </div>
    );
  }
  if (i >= items.length) {
    return (
      <div className="card res">
        <div className="big">{right === items.length ? "🏆" : "⭐"}</div>
        <h2>{right} / {items.length} зөв</h2>
        <p className="muted">+{right * 10} XP</p>
        <button className="btn" onClick={onExit}>Дуусгах</button>
      </div>
    );
  }

  const item = items[i];
  const submit = (ok) => {
    onChange(record(state, item, ok));
    setRes({ ok });
    if (ok) setRight((r) => r + 1);
  };
  const next = () => {
    setRes(null);
    setI(i + 1);
  };

  return (
    <>
      <div className="top">
        <button className="back" onClick={onExit} aria-label="Гарах">✕</button>
        <div className="bar grow"><i style={{ width: (i / items.length) * 100 + "%" }} /></div>
      </div>
      <Exercise key={item.id} item={item} locked={!!res} onSubmit={submit} />
      {res && (
        <div className={"fb " + (res.ok ? "good" : "bad")}>
          <b>{res.ok ? "Зөв! 🎉" : "Буруу"}</b>
          {!res.ok && <p>Зөв хариулт: <b>{item.a}</b></p>}
          {item.tip && <p>💡 {item.tip}</p>}
          <button className="btn" onClick={next}>Үргэлжлүүлэх</button>
        </div>
      )}
    </>
  );
}
