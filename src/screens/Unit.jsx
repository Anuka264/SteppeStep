export default function Unit({ unit, index, s, onBack, onLearn, onPractice }) {
  return (
    <>
      <div className="top">
        <button className="back" onClick={onBack} aria-label="Буцах">←</button>
        <h1>{index + 1}. {unit.title}</h1>
      </div>
      <div className="card">
        <b>1. Сурах</b>
        <p className="muted">Эхлээд шинэ зүйлсийг үзэж, дуудлагыг нь сонсоно. Асуулт зөвхөн үзсэн зүйлээс гарна.</p>
        <button className="btn" onClick={onLearn}>{s.learned[unit.id] ? "Дахин үзэх" : "Хичээл эхлэх"}</button>
      </div>
      <div className="card">
        <b>2. Дасгал</b>
        <p className="muted">8 асуултын 70%-д зөв хариулбал дараагийн хичээл нээгдэнэ.</p>
        <button className="btn alt" disabled={!s.learned[unit.id]} onClick={onPractice}>Дасгал хийх</button>
      </div>
    </>
  );
}
