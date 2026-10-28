import { useCallback, useEffect, useRef, useState } from "react";
import { fresh, load, save } from "./lib/store";
import { UNITS } from "./lib/concepts";
import { buildFree, buildMixed, buildReview, buildRound, sessionLen } from "./lib/session";
import { supabase } from "./lib/supabase";
import * as cloud from "./lib/cloud";
import Home from "./screens/Home";
import Unit from "./screens/Unit";
import Learn from "./screens/Learn";
import Session from "./screens/Session";
import Mistakes from "./screens/Mistakes";
import Account from "./screens/Account";
import Teacher from "./screens/Teacher";

export default function App() {
  const [s, setS] = useState(load);
  const [view, setView] = useState("home");
  const [ui, setUi] = useState(0); // selected unit index
  const [run, setRun] = useState({ items: [], unitId: null, round: 0 });
  const [auth, setAuth] = useState({ ready: !supabase, session: null, profile: null });
  const [links, setLinks] = useState([]);
  const [synced, setSynced] = useState(false);
  const sRef = useRef(s);
  sRef.current = s;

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
    const s2 = { ...s, learned: { ...s.learned, [unit.id]: true } };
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

  if (supabase && !auth.ready) return <main className="app"><p className="muted">Түр хүлээнэ үү…</p></main>;

  if (auth.profile?.role === "teacher") {
    return (
      <main className="app">
        <Teacher auth={auth} links={links} onRefresh={refresh} onSignOut={signOut} />
      </main>
    );
  }

  return (
    <main className="app">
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
        />
      )}
      {view === "account" && (
        <Account auth={auth} links={links} state={s} onBack={() => setView("home")} onRefresh={refresh} onChanged={refresh} onSignOut={signOut} />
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
    </main>
  );
}
