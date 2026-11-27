import { useEffect, useMemo, useRef, useState } from "react";
import { taughtWords } from "../lib/flashcards";
import { shuffle } from "../lib/util";

function MatchGame({ words, onScore, onDone }) {
  const cards = useMemo(() => shuffle(words.slice(0, 6).flatMap((word) => [
    { id: word.id + "-en", wordId: word.id, text: word.en, side: "en" },
    { id: word.id + "-mn", wordId: word.id, text: word.mn, side: "mn" },
  ])), [words]);
  const [selected, setSelected] = useState([]);
  const [matched, setMatched] = useState([]);

  function pick(card) {
    if (matched.includes(card.wordId) || selected.some((x) => x.id === card.id)) return;
    const next = [...selected, card];
    if (next.length < 2) return setSelected(next);
    const ok = next[0].wordId === next[1].wordId && next[0].side !== next[1].side;
    onScore(ok);
    if (ok) {
      const done = [...matched, card.wordId];
      setMatched(done);
      setSelected([]);
      if (done.length === Math.min(6, words.length)) setTimeout(onDone, 350);
    } else {
      setTimeout(() => setSelected([]), 350);
    }
  }

  return (
    <>
      <p className="muted">Англи үг ба монгол утгыг хослуул.</p>
      <div className="game-grid">
        {cards.map((card) => <button key={card.id} className={"game-card" + (matched.includes(card.wordId) ? " matched" : "") + (selected.some((x) => x.id === card.id) ? " selected" : "")} onClick={() => pick(card)}>{card.text}</button>)}
      </div>
    </>
  );
}

function SpeedGame({ words, onScore, onDone }) {
  const [time, setTime] = useState(60);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [index, setIndex] = useState(0);
  const current = words[index % words.length];
  const options = useMemo(() => {
    if (!current) return [];
    return shuffle([current, ...shuffle(words.filter((word) => word.id !== current.id)).slice(0, 3)]);
  }, [current, words]);

  useEffect(() => {
    const timer = setInterval(() => setTime((left) => Math.max(0, left - 1)), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (time === 0) onDone(score);
  }, [time, onDone, score]);

  function answer(word) {
    const ok = word.id === current.id;
    const nextCombo = ok ? combo + 1 : 0;
    onScore(ok, nextCombo);
    setScore((value) => value + (ok ? 1 : 0));
    setCombo((value) => ok ? value + 1 : 0);
    setIndex((value) => value + 1);
  }

  return (
    <>
      <div className="game-stats"><span>⏱️ {time}s</span><span>🔥 {combo} combo</span><span>⭐ {score}</span></div>
      <div className="card q"><div className="flash-emoji">{current.emoji}</div><h2>{current.mn}</h2><p className="muted">Англи үгийг хурдан сонго!</p></div>
      <div className="opts">{options.map((word) => <button key={word.id} className="opt" onClick={() => answer(word)}>{word.en}</button>)}</div>
    </>
  );
}

function SpellingGame({ words, onScore, onDone }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState([]);
  const [typed, setTyped] = useState("");
  const [feedback, setFeedback] = useState(null);
  const inputRef = useRef(null);
  const word = words[index % words.length];
  const letters = useMemo(() => shuffle(word.en.toLowerCase().split("")), [word]);
  const answer = typed;

  function indicesFor(value) {
    const remaining = [...letters];
    return [...value].map((letter) => {
      const found = remaining.indexOf(letter);
      if (found < 0) return null;
      remaining[found] = null;
      return found;
    }).filter((value) => value !== null);
  }

  function sanitize(value) {
    const raw = String(value).toLowerCase();
    if (/[^a-z]/.test(raw)) return typed;
    const remaining = [...letters];
    for (const letter of raw) {
      const found = remaining.indexOf(letter);
      if (found < 0) return typed;
      remaining[found] = null;
    }
    return raw;
  }

  function updateTyped(value) {
    const clean = sanitize(value);
    setTyped(clean);
    setPicked(indicesFor(clean));
  }

  function chooseLetter(letterIndex) {
    if (picked.includes(letterIndex)) return;
    updateTyped(typed + letters[letterIndex]);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function removeLast() {
    if (!typed) return;
    updateTyped(typed.slice(0, -1));
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function submit() {
    const ok = answer === word.en.toLowerCase();
    const stats = onScore(ok);
    setFeedback({ ok, stats });
  }

  function continueAfterFeedback() {
    if (index + 1 >= Math.min(words.length, 8)) return onDone(feedback.stats);
    setIndex((value) => value + 1);
    setTyped("");
    setPicked([]);
    setFeedback(null);
  }

  if (feedback) return (
    <div className="spelling-game">
      <div className={"fb " + (feedback.ok ? "good" : "bad")}>
        <h2>{feedback.ok ? "Зөв үг! 🎉" : "Энэ удаа буруу байна"}</h2>
        {!feedback.ok && <p>Чиний бүтээсэн үг: <b>{answer}</b></p>}
        <p>Зөв хариулт: <b>{word.en}</b></p>
        <p className="muted">{word.mn}</p>
        <button className="btn" autoFocus onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); continueAfterFeedback(); } }} onClick={continueAfterFeedback}>{index + 1 >= Math.min(words.length, 8) ? "Үр дүн харах" : "Дараагийн үг"}</button>
      </div>
    </div>
  );

  return (
    <div className="spelling-game">
      <p className="muted">Зургийг хараад үсгүүдийг зөв дарааллаар дар эсвэл бич.</p>
      <div className="card q"><div className="flash-emoji">{word.emoji}</div><h2>{word.mn}</h2></div>
      <div className="slot">{answer || "\u00a0"}</div>
      <input
        ref={inputRef}
        className="input"
        value={typed}
        autoFocus
        autoCapitalize="none"
        autoComplete="off"
        placeholder="Үгийг энд бичээрэй…"
        onChange={(event) => updateTyped(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Backspace") {
            event.preventDefault();
            removeLast();
          } else if (event.key === "Enter" && picked.length === letters.length) {
            event.preventDefault();
            submit();
          }
        }}
      />
      <div className="tiles">{letters.map((letter, i) => <button key={i} className="tile" disabled={picked.includes(i)} onClick={() => chooseLetter(i)}>{letter}</button>)}</div>
      <div className="row"><button className="btn alt" onClick={removeLast}>⌫</button><button className="btn" disabled={picked.length !== letters.length} onClick={submit}>Шалгах</button></div>
    </div>
  );
}

