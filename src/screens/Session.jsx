import { useEffect, useRef, useState } from "react";
import { record } from "../lib/store";
import { shuffle, norm } from "../lib/util";
import { say } from "../lib/speech";

export function Exercise({ item, locked, onSubmit, autoSpeak = true, focusSignal = "idle" }) {
  const [val, setVal] = useState("");
  const [typedOrder, setTypedOrder] = useState("");
  const [picked, setPicked] = useState([]);
  const [sel, setSel] = useState(null);
  const orderCheckRef = useRef(null);
  const orderInputRef = useRef(null);
  const textInputRef = useRef(null);
  const [words] = useState(() => (item.words ? shuffle(item.words) : []));
  const speakOnly = item.type === "listen" || item.type === "dictate";

  useEffect(() => {
    if (autoSpeak && speakOnly) say(item.say);
  }, [autoSpeak, item, speakOnly]);

  useEffect(() => {
    if (focusSignal !== "error" || locked) return;
    requestAnimationFrame(() => {
      if (item.type === "order") orderInputRef.current?.focus();
      else textInputRef.current?.focus();
    });
  }, [focusSignal, item.type, locked]);

  const isMc = item.type === "mc" || item.type === "listen";
  const isText = item.type === "type" || item.type === "dictate";
  const charOrder = item.type === "order" && words.every((word) => String(word).trim().length === 1);
  const choose = (o) => {
    if (locked) return;
    setSel(o);
    onSubmit(o === item.a);
  };
  const answerMatches = (value) => (item.answers || [item.a]).some((answer) => norm(answer) === norm(value));
  const checkText = () => onSubmit(answerMatches(val));
  const sanitizeOrder = (value, fallback = typedOrder) => {
    const bank = words.map((word) => norm(String(word).trim()));
    if (charOrder) {
      const accepted = [];
      const rawValue = String(value).toLowerCase();
      if (/[^a-z]/.test(rawValue)) return fallback;
      for (const char of rawValue) {
        const index = bank.indexOf(char);
        if (index < 0) return fallback;
        accepted.push(char);
        bank.splice(index, 1);
      }
      return accepted.join("");
    }
    const rawValue = String(value).replace(/^\s+/, "");
    const rawTokens = rawValue.split(/\s+/).filter(Boolean);
    const accepted = [];
    for (let tokenIndex = 0; tokenIndex < rawTokens.length; tokenIndex += 1) {
      const token = rawTokens[tokenIndex];
      const normalized = norm(token);
      const index = bank.indexOf(normalized);
      if (index >= 0) {
        accepted.push(token);
        bank.splice(index, 1);
        continue;
      }
      // Keep a valid final prefix so keyboard typing feels natural. Once the
      // word is complete, it is converted to the matching tile below.
      if (tokenIndex === rawTokens.length - 1) {
        const prefixIndex = bank.findIndex((word) => word.startsWith(normalized));
        if (prefixIndex >= 0) accepted.push(token);
        else return fallback;
      } else {
        return fallback;
      }
    }
    return accepted.join(" ") + (/\s$/.test(value) && accepted.length ? " " : "");
  };
  const orderComplete = charOrder ? typedOrder.length === words.length : picked.length === words.length;
  const checkOrder = () => {
    const compact = (value) => norm(value).replace(/\s+/g, "");
    const matches = charOrder
      ? (item.answers || [item.a]).some((answer) => compact(answer) === compact(typedOrder))
      : answerMatches(typedOrder);
    onSubmit(matches);
  };
  const indicesForOrder = (value) => {
    const remaining = words.map((word) => norm(String(word).trim()));
    const tokens = charOrder ? [...String(value)] : String(value).trim().split(/\s+/).filter(Boolean);
    return tokens.map((token) => {
      const index = remaining.indexOf(norm(token));
      if (index < 0) return null;
      remaining[index] = null;
      return index;
    }).filter((index) => index !== null);
  };
  const chooseWord = (k) => {
    if (locked || picked.includes(k)) return;
    const nextValue = charOrder ? typedOrder + words[k] : [typedOrder, words[k]].filter(Boolean).join(" ");
    const cleanValue = sanitizeOrder(nextValue);
    setTypedOrder(cleanValue);
    const selected = indicesForOrder(cleanValue);
    setPicked(selected);
    requestAnimationFrame(() => orderInputRef.current?.focus());
  };
  const typeOrder = (event) => {
    const cleanValue = sanitizeOrder(event.target.value);
    setTypedOrder(cleanValue);
    const selected = indicesForOrder(cleanValue);
    setPicked(selected);
  };
  const removeLastOrder = (character = false) => {
    if (!typedOrder) return;
    const nextValue = charOrder || character
      ? typedOrder.slice(0, -1)
      : typedOrder.trim().split(/\s+/).slice(0, -1).join(" ");
    setTypedOrder(nextValue);
    setPicked(indicesForOrder(nextValue));
    requestAnimationFrame(() => orderInputRef.current?.focus());
  };

  return (
    <div className="exercise-card">
      <div className="exercise-banner"><div><span className="exercise-kicker">МИНИЙ ДАСГАЛ</span><p className="muted">{item.ask}</p></div><span className="exercise-art">{item.emoji || (speakOnly ? "🎧" : item.type === "order" ? "🧩" : "🌟")}</span></div>
      <div className="card q">
        {speakOnly ? (
          <button className="spk" onClick={() => say(item.say)} aria-label="Сонсох">🔊</button>
        ) : (
          <h2>{item.q}</h2>
        )}
        {item.hint && <p className="hint">{item.hint}</p>}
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

      {isText && (
        <>
          <input
            ref={textInputRef}
            className="input"
            value={val}
            disabled={locked}
            autoFocus
            autoCapitalize="none"
            autoComplete="off"
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && val.trim() && !locked) { e.preventDefault(); e.stopPropagation(); checkText(); } }}
          />
          {!locked && <button className="btn" disabled={!val.trim()} onClick={checkText}>Шалгах</button>}
        </>
      )}

      {item.type === "order" && (
        <>
          <div className="order-board">
          <input ref={orderInputRef} className="input order-input" value={typedOrder} disabled={locked} autoFocus autoCapitalize="none" autoComplete="off" placeholder={charOrder ? "Үсгүүдээ энд бичээрэй…" : "Үгсээ энд бичээрэй…"} onChange={typeOrder} onKeyDown={(event) => { if (event.key === "Backspace" && !locked) { event.preventDefault(); removeLastOrder(true); } else if (event.key === "Enter" && !locked && orderComplete) { event.preventDefault(); event.stopPropagation(); checkOrder(); } }} />
            <div className="tiles">
              {words.map((w, k) => (
                <button key={k} className="tile" disabled={locked || picked.includes(k)} onClick={() => chooseWord(k)}>{w}</button>
              ))}
            </div>
          </div>
          {!locked && (
            <div className="row">
              <button className="btn alt" onClick={removeLastOrder}>⌫ Арилгах</button>
              <button ref={orderCheckRef} className="btn" disabled={!orderComplete} onClick={checkOrder}>Шалгах</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function Session({ state, items, passMode, onChange, onExit, onDone }) {
  const [i, setI] = useState(0);
  const [res, setRes] = useState(null);
  const [right, setRight] = useState(0);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!res || !items[i]) return undefined;
    const retryable = !res.ok && ["type", "dictate", "order"].includes(items[i].type);
    const onWindowKeyDown = (event) => {
      if (event.key !== "Enter") return;
      const target = event.target;
      const editing = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
      if (editing && retryable) return;
      event.preventDefault();
      event.stopPropagation();
      if (retryable) {
        setRes(null);
        setAttempt((value) => value + 1);
      } else {
        setRes(null);
        setAttempt(0);
        setI((current) => current + 1);
      }
    };
    window.addEventListener("keydown", onWindowKeyDown);
    return () => window.removeEventListener("keydown", onWindowKeyDown);
  }, [i, items, res]);

  if (!items.length) {
    return (
      <div className="session-screen"><div className="card res session-result">
        <h2>Одоогоор асуулт алга 🎉</h2>
        <button className="btn" onClick={onExit}>Буцах</button>
      </div></div>
    );
  }
  if (i >= items.length) {
    const pass = right / items.length >= 0.7;
    return (
      <div className="session-screen"><div className="card res session-result">
        <div className="big">{right === items.length ? "🏆" : pass ? "⭐" : "💪"}</div>
        <h2>{right} / {items.length} зөв</h2>
        <p className="muted">+{right * 10} XP</p>
        {passMode && <p><b>{pass ? "Шат давлаа ✅" : "70% хэрэгтэй. Дахин оролдоод үзээрэй!"}</b></p>}
        <button className="btn" autoFocus onClick={() => onDone(right, items.length)}>Дуусгах</button>
      </div></div>
    );
  }

  const item = items[i];
  const requiresRetry = ["type", "dictate", "order"].includes(item.type);
  const displayAnswer = item.type === "order" && item.words?.every((word) => String(word).trim().length === 1)
    ? String(item.a).replace(/\s+/g, "")
    : item.a;
  const submit = (ok) => {
    onChange(record(state, item, ok));
    setRes({ ok });
    if (ok) setRight((r) => r + 1);
  };
  const next = () => {
    setRes(null);
    setAttempt(0);
    setI((current) => current + 1);
  };
  const retry = () => {
    setRes(null);
    setAttempt((value) => value + 1);
  };
  const retryableError = res && !res.ok && requiresRetry;
  const activateFeedback = () => {
    if (!res) return;
    if (!res.ok && requiresRetry) retry();
    else next();
  };
  const handleSessionKeyDown = (event) => {
    if (!res || event.key !== "Enter") return;
    const target = event.target;
    const editing = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
    if (editing && retryableError) return;
    event.preventDefault();
    event.stopPropagation();
    activateFeedback();
  };

  return (
    <div className="session-screen" onKeyDown={handleSessionKeyDown}>
      <div className="top">
        <button className="back" onClick={onExit} aria-label="Гарах">✕</button>
        <div className="bar grow"><i style={{ width: (i / items.length) * 100 + "%" }} /></div>
        <span className="pill">{i + 1} / {items.length}</span>
      </div>
      <Exercise
        key={item.id + i + ":" + attempt}
        item={item}
        locked={!!res && !retryableError}
        focusSignal={retryableError ? "error" : res?.ok ? "done" : "idle"}
        onSubmit={submit}
      />
      {res && (
        <div className={"fb " + (res.ok ? "good" : "bad")}>
          <b>{res.ok ? "Зөв! 🎉" : "Буруу"}</b>
          {!res.ok && <p>Зөв хариулт: <b>{displayAnswer}</b></p>}
          {item.tip && <p>💡 {item.tip}</p>}
          <button
            type="button"
            className="btn"
            autoFocus={!retryableError}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                event.stopPropagation();
                activateFeedback();
              }
            }}
            onClick={(event) => { event.preventDefault(); event.stopPropagation(); activateFeedback(); }}
          >
            {!res.ok && requiresRetry ? "Дахин оролдох" : "Үргэлжлүүлэх"}
          </button>
        </div>
      )}
    </div>
  );
}
