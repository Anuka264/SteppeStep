import { useState } from "react";
import { UNITS } from "../lib/concepts";
import { SKILL_MN } from "../lib/questions";
import { dstr } from "../lib/store";
import * as cloud from "../lib/cloud";
import { ProfileDetails } from "./Account";

const DOW = ["Ня", "Да", "Мя", "Лх", "Пү", "Ба", "Бя"];
const fmt = (iso) => new Date(iso).toLocaleString("mn-MN", { dateStyle: "medium", timeStyle: "short" });
const NOT_SHARED = <p className="muted">Сурагч энэ мэдээллийг хуваалцаагүй байна.</p>;

function Student({ l, onRemove }) {
  const sm = l.summary;
  const a = sm?.activity;
  const sc = sm?.scores;
  const days = [...Array(7)].map((_, i) => dstr(i - 6));
  const max = Math.max(1, ...days.map((d) => a?.days?.[d] || 0));
  return (
    <div className="card">
      <b className="big2">{l.student?.name || "Сурагч"}</b>
      {sm && <p className="muted">Шинэчлэгдсэн: {fmt(sm.updated)}</p>}
      {!sm && <p className="muted">Мэдээлэл хараахан ирээгүй байна. Сурагч апп-аа нэг удаа нээх хэрэгтэй.</p>}

      {sm && (
        <>
          <h3>Идэвх</h3>
          {a ? (
            <>
              <div className="stats">
                <span className="pill">🔥 {a.streak}</span>
                <span className="pill">⭐ {a.xp}</span>
                <span className="pill">Өнөөдөр {a.day === dstr() ? a.today : 0} / {a.goal}</span>
              </div>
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

          <h3>Явц</h3>
          {sc ? (
            <>
              <p className="muted">{sc.passed.length} / {UNITS.length} хичээл давсан</p>
              {sc.exams?.length > 0 && <>
                <h3>7 хоногийн шалгалтууд</h3>
                {sc.exams.slice(0, 4).map((exam) => <p className="ul" key={exam.date + exam.total}>📝 {exam.date}: {exam.score} / {exam.total}</p>)}
              </>}
              {UNITS.map((u) => (
                <p key={u.id} className="ul">{sc.passed.includes(u.id) ? "✅" : sc.rounds?.[u.id] ? "🔄 " + Object.keys(sc.rounds[u.id]).length + "/4" : sc.learned.includes(u.id) ? "📖" : "▫️"} {u.title}</p>
              ))}
              {Object.keys(SKILL_MN).filter((k) => sc.skills[k]).map((k) => (
                <p key={k} className="muted">{SKILL_MN[k]}: {"★".repeat(sc.skills[k])}{"☆".repeat(3 - sc.skills[k])}</p>
              ))}
            </>
          ) : NOT_SHARED}

          <h3>Алдаатай хэсгүүд</h3>
          {sm.weak ? (
            sm.weak.length ? sm.weak.map((w, i) => <p key={i} className="ul">• {w}</p>) : <p className="muted">Одоогоор алдаа алга 🎉</p>
          ) : NOT_SHARED}
        </>
      )}
      <button className="btn alt" onClick={onRemove}>Жагсаалтаас хасах</button>
    </div>
  );
}

export default function Teacher({ auth, links, onRefresh, onSignOut }) {
  const uid = auth.session.user.id;
  const mine = links.filter((l) => l.teacher_id === uid);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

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

  return (
    <>
      <div className="top">
        <h1>Багшийн самбар</h1>
      </div>
      <ProfileDetails profile={auth.profile} session={auth.session} onRefresh={onRefresh} onSignOut={onSignOut} />

      <form className="card" onSubmit={add}>
        <b>Сурагч нэмэх</b>
        <p className="muted">Сурагчийн өгсөн 6 тэмдэгтэй кодыг оруулна уу.</p>
        <input className="input gap code-in" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={6} placeholder="КОД" autoCapitalize="characters" autoComplete="off" />
        <button className="btn" disabled={busy || code.trim().length < 6}>Нэмэх</button>
        {msg && <p className={msg.ok ? "okmsg" : "err"}>{msg.t}</p>}
      </form>

      <h2 className="sec">Миний сурагчид</h2>
      {!mine.length && <div className="card muted">Одоогоор сурагч алга.</div>}
      {mine.map((l) => <Student key={l.id} l={l} onRemove={() => remove(l)} />)}
      <button className="btn alt" onClick={onRefresh}>↻ Шинэчлэх</button>
    </>
  );
}
