import Mascot from "./Mascot";

const items = [
  { id: "home", icon: "🏠", label: "Нүүр" },
  { id: "flashcards", icon: "🗂️", label: "Flashcards" },
  { id: "reading", icon: "📖", label: "Унших" },
  { id: "games", icon: "🎮", label: "Тоглоомууд" },
  { id: "tutor", icon: "🤖", label: "AI багш" },
  { id: "exam", icon: "📝", label: "7 хоногийн шалгалт" },
  { id: "mistakes", icon: "💡", label: "Алдааны дэвтэр" },
  { id: "profile", icon: "👤", label: "Профайл" },
];

export default function Sidebar({ open, view, profile, learned, onToggle, onNavigate }) {
  return (
    <aside className={"sidebar" + (open ? " open" : " closed")}>
      <button className="sidebar-toggle" onClick={onToggle} aria-label={open ? "Цэс хаах" : "Цэс нээх"}>{open ? "‹" : "›"}</button>
      <div className="brand">
        <Mascot className="brand-mark" />
        <span><b>SteppeStep</b><small>Англи хэлний аялал</small></span>
      </div>
      <div className="side-profile">
        <span className={"avatar" + (profile?.photo ? " photo" : "")}>{profile?.photo ? <img src={profile.photo} alt="" /> : profile?.avatar || profile?.name?.slice(0, 1)?.toUpperCase() || "S"}</span>
        <span><b>{profile?.name || "Сайн уу!"}</b><small>{profile ? "Таны сурах зам" : "Өнөөдөр хамтдаа суръя"}</small></span>
      </div>
      <nav className="side-nav" aria-label="Үндсэн цэс">
        {items.map((item) => {
          const disabled = (item.id === "flashcards" || item.id === "games") && !learned;
          const active = item.id === "home" ? view === "home" : view === item.id;
          return <button key={item.id} className={"side-link" + (active ? " active" : "")} disabled={disabled} onClick={() => onNavigate(item.id)}><span>{item.icon}</span><b>{item.label}</b></button>;
        })}
      </nav>
      <div className="side-tip"><span>✨</span><p><b>Өдөр бүр бага багаар</b><small>Тогтмол давталт хамгийн хүчтэй.</small></p></div>
    </aside>
  );
}
