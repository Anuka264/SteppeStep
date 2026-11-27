import { useState } from "react";
import * as cloud from "../lib/cloud";

const SCOPES = [
  ["activity", "Идэвх", "Streak, XP, өдөр бүрийн дасгалын тоо"],
  ["scores", "Явц ба шалгалт", "Давсан хичээлүүд, чадварын түвшин, 7 хоногийн шалгалтын дүн"],
  ["weak", "Алдаатай хэсгүүд", "Алдсан үг, дүрмийн жагсаалт"],
];

function RoleChips({ role, setRole }) {
  return (
    <div className="row">
      <button type="button" className={"chip" + (role === "student" ? " on" : "")} onClick={() => setRole("student")}>🎒 Сурагч</button>
      <button type="button" className={"chip" + (role === "teacher" ? " on" : "")} onClick={() => setRole("teacher")}>🧑‍🏫 Багш</button>
    </div>
  );
}

function AuthForm({ onChanged }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [role, setRole] = useState("student");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      if (mode === "login") await cloud.signIn(email.trim(), pw);
      else await cloud.signUp(email.trim(), pw, name.trim(), role);
      await onChanged();
    } catch (x) {
      setErr(x.message === "CONFIRM" ? "Имэйлээ шалгаад холбоос дээр дарж баталгаажуулаад, дараа нь нэвтэрнэ үү." : x.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <div className="row">
        <button type="button" className={"chip" + (mode === "login" ? " on" : "")} onClick={() => setMode("login")}>Нэвтрэх</button>
        <button type="button" className={"chip" + (mode === "signup" ? " on" : "")} onClick={() => setMode("signup")}>Бүртгүүлэх</button>
      </div>
      {mode === "signup" && (
        <>
          <input className="input gap" placeholder="Нэр" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} />
          <RoleChips role={role} setRole={setRole} />
        </>
      )}
      <input className="input gap" type="email" placeholder="Имэйл" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
      <input className="input gap" type="password" placeholder="Нууц үг (6+ тэмдэгт)" value={pw} onChange={(e) => setPw(e.target.value)} required minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"} />
      {err && <p className="err">{err}</p>}
      <button className="btn" disabled={busy}>{busy ? "…" : mode === "login" ? "Нэвтрэх" : "Бүртгүүлэх"}</button>
    </form>
  );
}

function ProfileForm({ uid, onChanged }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("student");
  const [err, setErr] = useState("");
  async function go(e) {
    e.preventDefault();
    try {
      await cloud.createProfile(uid, name.trim(), role);
      await onChanged();
    } catch (x) {
      setErr(x.message);
    }
  }
  return (
    <form className="card" onSubmit={go}>
      <b>Бүртгэлээ дуусгана уу</b>
      <input className="input gap" placeholder="Нэр" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} />
      <RoleChips role={role} setRole={setRole} />
      {err && <p className="err">{err}</p>}
      <button className="btn">Үргэлжлүүлэх</button>
    </form>
  );
}

export function ProfileDetails({ profile, session, onRefresh, onSignOut }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [msg, setMsg] = useState("");

  async function saveName(e) {
    e.preventDefault();
    setMsg("");
    try {
      await cloud.updateProfile(session.user.id, { name: name.trim() });
      setEditing(false);
      await onRefresh();
    } catch (x) {
      setMsg(x.message);
    }
  }

  return (
    <div className="card">
      {!editing ? (
        <>
          <b>{profile.name}</b>
          <p className="muted">{profile.role === "student" ? "🎒 Сурагч" : "🧑‍🏫 Багш"}</p>
          <p className="muted">{session.user.email}</p>
          <div className="row gap">
            <button className="btn alt" onClick={() => setEditing(true)}>Нэр өөрчлөх</button>
            <button className="btn alt" onClick={onSignOut}>Гарах</button>
          </div>
        </>
      ) : (
        <form onSubmit={saveName}>
          <b>Нэр шинэчлэх</b>
          <input 
            className="input gap" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            required 
            maxLength={60} 
          />
          {msg && <p className="err">{msg}</p>}
          <div className="row gap">
            <button className="btn" type="submit">Хадгалах</button>
            <button className="btn alt" type="button" onClick={() => setEditing(false)}>Болих</button>
          </div>
        </form>
      )}
    </div>
  );
}

