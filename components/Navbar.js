const navItems = [
  { id: "home", label: "Command" },
  { id: "collect", label: "Observe" },
  { id: "explorer", label: "Datasets" },
  { id: "analytics", label: "Analytics" },
  { id: "geo", label: "GeoIntel" },
  { id: "lab", label: "Lab" },
  { id: "research", label: "Research" },
  { id: "about", label: "About" },
];

export default function Navbar({ activePage, onNavigate, theme, onThemeToggle }) {
  return (
    <header className="crdn-nav">
      <div className="nav-shell">
        <button className="brand-lockup" onClick={() => onNavigate("home")} aria-label="CRDN home">
          <span className="brand-mark">C</span>
          <span>
            <strong>CRDN</strong>
            <small>Climate Resilience Data Network</small>
          </span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={activePage === item.id ? "nav-pill active" : "nav-pill"}
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button className="theme-switch" onClick={onThemeToggle} aria-label="Toggle dark mode">
          {theme === "dark" ? "Light" : "Dark"}
        </button>
      </div>
    </header>
  );
}
