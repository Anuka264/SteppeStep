import { useEffect, useRef, useState } from "react";
import { READINGS } from "../data/readings";
import { recordReading } from "../lib/store";

const levelMarks = { A1: "🌱", A2: "🌸", B1: "⚔️", B2: "🔥", C1: "⚡", C2: "👑" };

export default function Reading({ state, onChange, onBack }) {
  const [selectedId, setSelectedId] = useState(READINGS[0]?.id);
  const [gloss, setGloss] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [choice, setChoice] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const recorded = useRef(new Set());
  const passage = READINGS.find((item) => item.id === selectedId) || READINGS[0];
  const progress = state?.readingProgress?.[passage.id] || { reads: 0, attempts: 0, bestScore: 0, total: passage.questions.length };

  useEffect(() => {
    if (!passage || recorded.current.has(passage.id)) return;
    recorded.current.add(passage.id);
    onChange((previous) => recordReading(previous, passage.id, passage.wordIds));
  }, [onChange, passage]);

  const selectPassage = (id) => {
    setSelectedId(id);
    setGloss(null);
    setQuestionIndex(0);
    setChoice(null);
    setScore(0);
    setFinished(false);
  };

  const answer = (value) => {
    if (choice || finished) return;
    setChoice(value);
    if (value === passage.questions[questionIndex].answer) setScore((n) => n + 1);
  };

  const next = () => {
    if (!choice) return;
    if (questionIndex + 1 >= passage.questions.length) {
      const finalScore = score;
      setFinished(true);
      onChange((previous) => recordReading(previous, passage.id, passage.wordIds, finalScore, passage.questions.length));
      return;
    }
    setQuestionIndex((n) => n + 1);
    setChoice(null);
  };

  return <div className="reading-page">
    <div className="top"><button className="back" onClick={onBack} aria-label="Буцах">←</button><div><span className="muted top-kicker">УНШИХ ДАДЛАГА</span><h1>Graded уншлага</h1></div></div>
    <div className="reading-layout">
      <aside className="reading-list card"><div className="section-heading"><b>Текстүүд</b><span>📚</span></div><p className="muted">Танилцсан үгсийг шууд “мэддэг” гэж тооцохгүй.</p>{READINGS.map((item) => { const locked = item.status !== "reviewed"; const itemProgress = state?.readingProgress?.[item.id]; return <button key={item.id} disabled={locked} className={"reading-option" + (item.id === passage.id ? " selected" : "") + (locked ? " locked" : "")} onClick={() => selectPassage(item.id)}><span className={"level-badge level-" + item.level.toLowerCase()}>{levelMarks[item.level]} {item.level}</span><b>{locked ? "🔒 " : ""}{item.title}</b><small>{item.subtitle}</small>{!locked && <small className="reading-history">{itemProgress ? `${itemProgress.attempts || 0} шалгалт · ${itemProgress.bestScore || 0} / ${itemProgress.total || item.questions.length}` : "Одоогоор эхлээгүй"}</small>}</button>; })}</aside>
      <main className="reading-main">
        <section className="reading-hero card"><span className={"level-badge level-" + passage.level.toLowerCase()}>{levelMarks[passage.level]} {passage.level}</span><h2>{passage.title}</h2><p className="muted">{passage.subtitle}</p><p className="reading-progress-summary">{progress.attempts ? `${progress.attempts} удаа шалгасан · хамгийн сайн ${progress.bestScore} / ${progress.total}` : "Энэ уншлагыг хараахан шалгаагүй байна."}</p></section>
        <section className="reading-text card"><div className="section-heading"><b>Уншаад, танихгүй үг дээр дарна уу</b><span>🔎</span></div><p className="reading-copy">{passage.text.split(/(\s+)/).map((part, index) => { const clean = part.toLowerCase().replace(/[^a-z]/g, ""); const translation = passage.glossary[clean]; return translation ? <span key={index}><button className={"gloss-word" + (gloss === clean ? " on" : "")} onClick={() => setGloss(gloss === clean ? null : clean)}>{part}</button>{gloss === clean && <small className="inline-gloss">{translation}</small>}</span> : part; })}</p>{gloss && <div className="gloss-box">{gloss} — {passage.glossary[gloss]}</div>}</section>
        <section className="reading-quiz card"><div className="section-heading"><b>{finished ? "Дүн" : `Ойлгосноо шалга · ${questionIndex + 1} / ${passage.questions.length}`}</b><span>✅</span></div>{finished ? <><h2>{score} / {passage.questions.length}</h2><p className="muted">Энэ уншлага дахь үгс танилцсан гэж бүртгэгдлээ. Дахин уншиж, дараа нь flashcard-аар эргэн санаарай.</p><button className="btn" onClick={() => { setQuestionIndex(0); setChoice(null); setScore(0); setFinished(false); }}>Дахин шалгах</button></> : <><h3>{passage.questions[questionIndex].q}</h3><div className="reading-options">{passage.questions[questionIndex].options.map((option) => <button key={option} className={"reading-answer" + (choice === option ? (option === passage.questions[questionIndex].answer ? " correct" : " wrong") : "")} onClick={() => answer(option)}>{option}</button>)}</div><button className="btn" disabled={!choice} onClick={next}>{questionIndex + 1 === passage.questions.length ? "Дуусгах" : "Дараагийн асуулт"}</button></>}</section>
      </main>
    </div>
  </div>;
}
