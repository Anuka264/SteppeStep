import { useState } from "react";
import { buildDeck, exampleFor } from "../lib/flashcards";
import { recordFlashcard } from "../lib/store";
import { say } from "../lib/speech";

export default function Flashcards({ s, onChange, onBack }) {
  const [deck] = useState(() => buildDeck(s, 12));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const word = deck[index];

  if (!deck.length) {
    return (
      <>
        <div className="top"><button className="back" onClick={onBack}>←</button><h1>🗂️ Flashcards</h1></div>
        <div className="card res"><h2>Одоогоор карт алга</h2><p className="muted">Эхлээд нэг хичээлийн үгсийг сурна уу.</p></div>
      </>
    );
  }

  if (!word) {
    return (
      <div className="card res">
        <div className="big">🎉</div>
        <h2>Картын багц дууслаа!</h2>
        <p className="muted">Өнөөдрийн давтлага дууссан. Маргааш дахин ирээрэй.</p>
        <button className="btn" onClick={onBack}>Буцах</button>
      </div>
    );
  }

  const example = exampleFor(word);
  const answer = (known) => {
    onChange(recordFlashcard(s, word.id, known));
    setFlipped(false);
    setIndex((current) => current + 1);
  };

  return (
    <>
      <div className="top">
        <button className="back" onClick={onBack} aria-label="Буцах">←</button>
        <h1>🗂️ Flashcards</h1>
        <span className="pill">{index + 1} / {deck.length}</span>
      </div>
      <div className="bar"><i style={{ width: Math.min(100, (index / deck.length) * 100) + "%" }} /></div>
      <div className={"flashcard" + (flipped ? " flipped" : "")} role="button" tabIndex={0} onClick={() => setFlipped(true)} onKeyDown={(event) => event.key === "Enter" && setFlipped(true)}>
        {!flipped ? (
          <>
            <div className="flash-emoji">{word.emoji}</div>
            <h2>{word.en}</h2>
            <button className="spk sm" onClick={(event) => { event.stopPropagation(); say(word.en); }}>🔊</button>
            <p className="muted">Карт дээр дарж эргүүлээрэй</p>
          </>
        ) : (
          <>
            <div className="flash-emoji">{word.emoji}</div>
            <h2>{word.mn}</h2>
            <p className="exs"><b>{word.en}</b>{example && <small>{example.en}<br />{example.mn}</small>}</p>
          </>
        )}
      </div>
      {flipped ? (
        <div className="row">
          <button className="btn alt" onClick={() => answer(false)}>🔁 Дахин</button>
          <button className="btn" onClick={() => answer(true)}>✅ Мэдэж байна</button>
        </div>
      ) : (
        <button className="btn" onClick={() => setFlipped(true)}>Монгол утгыг харах</button>
      )}
    </>
  );
}