export default function Games({ s, onScore, onComplete, onBack }) {
  const [words] = useState(() => taughtWords(s).filter((word) => !word.en.includes(" ")));
  const [mode, setMode] = useState(null);
  const [finished, setFinished] = useState(false);
  const [gameStats, setGameStats] = useState({ correct: 0, attempts: 0, maxCombo: 0 });
  const [gameResult, setGameResult] = useState(null);
  const completedRef = useRef(false);

  const score = (ok, combo = 0) => {
    const next = {
      correct: gameStats.correct + (ok ? 1 : 0),
      attempts: gameStats.attempts + 1,
      maxCombo: Math.max(gameStats.maxCombo, combo),
    };
    setGameStats(next);
    onScore(ok);
    return next;
  };

  const start = (nextMode) => {
    setMode(nextMode);
    setFinished(false);
    setGameResult(null);
    setGameStats({ correct: 0, attempts: 0, maxCombo: 0 });
    completedRef.current = false;
  };
  const backToGames = () => {
    setMode(null);
    setFinished(false);
    setGameResult(null);
    setGameStats({ correct: 0, attempts: 0, maxCombo: 0 });
    completedRef.current = false;
  };
  const finish = (result = gameStats) => {
    if (!completedRef.current) {
      completedRef.current = true;
      onComplete?.();
    }
    setGameResult(result);
    setFinished(true);
  };

  if (words.length < 4) {
    return <><div className="top"><button className="back" onClick={onBack}>←</button><h1>🎮 Тоглоомууд</h1></div><div className="card"><p>Тоглоом нээхийн тулд дор хаяж 4 үг сурна уу.</p></div></>;
  }
  if (finished) {
    const accuracy = gameResult?.attempts ? Math.round((gameResult.correct / gameResult.attempts) * 100) : 0;
    const title = accuracy >= 90 ? "Гайхалтай тоглолоо! 🏆" : accuracy >= 70 ? "Сайн байна! ⭐" : "Дахиад нэг оролдоод үзье! 💪";
    return <div className="card res"><div className="big">{accuracy >= 70 ? "🏆" : "💪"}</div><h2>{title}</h2><div className="result-grid"><b>✅ {gameResult?.correct || 0}</b><b>🎯 {gameResult?.attempts || 0}</b><b>📊 {accuracy}%</b></div><p className="muted">Зөв хариулт · Нийт оролдлого · Нарийвчлал</p>{gameResult?.maxCombo > 0 && <p>🔥 Хамгийн урт combo: <b>{gameResult.maxCombo}</b></p>}<button className="btn" onClick={() => { setFinished(false); setGameResult(null); setGameStats({ correct: 0, attempts: 0, maxCombo: 0 }); }}>Дахин тоглох</button><button className="btn alt" onClick={backToGames}>Буцах</button></div>;
  }
  if (mode) {
    return <><div className="top"><button className="back" onClick={backToGames}>←</button><h1>🎮 {mode === "match" ? "Хос олох" : mode === "speed" ? "60 секунд" : "Үсэг бүтээгч"}</h1></div>{mode === "match" && <MatchGame words={words} onScore={score} onDone={() => finish()} />}{mode === "speed" && <SpeedGame words={words} onScore={score} onDone={() => finish()} />}{mode === "spell" && <SpellingGame words={words} onScore={score} onDone={finish} />}</>;
  }
  return (
    <>
      <div className="top"><button className="back" onClick={onBack}>←</button><h1>🎮 Тоглоомын талбай</h1></div>
      <p className="muted">Сурсан үгсээрээ тоглож, өдөр тутмын зорилгодоо ахиц нэмээрэй.</p>
      <button className="card game-choice" onClick={() => start("match")}><span>🧩</span><span><b>Хос олох</b><small>Англи үг ба монгол утгыг тааруул</small></span></button>
      <button className="card game-choice" onClick={() => start("speed")}><span>⚡</span><span><b>60 секундын хурд</b><small>Хугацаатай, combo-той үгийн тоглоом</small></span></button>
      <button className="card game-choice" onClick={() => start("spell")}><span>🔤</span><span><b>Үсэг бүтээгч</b><small>Үсгүүдийг зөв дарааллаар өр</small></span></button>
    </>
  );
}
