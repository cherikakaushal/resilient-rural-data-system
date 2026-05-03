/**
 * components/SimulationControls.js
 * ─────────────────────────────────────────────────────────────────────────────
 * The Failure Simulation Panel.
 *
 * This is where the "system study" happens. Users (or researchers) can dial up
 * various failure conditions and observe how the system reacts.
 *
 * Each control maps directly to a parameter consumed by syncEngine.runSync().
 *
 * Controls:
 *   1. Offline Mode Toggle      → blocks all sync attempts
 *   2. Network Delay Slider     → adds artificial latency (0–5 s)
 *   3. Random Failure Toggle    → ~40 % of records fail mid-sync
 *   4. Partial Sync Toggle      → only first 50 % of records are attempted
 *   5. Conflict Simulation      → 30 % of records encounter a server conflict
 */

export default function SimulationControls({ config, onChange }) {
  function update(key, value) {
    onChange({ ...config, [key]: value });
  }

  const delaySeconds = (config.networkDelay / 1000).toFixed(1);

  return (
    <div className="card animate-fade-in">
      <div className="card-header">
        <div>
          <div className="card-title"><span>⚙</span> Failure Simulation</div>
          <div className="card-subtitle">
            Adjust these controls to simulate real-world failure conditions
          </div>
        </div>
      </div>

      {/* Offline mode warning */}
      {config.offlineMode && (
        <div className="alert alert-offline mb-16">
          <span className="alert-icon">⊘</span>
          <div>
            <strong>Offline mode is ON</strong>
            <br />
            All sync attempts will be blocked. Data will queue in IndexedDB.
          </div>
        </div>
      )}

      <div className="flex flex-col gap-24">

        {/* ── 1. Offline Mode ───────────────────────────────────────────────── */}
        <div>
          <label className="toggle-wrapper">
            <span className="toggle-switch">
              <input
                type="checkbox"
                checked={config.offlineMode}
                onChange={(e) => update("offlineMode", e.target.checked)}
              />
              <span className="toggle-track" />
              <span className="toggle-thumb" />
            </span>
            <div>
              <div className="toggle-label-text">⊘ Offline Mode</div>
              <div className="toggle-label-sub">
                Simulates no internet — sync is blocked entirely
              </div>
            </div>
          </label>
        </div>

        <hr className="divider" style={{ margin: 0 }} />

        {/* ── 2. Network Delay ──────────────────────────────────────────────── */}
        <div className="range-wrapper">
          <div className="range-header">
            <div>
              <div className="toggle-label-text">⧗ Network Delay</div>
              <div className="toggle-label-sub">
                Simulates slow / intermittent rural connection
              </div>
            </div>
            <span
              className="range-value"
              style={{
                color:
                  config.networkDelay > 3000
                    ? "var(--color-failed)"
                    : config.networkDelay > 1500
                    ? "var(--color-pending)"
                    : "var(--color-synced)",
              }}
            >
              {delaySeconds} s
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={5000}
            step={100}
            value={config.networkDelay}
            onChange={(e) => update("networkDelay", Number(e.target.value))}
            disabled={config.offlineMode}
          />
          <div
            className="flex justify-between text-xs text-muted"
            style={{ marginTop: "4px" }}
          >
            <span>0 s (instant)</span>
            <span>2.5 s (slow)</span>
            <span>5 s (very slow)</span>
          </div>
        </div>

        <hr className="divider" style={{ margin: 0 }} />

        {/* ── 3. Random Failure ─────────────────────────────────────────────── */}
        <label className="toggle-wrapper">
          <span className="toggle-switch">
            <input
              type="checkbox"
              checked={config.randomFailure}
              onChange={(e) => update("randomFailure", e.target.checked)}
              disabled={config.offlineMode}
            />
            <span className="toggle-track" />
            <span className="toggle-thumb" />
          </span>
          <div>
            <div className="toggle-label-text">⚡ Random Failure</div>
            <div className="toggle-label-sub">
              ~40 % of records fail during sync — simulates dropped connections
            </div>
          </div>
        </label>

        <hr className="divider" style={{ margin: 0 }} />

        {/* ── 4. Partial Sync ───────────────────────────────────────────────── */}
        <label className="toggle-wrapper">
          <span className="toggle-switch">
            <input
              type="checkbox"
              checked={config.partialSync}
              onChange={(e) => update("partialSync", e.target.checked)}
              disabled={config.offlineMode}
            />
            <span className="toggle-track" />
            <span className="toggle-thumb" />
          </span>
          <div>
            <div className="toggle-label-text">½ Partial Sync</div>
            <div className="toggle-label-sub">
              Only the first 50 % of pending records are attempted per sync run
            </div>
          </div>
        </label>

        <hr className="divider" style={{ margin: 0 }} />

        {/* ── 5. Conflict Simulation ────────────────────────────────────────── */}
        <label className="toggle-wrapper">
          <span className="toggle-switch">
            <input
              type="checkbox"
              checked={config.simulateConflicts}
              onChange={(e) => update("simulateConflicts", e.target.checked)}
              disabled={config.offlineMode}
            />
            <span className="toggle-track" />
            <span className="toggle-thumb" />
          </span>
          <div>
            <div className="toggle-label-text">⇄ Simulate Conflicts</div>
            <div className="toggle-label-sub">
              30 % of records will have a diverged server version — resolved
              automatically via Last Write Wins
            </div>
          </div>
        </label>

        {/* Explainer */}
        <div
          className="alert alert-info"
          style={{ marginTop: "0" }}
        >
          <span className="alert-icon">ℹ</span>
          <div style={{ fontSize: "0.8rem", lineHeight: "1.6" }}>
            <strong>How to study failures:</strong> Enable conditions above,
            add some crop records in <em>Data</em>, then trigger a sync in{" "}
            <em>Sync</em> and observe the log and per-record status badges.
          </div>
        </div>

      </div>
    </div>
  );
}
