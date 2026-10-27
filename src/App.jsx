import { useEffect, useState } from "react";
import { load, save } from "./lib/store";
import { UNITS } from "./lib/concepts";
import { buildMixed, buildReview, buildUnitSession } from "./lib/session";
import Home from "./screens/Home";
import Unit from "./screens/Unit";
import Learn from "./screens/Learn";
import Session from "./screens/Session";
import Mistakes from "./screens/Mistakes";

export default function App() {
  const [s, setS] = useState(load);
  const [view, setView] = useState("home");
  const [ui, setUi] = useState(0); // selected unit index
  const [run, setRun] = useState({ items: [], unitId: null });

  useEffect(() => save(s), [s]);
  const unit = UNITS[ui];

  const go = (items, unitId = null) => {
    setRun({ items, unitId });
    setView("session");
  };
  const finishLearn = () => {
    const s2 = { ...s, learned: { ...s.learned, [unit.id]: true } };
    setS(s2);
    go(buildUnitSession(s2, unit), unit.id);
  };
  const done = (right, total) => {
    if (run.unitId && right / total >= 0.7) setS((p) => ({ ...p, passed: { ...p.passed, [run.unitId]: true } }));
    setView("home");
  };

  return (
    <main className="app">
      {view === "home" && (
        <Home
          s={s}
          onOpenUnit={(i) => { setUi(i); setView("unit"); }}
          onPractice={() => go(buildMixed(s))}
          onMistakes={() => setView("mistakes")}
          onGoal={(g) => setS({ ...s, goal: g })}
        />
      )}
      {view === "unit" && (
        <Unit unit={unit} index={ui} s={s} onBack={() => setView("home")} onLearn={() => setView("learn")} onPractice={() => go(buildUnitSession(s, unit), unit.id)} />
      )}
      {view === "learn" && <Learn unit={unit} onBack={() => setView("unit")} onFinish={finishLearn} />}
      {view === "session" && (
        <Session key={run.items.map((q) => q.key).join()} state={s} items={run.items} unitMode={!!run.unitId} onChange={setS} onExit={() => setView("home")} onDone={done} />
      )}
      {view === "mistakes" && <Mistakes s={s} onBack={() => setView("home")} onReview={() => go(buildReview(s))} />}
    </main>
  );
}
