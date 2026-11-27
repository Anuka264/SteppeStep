import { useEffect, useState } from "react";
import { Exercise } from "./Session";
import { activeDayCount, isWeeklyExamDue, nextExamMilestone, record } from "../lib/store";

export default function Exam({ state, items, onChange, onBack, onStart, onFinish }) {
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [right, setRight] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const currentItem = items[index];
  const milestone = nextExamMilestone(state);
  const requiresRetry = currentItem ? ["type", "dictate", "order"].includes(currentItem.type) : false;
  const retryableError = result && !result.ok && requiresRetry;

  useEffect(() => {
    if (!result || !currentItem) return undefined;
    const onWindowKeyDown = (event) => {
      if (event.key !== "Enter") return;
      const target = event.target;
      const editing = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
      if (editing && retryableError) return;
      event.preventDefault();
      event.stopPropagation();
      if (retryableError) {
        setResult(null);
        setAttempt((value) => value + 1);
      } else {
        setResult(null);
        setAttempt(0);
        setIndex((value) => value + 1);
      }
    };
    window.addEventListener("keydown", onWindowKeyDown);
    return () => window.removeEventListener("keydown", onWindowKeyDown);
  }, [currentItem, result, retryableError]);

  if (!items.length) {
    const exams = state.exams || [];
    const due = isWeeklyExamDue(state);
    return <div className="exam-history">
      <div className="top"><button className="back" onClick={onBack}>✕</button><div><span className="muted top-kicker">СУРГАЛТЫН ЯВЦ</span><h1>7 хоногийн шалгалт</h1></div></div>
      <section className="exam-history-hero"><div><span className="eyebrow">ДАРААГИЙН ШАЛГАЛТ</span><h2>{milestone} дахь идэвхтэй өдөр</h2><p>{activeDayCount(state)} / {milestone} өдөр</p></div><span className="exam-history-mascot">🦊</span></section>
      <div className="exam-history-grid">
        <section className="card exam-history-list"><div className="section-heading"><h2>Шалгалтын түүх</h2><span>📚</span></div>{exams.length ? exams.map((exam) => <div className="exam-history-row" key={exam.id || exam.date}><span className="exam-history-icon">{(Number(exam.score) / Math.max(1, Number(exam.total))) >= 0.7 ? "🏆" : "📘"}</span><div><b>{exam.milestone ? `${exam.milestone} дахь идэвхтэй өдөр` : "Өмнөх шалгалт"}</b><small className="muted">{exam.date || "—"} · {exam.score} / {exam.total} зөв</small></div></div>) : <p className="muted">Одоогоор шалгалтын үр дүн алга.</p>}</section>
        <section className="card exam-history-action"><span className="exam-action-icon">{due ? "🚀" : "🔒"}</span><h2>{due ? "Шалгалт нээгдлээ" : "Шалгалт түгжээтэй"}</h2><button className="btn" disabled={!due} onClick={onStart}>{due ? `${milestone} дахь өдрийн шалгалт эхлүүлэх` : `${milestone} дахь өдөр нээгдэнэ`}</button></section>
      </div>
    </div>;
  }
  if (index >= items.length) {
    return <div className="card res"><div className="big">{right >= items.length * 0.7 ? "🏆" : "💪"}</div><h2>{milestone} дахь идэвхтэй өдрийн шалгалт</h2><p className="big2">{right} / {items.length} зөв</p><p className="muted">{right >= items.length * 0.7 ? "Сайн байна! Дараагийн шалгалт дараагийн 7 идэвхтэй өдрийн дараа нээгдэнэ." : "Дахин сураад, дараа нь дахин оролдоорой."}</p><button className="btn" autoFocus onClick={() => onFinish(right, items.length, items)}>Үр дүнг хадгалах</button></div>;
  }

  const item = items[index];
  const submit = (ok) => {
    onChange(record(state, item, ok));
    setResult({ ok });
    if (ok) setRight((value) => value + 1);
  };
  const next = () => { setResult(null); setIndex((value) => value + 1); };
  const retry = () => { setResult(null); setAttempt((value) => value + 1); };

  return (
    <>
      <div className="top"><button className="back" onClick={onBack}>✕</button><div className="bar grow"><i style={{ width: (index / items.length) * 100 + "%" }} /></div><span className="pill">{index + 1} / {items.length}</span></div>
      <div className="card"><b>📝 {milestone} дахь идэвхтэй өдрийн шалгалт</b><p className="muted">Энэ шалгалт өдөр {milestone}-д нээгдэж, дараагийн шалгалт 7 идэвхтэй өдрийн дараа нээгдэнэ.</p></div>
      <Exercise key={item.id + index + ":" + attempt} item={item} locked={!!result && !retryableError} focusSignal={retryableError ? "error" : result?.ok ? "done" : "idle"} onSubmit={submit} autoSpeak={false} />
      {result && <div className={"fb " + (result.ok ? "good" : "bad")}><b>{result.ok ? "Зөв! 🎉" : "Буруу"}</b>{!result.ok && <p>Зөв хариулт: <b>{item.a}</b></p>}{item.tip && <p>💡 {item.tip}</p>}<button className="btn" autoFocus={!retryableError} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); event.stopPropagation(); if (retryableError) retry(); else next(); } }} onClick={retryableError ? retry : next}>{retryableError ? "Дахин оролдох" : "Үргэлжлүүлэх"}</button></div>}
    </>
  );
}
