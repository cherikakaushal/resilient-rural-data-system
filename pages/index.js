/**
 * pages/index.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Root page — orchestrates all views within a single-page layout.
 *
 * Uses client-side navigation (activePage state) instead of separate Next.js
 * route files. This keeps the app as a Single Page App for simplicity while
 * still living inside the Next.js framework for dev server, build pipeline, etc.
 *
 * State ownership:
 *   • `records`   — all crop records, loaded from IndexedDB, refreshed on events
 *   • `stats`     — aggregate sync stats, derived from records
 *   • `simConfig` — failure simulation parameters, passed to SyncPanel
 *   • `theme`     — persisted to localStorage
 *   • `activePage`— which section the user is viewing
 */

import { useState, useEffect, useCallback } from "react";
import Head from "next/head";

import Navbar              from "../components/Navbar";
import DataForm            from "../components/DataForm";
import RecordList          from "../components/RecordList";
import SyncPanel           from "../components/SyncPanel";
import SimulationControls  from "../components/SimulationControls";

import {
  getAllCropRecords,
  getSyncStats,
  clearAllData,
} from "../lib/storage";

// ── Default simulation configuration ─────────────────────────────────────────
const DEFAULT_SIM_CONFIG = {
  offlineMode:       false,
  networkDelay:      1200,  // ms
  randomFailure:     false,
  partialSync:       false,
  simulateConflicts: false,
};

// ── Page section definitions ──────────────────────────────────────────────────
const PAGES = ["home", "data", "sync", "simulation", "about"];

