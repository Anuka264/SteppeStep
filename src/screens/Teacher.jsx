import { useState } from "react";
import { AVAILABLE_UNITS, UNIT_STATUS, UNITS } from "../lib/concepts";
import { SKILL_MN } from "../lib/questions";
import { skillDisplay } from "../lib/mastery";
import { dstr } from "../lib/store";
import * as cloud from "../lib/cloud";
import { ProfileDetails } from "./Account";
import { READINGS } from "../data/readings";

const DOW = ["Ня", "Да", "Мя", "Лх", "Пү", "Ба", "Бя"];
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const LEVEL_LABELS = { A1: "Эхлэгч", A2: "Анхан дунд", B1: "Дунд", B2: "Дундаас дээш", C1: "Ахисан", C2: "Мэргэжлийн" };
const LEVEL_MARKS = { A1: "🌱", A2: "🌸", B1: "⚔️", B2: "🔥", C1: "⚡", C2: "👑" };
const fmt = (iso) => new Date(iso).toLocaleString("mn-MN", { dateStyle: "medium", timeStyle: "short" });
const NOT_SHARED = <p className="muted">Сурагч энэ мэдээллийг хуваалцаагүй байна.</p>;

function Student({ l, onRemove }) {
  const sm = l.summary;
  const a = sm?.activity;
  const sc = sm?.scores;
  const passed = sc?.passed || [];
  const learned = sc?.learned || [];
  const days = [...Array(7)].map((_, i) => dstr(i - 6));
  const max = Math.max(1, ...days.map((d) => a?.days?.[d] || 0));
  const groups = LEVELS.map((level) => ({ level, units: UNITS.map((u, index) => ({ ...u, index })).filter((u) => u.level === level) })).filter((group) => group.units.length);
  return (
    <article className="card teacher-student-card">
      <header className="teacher-student-head"><div><b className="big2">{l.student?.name || "Сурагч"}</b>{sm ? <p className="muted">Шинэчлэгдсэн: {fmt(sm.updated)}</p> : <p className="muted">Мэдээлэл хараахан ирээгүй байна. Сурагч апп-аа нэг удаа нээх хэрэгтэй.</p>}</div><span className="teacher-sync-mark">{sm ? "☁️ Синк" : "⏳ Хүлээгдэж байна"}</span></header>

      {sm && (
        <div className="teacher-student-grid">
          <section className="teacher-panel">
          <div className="teacher-panel-title"><h3>Идэвх</h3><span>📈</span></div>
          {a ? (
            <>
              <div className="stats">
                <span className="pill">🔥 {a.streak}</span>
                <span className="pill">⭐ {a.xp}</span>
                <span className="pill">Өнөөдөр {a.day === dstr() ? a.today : 0} / {a.goal}</span>
              </div>
              <div className="teacher-task-row"><span>⚡ {a.todayXp || 0} / 10 XP</span><span>{a.dailyTasks?.flashcards ? "🧠 ✅" : "🧠 ⏳"}</span><span>{a.dailyTasks?.game ? "🎮 ✅" : "🎮 ⏳"}</span><span>📅 {a.activeDays || 0} өдөр</span><span>📚 {sc?.vocabulary?.recalled || 0} үг санасан</span><span>📖 {Object.keys(a.readingProgress || {}).length} уншлага</span></div>
              <div className="week">
                {days.map((d) => {
                  const n = a.days?.[d] || 0;
                  return (
                    <div key={d} className="col">
                      <small>{n}</small>
                      <div className="mb"><i style={{ height: (n / max) * 100 + "%" }} /></div>
                      <small>{DOW[new Date(d + "T12:00:00").getDay()]}</small>
                    </div>
                  );
                })}
              </div>
            </>
          ) : NOT_SHARED}
          </section>

          <section className="teacher-panel teacher-progress-panel">
          <div className="teacher-panel-title"><h3>Явц</h3><span>🗺️</span></div>
          {sc ? (
            <>
              <p className="muted progress-total">{passed.filter((id) => AVAILABLE_UNITS.some((u) => u.id === id)).length} / {AVAILABLE_UNITS.length} шалгасан хичээл давсан · {UNITS.length - AVAILABLE_UNITS.length} хичээл удахгүй</p>
              <div className="teacher-level-grid">{groups.map((group) => { const passedInLevel = group.units.filter((u) => passed.includes(u.id)).length; const availableInLevel = group.units.filter((u) => u.status === "reviewed").length; return <details className="teacher-level" key={group.level} open={group.level === "A1"}><summary><span className={"level-badge level-" + group.level.toLowerCase()}>{LEVEL_MARKS[group.level]} {group.level}</span><b>{LEVEL_LABELS[group.level]}</b><small>{availableInLevel ? `${passedInLevel} / ${availableInLevel}` : UNIT_STATUS.coming_soon}</small></summary><div className="teacher-unit-list">{group.units.map((u) => <span key={u.id}>{u.status !== "reviewed" ? "🔒" : passed.includes(u.id) ? "✅" : sc.rounds?.[u.id] ? "🔄" : learned.includes(u.id) ? "📖" : "▫️"} {u.title}{u.status !== "reviewed" ? " · Удахгүй" : ""}</span>)}</div></details>; })}</div>
              <div className="teacher-skills">{Object.keys(SKILL_MN).filter((k) => sc.skills?.[k]).map((k) => <span key={k}>{SKILL_MN[k]}: <b>{skillDisplay(sc.skills[k])}</b></span>)}</div>
            </>
          ) : NOT_SHARED}
          </section>

          <section className="teacher-panel">
          <div className="teacher-panel-title"><h3>Унших дадлага</h3><span>📖</span></div>
          {a?.readingProgress && Object.keys(a.readingProgress).length ? <div className="teacher-reading-list">{Object.entries(a.readingProgress).map(([id, progress]) => { const reading = READINGS.find((item) => item.id === id); return <div className="teacher-reading-row" key={id}><span className={"level-badge level-" + (reading?.level || "A1").toLowerCase()}>{reading?.level || "?"}</span><b>{reading?.title || id}</b><small>{progress.attempts || 0} шалгалт · {progress.bestScore || 0} / {progress.total || "–"}</small></div>; })}</div> : <p className="muted">Одоогоор уншлагын бүртгэл алга.</p>}
          </section>

          <section className="teacher-panel">
          <div className="teacher-panel-title"><h3>7 хоногийн шалгалт</h3><span>📝</span></div>
          {sc?.exams?.length ? <div className="teacher-exam-list">{sc.exams.slice(0, 8).map((exam) => <div className="teacher-exam-row" key={exam.id || exam.date + exam.total}><b>{exam.score} / {exam.total}</b><span>{exam.date}</span><small>{exam.milestone ? `${exam.milestone}-р өдөр` : "Шалгалт"}</small></div>)}</div> : <p className="muted">Одоогоор шалгалтын дүн алга.</p>}
          </section>

          <section className="teacher-panel">
          <div className="teacher-panel-title"><h3>Алдаатай хэсгүүд</h3><span>💡</span></div>
          {sm.weak ? (
            sm.weak.length ? sm.weak.map((w, i) => <p key={i} className="ul">• {w}</p>) : <p className="muted">Одоогоор алдаа алга 🎉</p>
          ) : NOT_SHARED}
          </section>
        </div>
      )}
      <button className="btn alt teacher-remove" onClick={onRemove}>Жагсаалтаас хасах</button>
    </article>
  );
}

