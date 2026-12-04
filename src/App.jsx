import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { fresh, isWeeklyExamDue, load, nextExamMilestone, refreshDay, save, recordExam, recordGame, completeGame } from "./lib/store";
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
const Reading = lazy(() => import("./screens/Reading"));
const Profile = lazy(() => import("./screens/Profile"));

export default function App() {
  const [s, setS] = useState(load);
  const [localProfile, setLocalProfile] = useState(loadLocalProfile);
  const [view, setView] = useState("home");
  const [menuOpen, setMenuOpen] = useState(true);
  const [ui, setUi] = useState(0); // selected unit index
  const [run, setRun] = useState({ items: [], unitId: null, round: 0, returnView: null });
  const [examItems, setExamItems] = useState([]);
  const [auth, setAuth] = useState({ ready: !supabase, session: null, profile: null });
  const [links, setLinks] = useState([]);
  const [synced, setSynced] = useState(false);
  const sRef = useRef(s);
  const loadedUserId = useRef(null);
  const cloudSync = useRef({ pending: null, running: false, waiters: [], lastSavedAt: null });
  const loadRequest = useRef(0);
  useEffect(() => { sRef.current = s; }, [s]);

  // every change to progress is stamped, so we can tell which copy is newer
  // Keep the ref in lockstep with React state as well.  Logout can happen
  // immediately after an answer, before React has run the effect above.
  const update = (v) => setS((p) => {
    const next = { ...(typeof v === "function" ? v(p) : v), savedAt: Date.now() };
    sRef.current = next;
    return next;
  });

  // Keep one ordered, latest-state sync queue. This updates teacher summaries
  // as soon as React commits progress while preventing older requests from
  // arriving after newer ones and overwriting them.
  const syncCloud = useCallback((uid, state, studentLinks, normalize = true) => {
    const queue = cloudSync.current;
    const savedAt = state?.savedAt || 0;
    if (!queue.running && !queue.pending && queue.lastSavedAt === savedAt) return Promise.resolve();
    if (!queue.pending || queue.pending.state?.savedAt !== savedAt) queue.pending = { uid, state, studentLinks, normalize };
    const done = new Promise((resolve, reject) => queue.waiters.push({ resolve, reject }));
    if (!queue.running) {
      queue.running = true;
      void (async () => {
        let lastError = null;
        while (queue.pending) {
          const current = queue.pending;
          queue.pending = null;
          lastError = null;
          try {
            // The private JSON backup is the source of truth and must finish
            // before logout. A summary update is useful for the teacher view,
            // but must not make the student's progress look lost if a policy
            // or an older database temporarily rejects that secondary update.
            await cloud.pushState(current.uid, current.state, { normalize: false });
            queue.lastSavedAt = current.state?.savedAt || 0;
            try {
              await cloud.syncSummaries(current.uid, current.state, current.studentLinks);
            } catch (error) {
              console.error("Teacher summary sync failed", error);
            }
            if (current.normalize) cloud.syncNormalizedState(current.uid, current.state).catch((error) => console.error("Report sync failed", error));
          } catch (error) {
            lastError = error;
            console.error("Progress sync failed", error);
          }
        }
        queue.running = false;
        queue.waiters.splice(0).forEach(({ resolve, reject }) => {
          if (lastError) reject(lastError);
          else resolve();
        });
      })();
    }
    return done;
  }, []);

  // Recalculate missed goal days after midnight even if the learner leaves
  // the app open. This keeps the visible streak honest without an exercise.
  useEffect(() => {
    const refresh = () => setS((previous) => {
      const next = refreshDay(previous);
      if (next === previous) return previous;
      const updated = { ...next, savedAt: Date.now() };
      sRef.current = updated;
      return updated;
    });
    const timer = setInterval(refresh, 60_000);
    window.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  useEffect(() => save(s), [s]);

  const loadAll = useCallback(async (session) => {
    const requestId = ++loadRequest.current;
    if (!supabase) return;
    if (!session) {
      loadedUserId.current = null;
      setAuth({ ready: true, session: null, profile: null });
      setLinks([]);
      setSynced(false);
      return;
    }
    try {
      // Local storage is device-scoped and has no reliable user identity.
      // Start a new session empty, then hydrate it from the server so a
      // phone/browser can never display another device's stale copy.
      if (loadedUserId.current !== session.user.id) {
        const empty = fresh();
        sRef.current = empty;
        setS(empty);
      }
      const profile = await cloud.getProfile(session.user.id);
      const [l, remote] = await Promise.all([
        profile ? cloud.listLinks() : Promise.resolve([]),
        profile?.role === "student" ? cloud.pullState(session.user.id) : Promise.resolve(null),
      ]);
      if (requestId !== loadRequest.current) return;
      if (profile?.role === "student") {
        const hydrated = remote ? refreshDay({ ...fresh(), ...remote }) : fresh();
        sRef.current = hydrated;
        setS(hydrated);
      }
      loadedUserId.current = session.user.id;
      setLinks(l);
      setAuth({ ready: true, session, profile });
      setSynced(profile?.role === "student");
    } catch (e) {
      if (requestId !== loadRequest.current) return;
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
    syncCloud(auth.session.user.id, s, links);
  }, [s, links, synced, auth.session, syncCloud]);

  const refresh = () => loadAll(auth.session);
  const refreshAuth = async () => {
    if (!supabase) return;
    const { data } = await supabase.auth.getSession();
    await loadAll(data.session);
  };
  const signOut = async (options = {}) => {
    const skipSync = !!options?.skipSync;
    // Flush the newest local progress before ending the session. Otherwise a
    // quick logout can happen before the debounced cloud backup runs, making
    // completed lessons, daily tasks, and exam grades appear to disappear on
    // the next login (and leaving the teacher with an old summary).
    const currentSession = auth.session;
    const currentState = sRef.current;
    if (!skipSync && synced && currentSession?.user?.id) {
      // The authoritative JSON backup and teacher summary are enough to
      // finish logout. Normalized reporting tables continue on the regular
      // sync path and do not block the login screen.
      try {
        await syncCloud(currentSession.user.id, currentState, links, false);
      } catch (error) {
        console.error("Logout sync failed", error);
        window.alert("Ахиц хадгалагдаж чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.");
        return;
      }
    }
    // The auth session may already be invalidated after account deletion;
    // clearing the client state must still complete in that case.
    try {
      await cloud.signOut();
    } catch (error) {
      console.error("Auth sign-out cleanup failed", error);
    }
    const cleared = fresh();
    sRef.current = cleared;
    setS(cleared); // so the next person on this device never inherits this progress
    setAuth({ ready: true, session: null, profile: null });
    setLinks([]);
    setSynced(false);
    loadedUserId.current = null;
    setView("home");
  };

  const unit = UNITS[ui];
  const go = (items, unitId = null, round = 0, returnView = null) => {
    setRun({ items, unitId, round, returnView });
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
    setView(run.returnView || (run.unitId ? "unit" : "home"));
  };
  const startExam = () => {
    if (!isWeeklyExamDue(s)) return;
    setExamItems(buildWeeklyExam(s));
  };
  const openExam = () => {
    setExamItems([]);
    setView("exam");
  };
  const finishExam = (score, total, items) => {
    const topics = [...new Set(items.map((item) => item.topic).filter(Boolean))];
    update((previous) => recordExam(previous, { score, total, topics, milestone: nextExamMilestone(previous) }));
    setView("home");
  };
  const navigate = (next) => {
    if (next === "exam") return openExam();
    setView(next);
  };

  if (supabase && !auth.ready) return <main className="boot-screen"><div className="boot-card"><div className="boot-spinner" aria-hidden="true" /><h1>SteppeStep</h1><p>Түр хүлээнэ үү…</p></div></main>;

  // Authentication is the app entry gate. A logged-out visitor must not see
  // a previous student's dashboard or any teacher-only controls.
  if (supabase && (!auth.session || !auth.profile)) {
    return (
      <main className="app app-scale-80 auth-app">
        <section className="content"><Suspense fallback={<div className="screen-loading"><div className="boot-spinner" />Түр хүлээнэ үү…</div>}><Account auth={auth} links={[]} state={s} front onBack={() => {}} onRefresh={refreshAuth} onChanged={refreshAuth} onSignOut={signOut} /></Suspense></section>
      </main>
    );
  }

  if (auth.profile?.role === "teacher") {
    return (
      <main className="app app-scale-80 teacher-app">
        <section className="content"><Suspense fallback={<div className="screen-loading"><div className="boot-spinner" />Түр хүлээнэ үү…</div>}><Teacher auth={auth} links={links} onRefresh={refresh} onSignOut={signOut} /></Suspense></section>
      </main>
    );
  }

  return (
    <main className={"app app-scale-80" + (menuOpen ? " menu-open" : " menu-closed")}>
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
      <Suspense fallback={<div className="screen-loading"><div className="boot-spinner" />Түр хүлээнэ үү…</div>}>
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
          onExam={openExam}
          onReading={() => setView("reading")}
        />
      )}
      {view === "account" && (
        <Account auth={auth} links={links} state={s} onBack={() => setView("home")} onRefresh={refresh} onChanged={refresh} onSignOut={signOut} />
      )}
      {view === "profile" && (
        <Profile
          state={s}
          authProfile={auth.profile}
          localProfile={localProfile}
          cloudOn={!!supabase}
          onChange={(next) => {
            setLocalProfile(next);
            // Keep the in-memory auth profile aligned with an opt-in change;
            // otherwise returning to this page can rebuild the checkbox from
            // the previous server snapshot before the next refresh completes.
            setAuth((previous) => previous.profile ? {
              ...previous,
              profile: {
                ...previous.profile,
                leaderboard_opt_in: !!next.leaderboardOptIn,
                leaderboard_avatar: next.avatar || previous.profile.leaderboard_avatar,
              },
            } : previous);
          }}
          onBack={() => setView("home")}
          onAccount={() => setView("account")}
        />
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
          onExit={() => setView(run.returnView || (run.unitId ? "unit" : "home"))}
          onDone={done}
        />
      )}
      {view === "mistakes" && <Mistakes s={s} onBack={() => setView("home")} onReview={(keys) => go(buildReview(s, 8, keys), null, 0, "mistakes")} />}
      {view === "flashcards" && <Flashcards s={s} onChange={update} onBack={() => setView("home")} />}
      {view === "games" && <Games s={s} onScore={(ok) => update((previous) => recordGame(previous, ok))} onComplete={() => update((previous) => completeGame(previous))} onBack={() => setView("home")} />}
      {view === "tutor" && <Tutor state={s} onChange={update} onBack={() => setView("home")} />}
      {view === "reading" && <Reading onChange={update} onBack={() => setView("home")} />}
      {view === "exam" && <Exam state={s} items={examItems} onChange={update} onBack={() => setView("home")} onStart={startExam} onFinish={finishExam} />}
      </Suspense>
      </section>
    </main>
  );
}
