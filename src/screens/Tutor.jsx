import { useRef, useState } from "react";
import { askTutor } from "../lib/ai";
import { say } from "../lib/speech";
import { supabase } from "../lib/supabase";

const START = { role: "assistant", content: "Сайн уу! Би чиний AI англи хэлний багш. Богино англи өгүүлбэр бичээд эсвэл ярьж эхлээрэй. 😊" };
const QUICK = ["Hello! My name is Bat.", "What is your favourite food?", "I am happy today."];
const DAILY_LIMIT = 5;
const conversationKey = "steppestep.ai.conversation.v1";
const usageKey = "steppestep.ai.usage.v2";
const normalizeMessages = (value) => {
  const saved = Array.isArray(value)
    ? value.filter((message) => message && (message.role === "user" || message.role === "assistant") && typeof message.content === "string")
    : [];
  return saved.length ? saved : [START];
};
const readConversation = (state) => {
  if (state && Array.isArray(state.tutorMessages)) return normalizeMessages(state.tutorMessages);
  try {
    return normalizeMessages(JSON.parse(localStorage.getItem(conversationKey) || "[]"));
  } catch {
    return [START];
  }
};
const readUsage = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(usageKey) || "{}");
    const today = new Date().toLocaleDateString("en-CA");
    return saved.day === today ? saved.count || 0 : 0;
  } catch {
    return 0;
  }
};
const saveUsage = (count) => localStorage.setItem(usageKey, JSON.stringify({ day: new Date().toLocaleDateString("en-CA"), count }));

export default function Tutor({ state, onChange, onBack }) {
  const [messages, setMessages] = useState(() => readConversation(state));
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("chat");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [aiMode, setAiMode] = useState(supabase ? "ai" : "demo");
  const [used, setUsed] = useState(readUsage);
  const recognitionRef = useRef(null);

  function saveConversation(next) {
    const safe = normalizeMessages(next);
    setMessages(safe);
    if (onChange) onChange((previous) => ({ ...previous, tutorMessages: safe }));
    else localStorage.setItem(conversationKey, JSON.stringify(safe));
  }

  function clearConversation() {
    if (!window.confirm("Энэ AI багшийн яриаг устгах уу?")) return;
    saveConversation([START]);
    setInput("");
  }

  async function send(value = input) {
    const text = value.trim();
    if (!text || busy) return;
    if (supabase && used >= DAILY_LIMIT) {
      setAiMode("limited");
      saveConversation([...messages, { role: "assistant", content: "Өнөөдрийн AI багшийн 5 асуултын хязгаарт хүрлээ. Маргааш дахин ярилцъя! 🌙" }]);
      return;
    }
    const next = [...messages, { role: "user", content: text }];
    saveConversation(next);
    setInput("");
    setBusy(true);
    try {
      const result = await askTutor({ message: text, history: next, level: "A1" });
      setAiMode(result.mode);
      if (result.mode === "ai") {
        const nextCount = Number.isInteger(result.used) ? result.used : used + 1;
        setUsed(nextCount);
        saveUsage(nextCount);
      } else if (result.mode === "limited") {
        setUsed(DAILY_LIMIT);
        saveUsage(DAILY_LIMIT);
      }
      saveConversation([...next, { role: "assistant", content: result.reply }]);
    } catch {
      saveConversation([...next, { role: "assistant", content: "Уучлаарай, одоохондоо хариу өгөхөд асуудал гарлаа. Дахин оролдоно уу." }]);
    } finally {
      setBusy(false);
    }
  }

  function startSpeaking() {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      saveConversation([...messages, { role: "assistant", content: "Энэ браузер яриа танихыг дэмжихгүй байна. Chrome дээр дахин оролдоорой." }]);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.onresult = (event) => {
      const spoken = event.results[0][0].transcript;
      setInput(spoken);
      send(spoken);
    };
    recognitionRef.current = recognition;
    recognition.start();
  }

  return (
    <>
      <div className="top tutor-top"><button className="back" onClick={onBack} aria-label="Буцах">←</button><div><h1>🤖 AI багш</h1><small className="muted">Ярьж, бичиж, алдаагаа засуулаарай</small></div><button className="tutor-clear" onClick={clearConversation} disabled={busy}>🗑️ Устгах</button><span className={"ai-status " + aiMode}>{aiMode === "ai" ? "AI" : aiMode === "limited" ? "LIMIT" : aiMode === "error" ? "ERROR" : aiMode === "fallback" ? "LOCAL" : "DEMO"}</span>{supabase && <small className="ai-budget">{used}/{DAILY_LIMIT} өнөөдөр</small>}</div>
      <div className="tutor-switch"><button className={mode === "chat" ? "on" : ""} onClick={() => setMode("chat")}>💬 Чат</button><button className={mode === "speak" ? "on" : ""} onClick={() => setMode("speak")}>🎙️ Ярих</button></div>
      <div className="tutor-card">
        <div className="chat-list">
          {messages.map((message, index) => <div className={"bubble " + message.role} key={index}><span>{message.role === "assistant" ? "🤖" : "🙂"}</span><p>{message.content}</p>{message.role === "assistant" && <button className="speak-reply" onClick={() => say(message.content)}>🔊</button>}</div>)}
          {busy && <div className="bubble assistant"><span>🤖</span><p className="typing">● ● ●</p></div>}
        </div>
        {messages.length === 1 && <div className="quick-prompts">{QUICK.map((prompt) => <button key={prompt} onClick={() => send(prompt)}>{prompt}</button>)}</div>}
        <div className="tutor-input-row"><input className="input" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => event.key === "Enter" && send()} placeholder={mode === "speak" ? "Ярих товчийг дарна уу…" : "Англиар бичээд үзээрэй…"} disabled={busy} /><button className={"voice-btn" + (listening ? " listening" : "")} onClick={startSpeaking} aria-label="Ярих">{listening ? "⏺" : "🎙️"}</button><button className="send-btn" onClick={() => send()} disabled={!input.trim() || busy}>➤</button></div>
      </div>
      <div className="ai-note"><span>🛡️</span><p><b>Суралцахад зориулагдсан</b><small>AI нь богино, хүүхдэд ээлтэй англи хэлний тусламж өгнө. Албан ёсны шалгалтын оноо биш.</small></p></div>
    </>
  );
}