export default function Home() {
  const [activePage, setActivePage] = useState("home");
  const [theme,      setTheme]      = useState("dark");
  const [records,    setRecords]    = useState([]);
  const [stats,      setStats]      = useState({
    total: 0, pending: 0, syncing: 0, synced: 0, failed: 0, conflicts: 0,
  });
  const [simConfig,  setSimConfig]  = useState({ ...DEFAULT_SIM_CONFIG });
  const [resetConfirm, setResetConfirm] = useState(false);

  // ── Hydrate theme from localStorage (client-only) ─────────────────────────
  useEffect(() => {
    const saved = localStorage.getItem("rrds-theme") || "dark";
    setTheme(saved);
    document.documentElement.setAttribute("data-theme", saved);
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("rrds-theme", next);
  }

  // ── Load records from IndexedDB ───────────────────────────────────────────
  const refreshRecords = useCallback(async () => {
    try {
      const [all, s] = await Promise.all([getAllCropRecords(), getSyncStats()]);
      setRecords(all);
      setStats(s);
    } catch (err) {
      console.error("[App] Failed to load records:", err);
    }
  }, []);

  useEffect(() => {
    // Only run in browser
    refreshRecords();
  }, [refreshRecords]);

  // ── Reset all data ────────────────────────────────────────────────────────
  async function handleReset() {
    if (!resetConfirm) {
      setResetConfirm(true);
      setTimeout(() => setResetConfirm(false), 4000);
      return;
    }
    await clearAllData();
    await refreshRecords();
    setResetConfirm(false);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Render helpers
  // ─────────────────────────────────────────────────────────────────────────

  function renderHome() {
    return (
      <div className="animate-fade-in">
        {/* Hero */}
        <div style={{ marginBottom: "40px" }}>
          <div
            style={{
              display:      "inline-flex",
              alignItems:   "center",
              gap:          "8px",
              background:   "var(--accent-soft)",
              border:       "1px solid var(--accent-border)",
              borderRadius: "100px",
              padding:      "4px 14px",
              marginBottom: "16px",
              fontSize:     "0.75rem",
              fontWeight:   600,
              color:        "var(--accent)",
              letterSpacing:"0.06em",
              textTransform:"uppercase",
            }}
          >
            <span>◉</span> Phase 1 — Active
          </div>
          <h1 style={{ marginBottom: "12px" }}>
            Resilient Rural<br />Data System
          </h1>
          <p style={{ fontSize: "1.05rem", lineHeight: "1.7", maxWidth: "560px" }}>
            A study in how data systems can remain usable when the network is
            unreliable, data is incomplete, and sync consistently fails.
          </p>
          <div className="flex gap-12 flex-wrap mt-20">
            <button
              className="btn btn-primary btn-lg"
              onClick={() => setActivePage("data")}
            >
              <span>✎</span> Add Crop Record
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setActivePage("simulation")}
            >
              <span>⚙</span> Configure Failures
            </button>
          </div>
        </div>

        {/* Stat strip */}
        <div className="stat-grid mb-24 stagger">
          {[
            { label: "Total Records",  value: stats.total,    color: "var(--text-primary)" },
            { label: "Pending Sync",   value: stats.pending,  color: "var(--color-pending)" },
            { label: "Synced",         value: stats.synced,   color: "var(--color-synced)" },
            { label: "Failed",         value: stats.failed,   color: "var(--color-failed)" },
          ].map((s) => (
            <div key={s.label} className="stat-card animate-fade-in">
              <div className="stat-number" style={{ color: s.color }}>
                {s.value}
              </div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Conflict notice */}
        {stats.conflicts > 0 && (
          <div className="alert alert-warning mb-24 animate-fade-in">
            <span className="alert-icon">⚠</span>
            <div>
              <strong>{stats.conflicts} conflict{stats.conflicts > 1 ? "s" : ""} auto-resolved</strong>
              <br />
              <span style={{ fontSize: "0.8rem" }}>
                Conflicting records were resolved using Last Write Wins strategy.
                Check records with the ⚠ badge for details.
              </span>
            </div>
          </div>
        )}

        {/* Offline warning */}
        {simConfig.offlineMode && (
          <div className="alert alert-offline mb-24 animate-fade-in">
            <span className="alert-icon">⊘</span>
            <div>
              <strong>Offline Mode is ON</strong>
              <br />
              <span style={{ fontSize: "0.8rem" }}>
                All sync attempts are blocked. Data is being queued in IndexedDB.{" "}
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ display: "inline", padding: "0 4px", height: "auto", minHeight: "auto" }}
                  onClick={() => setActivePage("simulation")}
                >
                  Disable in Simulation →
                </button>
              </span>
            </div>
          </div>
        )}

        {/* Recent records preview */}
        <div className="card">
          <div className="card-header">
            <div className="card-title"><span>📋</span> Recent Records</div>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setActivePage("data")}
            >
              View all →
            </button>
          </div>
          <RecordList
            records={records.slice(0, 5)}
            onRefresh={refreshRecords}
          />
        </div>

        {/* Context callout */}
        <div
          className="card mt-20"
          style={{
            borderColor: "var(--accent-border)",
            background:  "var(--accent-soft)",
          }}
        >
          <div
            style={{
              fontSize:   "0.8rem",
              fontFamily: "var(--font-display)",
              fontStyle:  "italic",
              color:      "var(--text-secondary)",
              lineHeight: "1.7",
            }}
          >
            "In regions like Punjab and Haryana, farmers use low-end smartphones
            on 2G connections. Any digital tool that assumes a stable internet
            connection will fail them. This system is designed for the worst case —
            not the average case."
          </div>
        </div>
      </div>
    );
  }

  function renderData() {
    return (
      <div className="animate-fade-in">
        <div className="section-header">
          <div className="section-title">
            <div className="section-icon">✎</div>
            Data Entry
          </div>
        </div>

        <div className="two-col">
          <DataForm onSaved={refreshRecords} />

          <div>
            <div className="card mb-20">
              <div className="card-title mb-12"><span>💡</span> Design Intent</div>
              <div
                style={{
                  fontSize:   "0.82rem",
                  lineHeight: "1.7",
                  color:      "var(--text-secondary)",
                }}
              >
                <p className="mb-12">
                  This form intentionally accepts <strong>incomplete data</strong>.
                  Forcing complete inputs loses data. If a farmer only knows
                  the crop name today, that partial record is more valuable than no record.
                </p>
                <p>
                  Every record is written to <strong>IndexedDB first</strong>,
                  marked as <em>pending</em>, and queued for the next sync.
                  No network call is made at submission time.
                </p>
              </div>
            </div>

            {/* Phase 2/3 stubs */}
            <div className="card" style={{ opacity: 0.6 }}>
              <div className="card-title mb-8"><span>🔒</span> Coming in Phase 2</div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", lineHeight: "1.6" }}>
                <p>Input logging — fertilizer, water, pesticide tracking per crop record</p>
                <p className="mt-8">Weather cache integration — Phase 3</p>
              </div>
            </div>
          </div>
        </div>

        {/* Full record list */}
        <div className="card mt-20">
          <div className="card-header">
            <div className="card-title">
              <span>📋</span> All Records
              <span className="badge badge-pending" style={{ marginLeft: "4px" }}>
                {records.length}
              </span>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={refreshRecords}>
              ↻ Refresh
            </button>
          </div>
          <RecordList records={records} onRefresh={refreshRecords} />
        </div>

        {/* Dev reset */}
        <div
          className="card mt-20"
          style={{ borderColor: "var(--color-failed)", borderStyle: "dashed" }}
        >
          <div className="card-title mb-8" style={{ color: "var(--color-failed)", fontSize: "0.9rem" }}>
            ⚠ Development Reset
          </div>
          <p style={{ fontSize: "0.8rem", marginBottom: "12px" }}>
            Wipes all IndexedDB data for a clean slate. Cannot be undone.
          </p>
          <button
            className="btn btn-danger"
            onClick={handleReset}
          >
            {resetConfirm ? "⚠ Click again to confirm" : "🗑 Clear all data"}
          </button>
        </div>
      </div>
    );
  }

  function renderSync() {
    return (
      <div className="animate-fade-in">
        <div className="section-header">
          <div className="section-title">
            <div className="section-icon">⇄</div>
            Sync Engine
          </div>
        </div>

        <div className="two-col">
          <SyncPanel
            records={records}
            simConfig={simConfig}
            onSyncComplete={refreshRecords}
          />

          {/* How it works */}
          <div className="card">
            <div className="card-title mb-16"><span>⚙</span> How Sync Works</div>
            <div style={{ fontSize: "0.82rem", lineHeight: "1.8", color: "var(--text-secondary)" }}>

              <div className="mb-16">
                <strong style={{ color: "var(--text-primary)" }}>State machine per record:</strong>
                <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "6px" }}>
                  {[
                    { from: "pending",  arrow: "→", to: "syncing",  desc: "Record selected for sync" },
                    { from: "syncing",  arrow: "→", to: "synced",   desc: "Successfully uploaded" },
                    { from: "syncing",  arrow: "→", to: "failed",   desc: "Network error occurred" },
                    { from: "failed",   arrow: "→", to: "pending",  desc: "Manual retry requested" },
                  ].map((t, i) => (
                    <div
                      key={i}
                      className="font-mono"
                      style={{ fontSize: "0.76rem", display: "flex", gap: "8px", alignItems: "center" }}
                    >
                      <span className={`badge badge-${t.from}`} style={{ minWidth: "64px", justifyContent: "center" }}>
                        {t.from}
                      </span>
                      <span style={{ color: "var(--text-muted)" }}>{t.arrow}</span>
                      <span className={`badge badge-${t.to}`} style={{ minWidth: "64px", justifyContent: "center" }}>
                        {t.to}
                      </span>
                      <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{t.desc}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <strong style={{ color: "var(--text-primary)" }}>Conflict resolution:</strong>
                <p style={{ marginTop: "4px" }}>
                  When a server record has diverged from the local version,{" "}
                  <strong>Last Write Wins (LWW)</strong> is applied: the record with
                  the higher <code>updatedAt</code> timestamp survives. Both sides are
                  logged for auditability.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function renderSimulation() {
    return (
      <div className="animate-fade-in">
        <div className="section-header">
          <div className="section-title">
            <div className="section-icon">⚙</div>
            Failure Simulation
          </div>
        </div>

        <div className="two-col">
          <SimulationControls
            config={simConfig}
            onChange={setSimConfig}
          />

          <div className="flex flex-col gap-20">
            {/* Scenarios */}
            <div className="card">
              <div className="card-title mb-16">Failure Scenarios</div>
              {[
                {
                  icon: "⊘",
                  title: "No Internet",
                  desc: "Enable Offline Mode. All sync attempts are blocked immediately. Data accumulates in the pending queue. When connectivity returns, a single sync attempt uploads everything.",
                  trigger: "offlineMode",
                },
                {
                  icon: "⧗",
                  title: "Delayed Sync",
                  desc: "Set delay to 3–5 s. Each record experiences the full delay per round-trip, simulating 2G speeds. The progress bar inches forward as each record completes.",
                  trigger: "networkDelay",
                },
                {
                  icon: "⚡",
                  title: "Random Failures",
                  desc: "Enable Random Failure. ~40% of records fail mid-sync. Failed records stay in 'failed' state and can be retried. Other records in the same batch continue independently.",
                  trigger: "randomFailure",
                },
                {
                  icon: "½",
                  title: "Partial Sync",
                  desc: "Enable Partial Sync. Only half the pending records are attempted per sync run — simulating a connection that dies mid-upload. Run sync multiple times to clear the queue.",
                  trigger: "partialSync",
                },
                {
                  icon: "⇄",
                  title: "Conflicting Edits",
                  desc: "Enable Conflict Simulation. 30% of records will have a fabricated server version. The LWW resolver picks the newer timestamp and flags the record with ⚠.",
                  trigger: "simulateConflicts",
                },
              ].map((scenario, i) => (
                <div
                  key={i}
                  style={{
                    padding:      "14px 0",
                    borderBottom: i < 4 ? "1px solid var(--border-subtle)" : "none",
                  }}
                >
                  <div
                    style={{
                      display:    "flex",
                      gap:        "10px",
                      alignItems: "flex-start",
                    }}
                  >
                    <span
                      style={{
                        fontSize:   "1.1rem",
                        flexShrink: 0,
                        marginTop:  "1px",
                        width:      "24px",
                        textAlign:  "center",
                      }}
                    >
                      {scenario.icon}
                    </span>
                    <div>
                      <div
                        style={{
                          fontWeight: 600,
                          fontSize:   "0.88rem",
                          marginBottom: "4px",
                          color:      "var(--text-primary)",
                        }}
                      >
                        {scenario.title}
                      </div>
                      <p style={{ fontSize: "0.78rem", lineHeight: "1.6" }}>
                        {scenario.desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Active config display */}
            <div
              className="card card-sm"
              style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem" }}
            >
              <div className="card-title mb-12" style={{ fontFamily: "var(--font-display)", fontSize: "0.9rem" }}>
                Active Configuration
              </div>
              {Object.entries(simConfig).map(([key, val]) => (
                <div
                  key={key}
                  className="flex justify-between"
                  style={{
                    padding:      "5px 0",
                    borderBottom: "1px solid var(--border-subtle)",
                  }}
                >
                  <span style={{ color: "var(--text-muted)" }}>{key}</span>
                  <span
                    style={{
                      color: val === true ? "var(--color-synced)" :
                             val === false ? "var(--text-muted)" :
                             "var(--accent)",
                    }}
                  >
                    {typeof val === "boolean" ? (val ? "ON" : "off") : `${val}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  function renderAbout() {
    return (
      <div className="animate-fade-in">
        <div className="about-hero">
          <h1>About This System</h1>
          <p className="mt-12" style={{ color: "var(--text-secondary)" }}>
            A study in resilient architecture — not a product, but a framework
            for understanding how data systems behave when everything goes wrong.
          </p>
        </div>

        {/* Context facts */}
        <div className="fact-grid">
          {[
            { num: "65%",   desc: "of Indian farmers use sub-4G connectivity" },
            { num: "~40%",  desc: "of rural data sync attempts fail on first try" },
            { num: "100M+", desc: "farmers in India could benefit from offline-first systems" },
          ].map((f, i) => (
            <div key={i} className="fact-card">
              <div className="fact-number">{f.num}</div>
              <div className="fact-desc">{f.desc}</div>
            </div>
          ))}
        </div>

        <div className="two-col mt-24">
          {/* Problem statement */}
          <div className="card">
            <div className="card-title mb-16">The Problem</div>
            <div style={{ fontSize: "0.85rem", lineHeight: "1.8", color: "var(--text-secondary)" }}>
              <p className="mb-12">
                Most systems assume <strong>stable connectivity and clean data</strong>.
                In rural India — especially states like Punjab, Haryana, and UP —
                this assumption consistently fails.
              </p>
              <p className="mb-12">
                Farmers operate under:
              </p>
              <ul style={{ paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "6px" }}>
                <li>Intermittent 2G/edge connectivity</li>
                <li>Low-end Android devices (1–2 GB RAM)</li>
                <li>Inconsistent or incomplete data entry</li>
                <li>Shared device scenarios (multiple users)</li>
                <li>Power outages mid-operation</li>
              </ul>
            </div>
          </div>

          {/* System design */}
          <div className="card">
            <div className="card-title mb-16">System Design</div>
            <div style={{ fontSize: "0.85rem", lineHeight: "1.8", color: "var(--text-secondary)" }}>
              <p className="mb-12">
                The architecture follows <strong>local-first principles</strong>:
              </p>
              <ul style={{ paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "8px" }}>
                <li>
                  <strong>IndexedDB as primary store</strong> — every write
                  succeeds locally before any network attempt
                </li>
                <li>
                  <strong>Optimistic local writes</strong> — the UI never blocks
                  on network availability
                </li>
                <li>
                  <strong>Per-record sync state</strong> — each record tracks
                  its own lifecycle independently
                </li>
                <li>
                  <strong>Last Write Wins conflict resolution</strong> — simple,
                  predictable, transparent to the user
                </li>
                <li>
                  <strong>Partial sync tolerance</strong> — incomplete sync
                  runs leave the system in a consistent, recoverable state
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Observations */}
        <div className="card mt-20">
          <div className="card-title mb-16">Observations</div>
          <div className="two-col">
            {[
              {
                title: "Failure is not an exception — it's the default",
                desc: "Systems designed for the happy path fail rural users. Designing for failure first produces more reliable systems for everyone.",
              },
              {
                title: "Incomplete data is still valuable data",
                desc: "Blocking record submission on missing fields loses more data than accepting incomplete records and filling gaps later.",
              },
              {
                title: "The sync engine is where resilience lives",
                desc: "A sophisticated local write layer is only as good as the sync strategy. Retry logic, conflict resolution, and partial sync are not optional.",
              },
              {
                title: "Per-record state gives visibility",
                desc: "Tracking sync status per record (not per batch) allows the user and system to understand exactly what succeeded, what failed, and why.",
              },
            ].map((obs, i) => (
              <div
                key={i}
                style={{
                  padding:      "16px",
                  background:   "var(--bg-raised)",
                  borderRadius: "var(--radius-md)",
                  border:       "1px solid var(--border-subtle)",
                }}
              >
                <div style={{ fontWeight: 600, fontSize: "0.88rem", marginBottom: "6px", color: "var(--text-primary)" }}>
                  {obs.title}
                </div>
                <p style={{ fontSize: "0.8rem", lineHeight: "1.6" }}>{obs.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Phase roadmap */}
        <div className="card mt-20">
          <div className="card-title mb-16">Phase Roadmap</div>
          <div className="phase-list">
            {[
              {
                num:    1,
                active: true,
                title:  "Crop Records — Active",
                desc:   "Local-first data entry, IndexedDB storage, sync engine with delay / failure / conflict simulation, per-record status tracking.",
              },
              {
                num:    2,
                active: false,
                title:  "Input Logging",
                desc:   "Fertilizer, water, and pesticide usage linked to crop records. Aggregate reports for a full season's input cost tracking.",
              },
              {
                num:    3,
                active: false,
                title:  "Weather & Advisory",
                desc:   "Cached weather data fetched when online, served offline. Government helpline integration. AI-assisted crop advisory based on local conditions.",
              },
            ].map((phase) => (
              <div key={phase.num} className="phase-item">
                <div className={`phase-num ${phase.active ? "active" : "future"}`}>
                  {phase.num}
                </div>
                <div>
                  <div className="phase-name">{phase.title}</div>
                  <div className="phase-desc">{phase.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tech stack */}
        <div className="card mt-20">
          <div className="card-title mb-12">Tech Stack</div>
          <div
            style={{
              display:             "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
              gap:                 "10px",
            }}
          >
            {[
              { name: "Next.js 14",     role: "Framework" },
              { name: "IndexedDB",      role: "Local Storage" },
              { name: "CSS Variables",  role: "Theming" },
              { name: "IBM Plex Sans",  role: "UI Font" },
              { name: "Literata",       role: "Display Font" },
              { name: "No backend",     role: "Simulated server" },
            ].map((t) => (
              <div
                key={t.name}
                style={{
                  padding:      "12px",
                  background:   "var(--bg-raised)",
                  border:       "1px solid var(--border-subtle)",
                  borderRadius: "var(--radius-md)",
                }}
              >
                <div style={{ fontWeight: 600, fontSize: "0.82rem" }}>{t.name}</div>
                <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "2px" }}>
                  {t.role}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── Page routing ──────────────────────────────────────────────────────────
  function renderPage() {
    switch (activePage) {
      case "home":       return renderHome();
      case "data":       return renderData();
      case "sync":       return renderSync();
      case "simulation": return renderSimulation();
      case "about":      return renderAbout();
      default:           return renderHome();
    }
  }

  // ── App shell ─────────────────────────────────────────────────────────────
  return (
    <>
      <Head>
        <title>RRDS — Resilient Rural Data System</title>
        <meta
          name="description"
          content="A local-first data system for rural environments with unreliable connectivity"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link
          rel="icon"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🌾</text></svg>"
        />
      </Head>

      <div className="app-shell">
        <Navbar
          activePage={activePage}
          onNavigate={setActivePage}
          theme={theme}
          onThemeToggle={toggleTheme}
        />

        <main className="page-content">
          {renderPage()}
        </main>
      </div>
    </>
  );
}