function Share({ uid, links, state, onRefresh }) {
  const [inv, setInv] = useState(null);
  const [msg, setMsg] = useState("");
  const mine = links.filter((l) => l.student_id === uid);

  async function makeCode() {
    setMsg("");
    try {
      setInv(await cloud.createInvite(uid));
    } catch (x) {
      setMsg(x.message);
    }
  }
  async function toggle(l, key) {
    try {
      await cloud.updateScopes(l.id, { ...l.scopes, [key]: !l.scopes[key] }, state);
      await onRefresh();
    } catch (x) {
      setMsg(x.message);
    }
  }
  async function remove(l) {
    if (!window.confirm((l.teacher?.name || "Багш") + "-ийг хасах уу?")) return;
    try {
      await cloud.removeLink(l.id);
      await onRefresh();
    } catch (x) {
      setMsg(x.message);
    }
  }

  return (
    <>
      <div className="card">
        <b>Багшид явцаа харуулах</b>
        <p className="muted">Код үүсгээд багшдаа өг. Багш кодыг оруулмагц чамайг харж эхэлнэ. Хүссэн үедээ хасч болно.</p>
        <button className="btn" onClick={makeCode}>Урилгын код үүсгэх</button>
        {inv && (
          <>
            <div className="code">{inv.code}</div>
            <p className="muted">48 цагийн дотор, нэг удаа ашиглагдана.</p>
          </>
        )}
        {msg && <p className="err">{msg}</p>}
      </div>

      <h2 className="sec">Миний багш нар</h2>
      {!mine.length && <div className="card muted">Одоогоор холбогдсон багш алга.</div>}
      {mine.map((l) => (
        <div className="card" key={l.id}>
          <b>🧑‍🏫 {l.teacher?.name || "Багш"}</b>
          <p className="muted">Энэ багш юуг харах вэ:</p>
          {SCOPES.map(([k, title, sub]) => (
            <label className="tog" key={k}>
              <input type="checkbox" checked={!!l.scopes[k]} onChange={() => toggle(l, k)} />
              <span><b>{title}</b><br /><small>{sub}</small></span>
            </label>
          ))}
          <button className="btn alt" onClick={() => remove(l)}>Багшийг хасах</button>
        </div>
      ))}
      <button className="btn alt" onClick={onRefresh}>↻ Шинэчлэх</button>
    </>
  );
}

export default function Account({ auth, links, state, onBack, onRefresh, onChanged, onSignOut, front = false }) {
  const { session, profile } = auth;
  return (
    <div className={front ? "auth-shell" : ""}>
      <div className="top auth-top">
        {!front && <button className="back" onClick={onBack} aria-label="Буцах">←</button>}
        <div><span className="muted top-kicker">{front ? "ӨӨРИЙН СУРАЛЦАХ АЯЛАЛ" : "STEPPESTEP"}</span><h1>{front ? "Нэвтрэх" : "Миний бүртгэл"}</h1></div>
      </div>
      {front && <div className="auth-welcome"><span>🌸</span><div><h2>SteppeStep</h2><p className="muted">Сурагч эсвэл багшийн бүртгэлээр үргэлжлүүлээрэй.</p></div></div>}
      {!session && <AuthForm onChanged={onChanged} />}
      {session && !profile && <ProfileForm uid={session.user.id} onChanged={onChanged} />}
      {session && profile && (
        <>
          <ProfileDetails profile={profile} session={session} onRefresh={onRefresh} onSignOut={onSignOut} />
          {profile.role === "student" && <Share uid={session.user.id} links={links} state={state} onRefresh={onRefresh} />}
        </>
      )}
    </div>
  );
}
