import { useEffect, useState } from "react";
import { load, save } from "./lib/store";
import { buildSession } from "./lib/session";
import Home from "./screens/Home";
import Session from "./screens/Session";
import Mistakes from "./screens/Mistakes";

export default function App() {
  const [s, setS] = useState(load);
  const [view, setView] = useState("home");
  const [items, setItems] = useState([]);

  useEffect(() => save(s), [s]);

  const start = (reviewOnly) => {
    setItems(buildSession(s, 8, reviewOnly));
    setView("session");
  };

  return (
    <main className="app">
      {view === "home" && (
        <Home s={s} onPractice={() => start(false)} onMistakes={() => setView("mistakes")} onGoal={(g) => setS({ ...s, goal: g })} />
      )}
      {view === "session" && <Session key={items.map((i) => i.id).join()} state={s} items={items} onChange={setS} onExit={() => setView("home")} />}
      {view === "mistakes" && <Mistakes s={s} onBack={() => setView("home")} onReview={() => start(true)} />}
    </main>
  );
}
