import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_PROFILE, saveLocalProfile } from "../lib/profile";
import { UNITS } from "../lib/concepts";
import * as cloud from "../lib/cloud";

const progress = (value, target) => Math.min(100, Math.round((value / target) * 100));
const AVATARS = ["🌱", "🦊", "🐼", "🐯", "🐸", "🐰", "🦄", "🐙", "🚀", "🧙"];
const LEVEL_LABELS = { A1: "Эхлэгч", A2: "Анхан дунд", B1: "Дунд", B2: "Дундаас дээш", C1: "Ахисан", C2: "Мэргэжлийн" };
const LEVEL_BADGES = { A1: "🌱", A2: "🌸", B1: "⚔️", B2: "🔥", C1: "⚡", C2: "👑" };

export default function Profile({ state, authProfile, localProfile, cloudOn, onChange, onBack, onAccount }) {
  // Preserve an opt-in made on the older local-only profile while the server
  // preference catches up. Once either copy says opted in, the account should
  // not unexpectedly appear opted out after navigating back here.
  const initialOptIn = !!localProfile?.leaderboardOptIn || !!authProfile?.leaderboard_opt_in;
  const [draft, setDraft] = useState({ ...DEFAULT_PROFILE, ...localProfile, ...(authProfile ? { name: authProfile.name, leaderboardOptIn: initialOptIn, avatar: authProfile.leaderboard_avatar || localProfile.avatar } : {}) });
  const [editing, setEditing] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [leaderboardError, setLeaderboardError] = useState("");
  const photoRef = useRef(null);
  const completed = Object.keys(state.passed || {}).length;
  const learned = Object.keys(state.learned || {}).length;
  const games = state.gamesPlayed || 0;
  const firstIncomplete = UNITS.findIndex((unit) => !state.passed?.[unit.id]);
  const currentIndex = firstIncomplete >= 0 ? firstIncomplete : Math.max(0, UNITS.length - 1);
  const currentLevel = UNITS[currentIndex]?.level || "A1";
  const achievements = [
    { icon: "🌱", title: "Анхны алхам", desc: "Эхний хичээлээ дуусга", value: completed, target: 1, color: "green" },
    { icon: "🔥", title: "Тууштай сурагч", desc: "7 өдрийн streak", value: state.streak, target: 7, color: "orange" },
    { icon: "⭐", title: "XP цуглуулагч", desc: "100 XP цуглуул", value: state.xp, target: 100, color: "purple" },
    { icon: "🎮", title: "Тоглоомын мастер", desc: "5 тоглоом тогло", value: games, target: 5, color: "blue" },
  ];
  const participating = !!draft.leaderboardOptIn;

  const refreshLeaderboard = useCallback(async () => {
    if (!cloudOn) return;
    try {
      setLeaderboardError("");
      setLeaderboard(await cloud.getLeaderboard());
    } catch (error) {
      console.error("Leaderboard load failed", error);
      setLeaderboardError("Leaderboard одоогоор ачаалагдсангүй.");
    }
  }, [cloudOn]);

  useEffect(() => {
    const task = window.setTimeout(() => { refreshLeaderboard(); }, 0);
    return () => window.clearTimeout(task);
  }, [refreshLeaderboard]);

  // Keep an open leaderboard current when another student earns XP. The
  // opt-in itself remains stored server-side even while this student is away.
  useEffect(() => {
    if (!cloudOn) return undefined;
    const timer = window.setInterval(refreshLeaderboard, 3000);
    return () => window.clearInterval(timer);
  }, [cloudOn, refreshLeaderboard]);

  // Migrate a preference that was previously stored only in this browser.
  // This is especially important for students who opted in before the shared
  // Supabase leaderboard was introduced.
  useEffect(() => {
    const serverOptIn = !!authProfile?.leaderboard_opt_in;
    if (!cloudOn || !authProfile?.id || !initialOptIn || serverOptIn) return undefined;
    const task = window.setTimeout(() => {
      cloud.syncLeaderboardPreference(true, draft.avatar).catch((error) => {
        console.error("Leaderboard preference migration failed", error);
        setLeaderboardError("Leaderboard тохиргоог хадгалж чадсангүй.");
      });
    }, 0);
    return () => window.clearTimeout(task);
  }, [authProfile?.id, authProfile?.leaderboard_opt_in, cloudOn, draft.avatar, initialOptIn]);

  function update(next) {
    const value = { ...draft, ...next };
    setDraft(value);
    saveLocalProfile(value);
    onChange?.(value);
    if (cloudOn && (Object.prototype.hasOwnProperty.call(next, "leaderboardOptIn") || Object.prototype.hasOwnProperty.call(next, "avatar"))) {
      cloud.syncLeaderboardPreference(value.leaderboardOptIn, value.avatar).then(refreshLeaderboard).catch((error) => {
        console.error("Leaderboard preference update failed", error);
        setLeaderboardError("Leaderboard тохиргоог хадгалж чадсангүй.");
      });
    }
  }

  function choosePhoto(event) {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const size = 320;
        const canvas = document.createElement("canvas");
        canvas.width = size; canvas.height = size;
        const ctx = canvas.getContext("2d");
        const scale = Math.max(size / image.width, size / image.height);
        const width = image.width * scale; const height = image.height * scale;
        ctx.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
        update({ photo: canvas.toDataURL("image/jpeg", .82) });
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  return <div className="profile-page">
    <div className="top"><button className="back" onClick={onBack} aria-label="Буцах">←</button><div><span className="muted top-kicker">ТАНЫН СУРАЛЦАХ ЗАМ</span><h1>Профайл</h1></div></div>
    <div className="profile-layout">
      <main>
        <section className="profile-hero">
          <div className="profile-cover"><div className="manga-cover-art" aria-hidden="true"><span>🌸</span><b>GO!</b><span>⚡</span></div></div>
          <div className="profile-identity"><button className={"avatar-large" + (draft.photo ? " has-photo" : "")} onClick={() => photoRef.current?.click()} aria-label="Зураг солих">{draft.photo ? <img src={draft.photo} alt="" /> : draft.avatar || "🌱"}</button><div className="identity-copy"><h2>{draft.name}</h2><p>{draft.bio}</p><span className={"profile-level level-badge level-" + currentLevel.toLowerCase()}>{LEVEL_BADGES[currentLevel]} {currentLevel} · {LEVEL_LABELS[currentLevel]}</span></div><button className="btn alt profile-edit-btn" onClick={() => setEditing((value) => !value)}>{editing ? "Болих" : "Засах"}</button></div>
          <input ref={photoRef} hidden type="file" accept="image/*" onChange={choosePhoto} />
          {editing && <div className="profile-edit-form"><label>Нэр<input className="input" value={draft.name} maxLength={40} onChange={(e) => update({ name: e.target.value })} /></label><label>Танилцуулга<input className="input" value={draft.bio} maxLength={80} onChange={(e) => update({ bio: e.target.value })} /></label><div className="avatar-picker"><b>Avatar style</b><small className="muted">Өөрийн дүрээ сонгоно уу.</small><div className="avatar-options">{AVATARS.map((avatar) => <button type="button" className={"avatar-option" + (!draft.photo && draft.avatar === avatar ? " selected" : "")} key={avatar} onClick={() => update({ avatar, photo: "" })}>{avatar}</button>)}</div></div><button type="button" className="btn" onClick={() => photoRef.current?.click()}>📷 Өөрийн зураг сонгох</button><small className="muted">Зураг энэ төхөөрөмж дээр хадгалагдана.</small></div>}
        </section>

        <section className="profile-stats"><div><strong>{state.streak}</strong><span>🔥 Өдрийн streak</span></div><div><strong>{state.xp}</strong><span>⭐ Нийт XP</span></div><div><strong>{learned}</strong><span>📚 Үзсэн хичээл</span></div><div><strong>{state.todayCount}</strong><span>✅ Өнөөдрийн асуулт</span></div></section>

        <div className="profile-section-title"><h2>Амжилтууд</h2><span>{achievements.filter((a) => a.value >= a.target).length} / {achievements.length} нээгдсэн</span></div>
        <section className="achievement-list">{achievements.map((item) => <article className={"achievement " + item.color} key={item.title}><div className="achievement-icon">{item.icon}</div><div className="achievement-copy"><div className="achievement-heading"><b>{item.title}</b><span>{Math.min(item.value, item.target)} / {item.target}</span></div><p>{item.desc}</p><div className="mini-bar"><i style={{ width: progress(item.value, item.target) + "%" }} /></div></div></article>)}</section>
        {cloudOn && <button className="btn alt account-button" onClick={onAccount}>⚙️ Бүртгэл, багшийн холбоос</button>}
      </main>

      <aside className="profile-rail"><section className="leaderboard-panel"><div className="profile-section-title"><h2>Leaderboard</h2><span>{participating ? "Оролцож байна" : "Нээлттэй сонголт"}</span></div><p className="muted">Оролцогчдын XP-г эрэмбэлж харуулна.</p><label className="leaderboard-toggle"><input type="checkbox" checked={participating} onChange={(e) => update({ leaderboardOptIn: e.target.checked })} /><span><b>Leaderboard-д оролцох</b><small>{participating ? "Таны нэр, avatar, XP бусад оролцогчдод харагдана." : "Та одоогоор бусдад харагдахгүй."}</small></span></label>{leaderboardError && <div className="leaderboard-empty">{leaderboardError}</div>}{participating ? <><div className="leaderboard-list">{leaderboard.map((row) => <div className={"leader-row" + (row.is_me ? " me" : "")} key={(row.rank || 0) + ":" + row.name}><strong className="rank">{row.rank === 1 ? "👑" : `#${row.rank}`}</strong><span className="leader-avatar">{row.avatar || "🌱"}</span><span className="leader-name"><b>{row.name || "Сурагч"}</b><small>{row.is_me ? "Энэ бол чи" : "Оролцогч"}</small></span><strong className="leader-xp">{row.xp || 0} XP</strong></div>)}</div>{!leaderboardError && !leaderboard.length ? <div className="leaderboard-empty">Оролцогчдыг ачаалж байна…</div> : null}</> : <div className="leaderboard-locked">🏆 Оролцох эсэхээ та өөрөө шийднэ. Идэвхжүүлбэл leaderboard-д нэгдэнэ.</div>}</section><section className="profile-tip"><span>💡</span><div><b>Жижиг зөвлөгөө</b><p>Өдөр бүр нэг жижиг зорилго биелүүлбэл том ахиц ирнэ.</p></div></section></aside>
    </div>
  </div>;
}