export default function Teacher({ auth, links, onRefresh, onSignOut }) {
  const uid = auth.session.user.id;
  const mine = links.filter((l) => l.teacher_id === uid);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [selectedId, setSelectedId] = useState(mine[0]?.id || null);
  const activeStudentId = mine.some((link) => link.id === selectedId) ? selectedId : mine[0]?.id || null;

  async function add(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const r = await cloud.redeemInvite(code);
      setMsg({ ok: true, t: r.student_name + " нэмэгдлээ ✅" });
      setCode("");
      await onRefresh();
    } catch (x) {
      setMsg({ ok: false, t: x.message });
    } finally {
      setBusy(false);
    }
  }
  async function remove(l) {
    if (!window.confirm((l.student?.name || "Сурагч") + "-ийг жагсаалтаас хасах уу?")) return;
    try {
      await cloud.removeLink(l.id);
      await onRefresh();
    } catch (x) {
      setMsg({ ok: false, t: x.message });
    }
  }

  return <div className="teacher-dashboard">
    <header className="teacher-header"><div><span className="eyebrow">🧑‍🏫 СУРГАЛТЫН ХЯНАЛТ</span><h1>Багшийн самбар</h1><p className="muted">Сурагчдын ахиц, дадлага, шалгалтын дүнг нэг дороос хянаарай.</p></div><button className="btn alt" onClick={onRefresh}>↻ Шинэчлэх</button></header>
    <div className="teacher-layout">
      <aside className="teacher-controls"><ProfileDetails profile={auth.profile} session={auth.session} onRefresh={onRefresh} onSignOut={onSignOut} /><form className="card" onSubmit={add}><b>Сурагч нэмэх</b><p className="muted">Сурагчийн өгсөн 6 тэмдэгтэй кодыг оруулна уу.</p><input className="input gap code-in" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={6} placeholder="КОД" autoCapitalize="characters" autoComplete="off" /><button className="btn" disabled={busy || code.trim().length < 6}>Нэмэх</button>{msg && <p className={msg.ok ? "okmsg" : "err"}>{msg.t}</p>}</form><div className="card teacher-guide"><b>📬 Мэдээлэл хүлээн авах</b><p className="muted">Сурагчийн зөвшөөрсөн идэвх, явц, алдаа болон 7 хоногийн шалгалтын дүн энд шинэчлэгдэнэ.</p></div></aside>
      <section className="teacher-students"><div className="teacher-section-heading"><div><h2 className="sec">Миний сурагчид</h2><p className="muted">{mine.length ? `${mine.length} сурагчийн мэдээлэл` : "Одоогоор сурагч алга."}</p></div><span className="path-count">{mine.length}</span></div>{!mine.length ? <div className="card muted">Урилгын кодоор сурагч нэмнэ үү.</div> : <div className="teacher-master-detail"><nav className="teacher-student-picker card" aria-label="Сурагч сонгох"><b>Сурагчдын жагсаалт</b><p className="muted">Мэдээллийг харахын тулд нэгийг сонгоно уу.</p><div className="teacher-student-options">{mine.map((l) => <button type="button" key={l.id} className={"teacher-student-option" + (activeStudentId === l.id ? " selected" : "")} onClick={() => setSelectedId(l.id)}><span className="teacher-student-avatar">{(l.student?.name || "С").slice(0, 1).toUpperCase()}</span><span><b>{l.student?.name || "Сурагч"}</b><small>{l.summary ? "☁️ Синк хийгдсэн" : "⏳ Мэдээлэл хүлээгдэж байна"}</small></span><span className="teacher-student-chevron">›</span></button>)}</div></nav><div className="teacher-selected-student">{mine.filter((l) => l.id === activeStudentId).map((l) => <Student key={l.id} l={l} onRemove={() => remove(l)} />)}</div></div>}</section>
    </div>
  </div>;
}
