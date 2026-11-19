import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { fresh, load, save, recordExam, recordGame } from "./lib/store";
import { UNITS } from "./lib/concepts";
import { buildFree, buildMixed, buildReview, buildRound, sessionLen } from "./lib/session";
import { supabase } from "./lib/supabase";
import * as cloud from "./lib/cloud";
import Home from "./screens/Home";
import { loadLocalProfile } from "./lib/profile";
import { buildWeeklyExam } from "./lib/exam";
import Sidebar from "./components/Sidebar";

// Keep the first paint small; secondary screens load only when opened.
const Unit = lazy(() => import("./screens/Unit"));
const Learn = lazy(() => import("./screens/Learn"));
const Session = lazy(() => import("./screens/Session"));
const Mistakes = lazy(() => import("./screens/Mistakes"));
const Account = lazy(() => import("./screens/Account"));
const Teacher = lazy(() => import("./screens/Teacher"));
const Flashcards = lazy(() => import("./screens/Flashcards"));
const Games = lazy(() => import("./screens/Games"));
const Exam = lazy(() => import("./screens/Exam"));
const Tutor = lazy(() => import("./screens/Tutor"));
const Profile = lazy(() => import("./screens/Profile"));

export default function App() {
  const [s, setS] = useState(load);
  const [localProfile, setLocalProfile] = useState(loadLocalProfile);
  const [view, setView] = useState("home");
  const [menuOpen, setMenuOpen] = useState(true);
  const [ui, setUi] = useState(0); // selected unit index
  const [run, setRun] = useState({ items: [], unitId: null, round: 0 });
  const [examItems, setExamItems] = useState([]);
  const [auth, setAuth] = useState({ ready: !supabase, session: null, profile: null });
  const [links, setLinks] = useState([]);
  const [synced, setSynced] = useState(false);
  const sRef = useRef(s);
  useEffect(() => { sRef.current = s; }, [s]);

  // every change to progress is stamped, so we can tell which copy is newer
  const update = (v) => setS((p) => ({ ...(typeof v === "function" ? v(p) : v), savedAt: Date.now() }));

  useEffect(() => save(s), [s]);

  const loadAll = useCallback(async (session) => {
    if (!supabase) return;
    if (!session) {
      setAuth({ ready: true, session: null, profile: null });
      setLinks([]);
      setSynced(false);
      return;
    }
    try {
      const profile = await cloud.getProfile(session.user.id);
      const l = profile ? await cloud.listLinks() : [];
      if (profile?.role === "student") {
        const remote = await cloud.pullState(session.user.id);
        if (remote && (remote.savedAt || 0) > (sRef.current.savedAt || 0)) setS({ ...fresh(), ...remote });
      }
      setLinks(l);
      setAuth({ ready: true, session, profile });
      setSynced(profile?.role === "student");
    } catch (e) {
      console.error(e);
      setAuth({ ready: true, session, profile: null });
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => loadAll(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") setTimeout(() => loadAll(session), 0);
    });
    return () => sub.subscription.unsubscribe();
  }, [loadAll]);

  // Back up progress and refresh what each teacher is allowed to see
  useEffect(() => {
    if (!synced || !auth.session) return;
    const uid = auth.session.user.id;
    const t = setTimeout(() => {
      cloud.pushState(uid, s).catch(console.error);
      cloud.syncSummaries(uid, s, links).catch(console.error);
    }, 2500);
    return () => clearTimeout(t);
  }, [s, links, synced, auth.session]);

  const refresh = () => loadAll(auth.session);
  const signOut = async () => {
    await cloud.signOut();
    setS(fresh()); // so the next person on this device never inherits this progress
    setView("home");
  };

  const unit = UNITS[ui];
  const go = (items, unitId = null, round = 0) => {
    setRun({ items, unitId, round });
    setView("session");
  };
  const finishLearn = () => {
    const s2 = { ...s, learned: { ...s.learned, [unit.id]: true }, learnedAt: { ...(s.learnedAt || {}), [unit.id]: s.day } };
    update(s2);
    go(buildRound(s2, unit, 1), unit.id, 1);
  };
  const done = (right, total) => {
    if (run.unitId && run.round && right / total >= 0.7) {
      const id = run.unitId;
      update((p) => {
        const mine = { ...(p.rounds?.[id] || {}), [run.round]: true };
        const all = [1, 2, 3, 4].every((n) => mine[n]);
        return { ...p, rounds: { ...(p.rounds || {}), [id]: mine }, passed: all ? { ...p.passed, [id]: true } : p.passed };
      });
    }
    setView(run.unitId ? "unit" : "home");
  };
  const startExam = () => {
    setExamItems(buildWeeklyExam(s));
    setView("exam");
  };
  const finishExam = (score, total, items) => {
    const topics = [...new Set(items.map((item) => item.topic).filter(Boolean))];
    update((previous) => recordExam(previous, { score, total, topics }));
    setView("home");
  };
  const navigate = (next) => {
    if (next === "exam") return startExam();
    setView(next);
  };

  if (supabase && !auth.ready) return <main className="app"><p className="muted">Түр хүлээнэ үү…</p></main>;

  if (auth.profile?.role === "teacher") {
    return (
      <main className="app teacher-app">
        <section className="content"><Suspense fallback={<div className="screen-loading">Түр хүлээнэ үү…</div>}><Teacher auth={auth} links={links} onRefresh={refresh} onSignOut={signOut} /></Suspense></section>
      </main>
    );
  }

  return (
    <main className={"app" + (menuOpen ? " menu-open" : " menu-closed")}>
      <Sidebar
        open={menuOpen}
        view={view}
        profile={auth.profile ? { ...auth.profile, photo: localProfile.photo || auth.profile.photo, avatar: localProfile.avatar || auth.profile.avatar } : localProfile}
        cloudOn={!!supabase}
        learned={Object.keys(s.learned || {}).length > 0}
        onToggle={() => setMenuOpen((open) => !open)}
        onNavigate={navigate}
      />
      <section className="content">
      <Suspense fallback={<div className="screen-loading">Түр хүлээнэ үү…</div>}>
      {view === "home" && (
        <Home
          s={s}
          len={sessionLen(s)}
          cloudOn={!!supabase}
          profile={auth.profile}
          onAccount={() => setView("account")}
          onOpenUnit={(i) => { setUi(i); setView("unit"); }}
          onPractice={() => go(buildMixed(s, sessionLen(s)))}
          onMistakes={() => setView("mistakes")}
          onGoal={(g) => update({ ...s, goal: g })}
          onRestDays={(days) => update({ ...s, restDays: days })}
          onFlashcards={() => setView("flashcards")}
          onGames={() => setView("games")}
          onExam={startExam}
        />
      )}
      {view === "account" && (
        <Account auth={auth} links={links} state={s} onBack={() => setView("home")} onRefresh={refresh} onChanged={refresh} onSignOut={signOut} />
      )}
      {view === "profile" && (
        <Profile state={s} authProfile={auth.profile} localProfile={localProfile} cloudOn={!!supabase} onChange={setLocalProfile} onBack={() => setView("home")} onAccount={() => setView("account")} />
      )}
      {view === "unit" && (
        <Unit
          unit={unit}
          index={ui}
          s={s}
          onBack={() => setView("home")}
          onLearn={() => setView("learn")}
          onRound={(n) => go(buildRound(s, unit, n), unit.id, n)}
          onFree={(n) => go(buildFree(s, unit, n), unit.id, 0)}
        />
      )}
      {view === "learn" && <Learn unit={unit} onBack={() => setView("unit")} onFinish={finishLearn} />}
      {view === "session" && (
        <Session
          key={run.items.map((q) => q.key).join()}
          state={s}
          items={run.items}
          passMode={run.round > 0}
          onChange={update}
          onExit={() => setView(run.unitId ? "unit" : "home")}
          onDone={done}
        />
      )}
      {view === "mistakes" && <Mistakes s={s} onBack={() => setView("home")} onReview={() => go(buildReview(s))} />}
      {view === "flashcards" && <Flashcards s={s} onChange={update} onBack={() => setView("home")} />}
      {view === "games" && <Games s={s} onScore={(ok) => update((previous) => recordGame(previous, ok))} onBack={() => setView("home")} />}
      {view === "tutor" && <Tutor onBack={() => setView("home")} />}
      {view === "exam" && <Exam state={s} items={examItems} onChange={update} onBack={() => setView("home")} onFinish={finishExam} />}
      </Suspense>
      </section>
    </main>
  );
}
