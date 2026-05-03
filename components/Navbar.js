/**
 * components/Navbar.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Sticky top navigation + mobile bottom bar.
 * Handles page routing via simple state (no Next.js router pages needed).
 */

import { useEffect, useState } from "react";

const NAV_ITEMS = [
  { id: "home",       icon: "⌂",  label: "Home"       },
  { id: "data",       icon: "✎",  label: "Data"       },
  { id: "sync",       icon: "⇄",  label: "Sync"       },
  { id: "simulation", icon: "⚙",  label: "Simulation" },
  { id: "about",      icon: "ℹ",  label: "About"      },
];

export default function Navbar({ activePage, onNavigate, theme, onThemeToggle }) {
  const isDark = theme === "dark";

  return (
    <>
      {/* ── Desktop / Tablet sticky top bar ─────────────────────────────── */}
      <nav className="navbar">
        <div className="navbar-inner">
          {/* Brand */}
          <a
            className="navbar-brand"
            onClick={() => onNavigate("home")}
            style={{ cursor: "pointer" }}
          >
            <div className="navbar-brand-icon">🌾</div>
            <div className="navbar-brand-text">
              RRDS
              <span className="navbar-brand-sub">Resilient Rural Data</span>
            </div>
          </a>

          {/* Nav links */}
          <ul className="navbar-nav">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <button
                  className={`nav-link ${activePage === item.id ? "active" : ""}`}
                  onClick={() => onNavigate(item.id)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {item.label}
                </button>
              </li>
            ))}
          </ul>

          {/* Actions */}
          <div className="navbar-actions">
            <button
              className="theme-toggle"
              onClick={onThemeToggle}
              aria-label="Toggle theme"
              title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDark ? "☀" : "☾"}
            </button>
          </div>
        </div>
      </nav>

      {/* ── Mobile bottom navigation ─────────────────────────────────────── */}
      <nav className="mobile-nav" role="navigation" aria-label="Mobile navigation">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`mobile-nav-item ${activePage === item.id ? "active" : ""}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="mobile-nav-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
    </>
  );
}
