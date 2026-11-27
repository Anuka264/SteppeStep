import { Component, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

class AppErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="boot-screen">
        <div className="boot-card">
          <div className="boot-mark">🌸</div>
          <h1>SteppeStep</h1>
          <p>Энэ хуудсыг ачаалахад түр асуудал гарлаа.</p>
          <button className="btn" onClick={() => window.location.reload()}>Дахин ачаалах</button>
        </div>
      </main>
    );
  }
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AppErrorBoundary><App /></AppErrorBoundary>
  </StrictMode>
);
