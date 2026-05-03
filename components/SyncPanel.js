/**
 * components/SyncPanel.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Sync Engine control panel.
 *
 * Shows:
 *   • A "Sync Now" button that triggers a full sync cycle
 *   • Live progress bar during sync
 *   • Per-record status updates in real time
 *   • A scrollable sync log (like a terminal output)
 *   • Post-sync summary (synced / failed / conflicts)
 *   • "Retry failed records" quick action
 */

import { useState, useRef, useCallback } from "react";
import { runSync, resetFailedToPending }  from "../lib/syncEngine";

function now() {
  return new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  });
}

export default function SyncPanel({ records, simConfig, onSyncComplete }) {
  const [syncing,     setSyncing]     = useState(false);
  const [progress,    setProgress]    = useState({ done: 0, total: 0 });
  const [logEntries,  setLogEntries]  = useState([]);
  const [lastResult,  setLastResult]  = useState(null);

  const logRef = useRef(null);

  // ── Append to log + auto-scroll ───────────────────────────────────────────
  const addLog = useCallback((message, level = "info") => {
    setLogEntries((prev) => {
      const entry = { message, level, time: now() };
      const next  = [...prev.slice(-60), entry]; // keep last 60 entries
      return next;
    });
    // Auto-scroll to bottom
    setTimeout(() => {
      if (logRef.current) {
        logRef.current.scrollTop = logRef.current.scrollHeight;
      }
    }, 30);
  }, []);

  // ── Count pending/failed ──────────────────────────────────────────────────
  const pendingCount = records.filter(
    (r) => r.syncStatus === "pending" || r.syncStatus === "failed"
  ).length;
  const failedCount = records.filter((r) => r.syncStatus === "failed").length;

  // ── Run sync ──────────────────────────────────────────────────────────────
  async function handleSync() {
    if (syncing) return;
    setSyncing(true);
    setLastResult(null);
    setProgress({ done: 0, total: pendingCount });

    addLog("─────────────────────────────────────", "info");

    try {
      await runSync(simConfig, {
        onLog: addLog,
        onRecord: (id, status) => {
          // Increment progress counter on terminal states
          if (status === "synced" || status === "failed") {
            setProgress((p) => ({ ...p, done: p.done + 1 }));
          }
          // Refresh parent so badges update live
          onSyncComplete?.();
        },
        onComplete: (result) => {
          setLastResult(result);
          setSyncing(false);
          // Final refresh
          onSyncComplete?.();
        },
      });
    } catch (err) {
      addLog(`Unexpected error: ${err.message}`, "error");
      setSyncing(false);
    }
  }

  // ── Retry failed ─────────────────────────────────────────────────────────
  async function handleRetryFailed() {
    const n = await resetFailedToPending();
    addLog(`↺ Reset ${n} failed record${n !== 1 ? "s" : ""} → pending`, "warn");
    onSyncComplete?.();
  }

  // ── Progress % ───────────────────────────────────────────────────────────
  const pct = progress.total > 0
    ? Math.min(100, Math.round((progress.done / progress.total) * 100))
    : 0;

  return (
    <div className="card animate-fade-in">
      <div className="card-header">
        <div>
          <div className="card-title"><span>⇄</span> Sync Engine</div>
          <div className="card-subtitle">
            {pendingCount > 0
              ? `${pendingCount} record${pendingCount !== 1 ? "s" : ""} waiting to sync`
              : "All records are synced"}
          </div>
        </div>
        {simConfig.offlineMode && (
          <span className="badge badge-failed">⊘ Offline</span>
        )}
      </div>

      {/* Offline warning */}
      {simConfig.offlineMode && (
        <div className="alert alert-offline mb-16">
          <span className="alert-icon">⊘</span>
          <span>
            Offline mode is active — go to <strong>Simulation</strong> to disable it before syncing.
          </span>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-12 flex-wrap mb-16">
        <button
          className="btn btn-primary flex-1"
          onClick={handleSync}
          disabled={syncing || simConfig.offlineMode}
          style={{ minWidth: "140px" }}
        >
          {syncing ? (
            <><span className="animate-spin" style={{ display: "inline-block" }}>⟳</span> Syncing…</>
          ) : (
            <><span>⇅</span> Sync Now{pendingCount > 0 ? ` (${pendingCount})` : ""}</>
          )}
        </button>

        {failedCount > 0 && !syncing && (
          <button
            className="btn btn-secondary"
            onClick={handleRetryFailed}
          >
            ↺ Retry {failedCount} Failed
          </button>
        )}

        <button
          className="btn btn-ghost btn-sm"
          onClick={() => setLogEntries([])}
          style={{ marginLeft: "auto" }}
        >
          Clear log
        </button>
      </div>

      {/* Progress bar */}
      {syncing && progress.total > 0 && (
        <div className="mb-16 animate-fade-in">
          <div
            className="flex justify-between text-xs text-muted"
            style={{ marginBottom: "6px" }}
          >
            <span>Sync progress</span>
            <span className="font-mono">{pct}%  ({progress.done}/{progress.total})</span>
          </div>
          <div className="progress-bar-wrapper">
            <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      {/* Last result summary */}
      {lastResult && !syncing && (
        <div
          className={`alert mb-16 animate-fade-in ${
            lastResult.blocked
              ? "alert-offline"
              : lastResult.failed > 0
              ? "alert-warning"
              : "alert-info"
          }`}
        >
          <span className="alert-icon">
            {lastResult.blocked ? "⊘" : lastResult.failed > 0 ? "⚠" : "✓"}
          </span>
          <div style={{ fontSize: "0.85rem" }}>
            {lastResult.blocked
              ? "Sync blocked — offline mode prevented any upload."
              : lastResult.nothingToDo
              ? "Nothing to sync — all records are already uploaded."
              : <>
                  <strong>Sync complete.</strong>{" "}
                  {lastResult.synced} synced
                  {lastResult.failed > 0    && `, ${lastResult.failed} failed`}
                  {lastResult.conflicts > 0 && `, ${lastResult.conflicts} conflict${lastResult.conflicts > 1 ? "s" : ""} resolved`}
                </>
            }
          </div>
        </div>
      )}

      {/* Sync log */}
      <div>
        <div
          className="text-xs text-muted"
          style={{
            textTransform:  "uppercase",
            letterSpacing:  "0.08em",
            fontWeight:     600,
            marginBottom:   "8px",
          }}
        >
          Sync Log
        </div>
        <div className="sync-log" ref={logRef}>
          {logEntries.length === 0 ? (
            <span style={{ color: "var(--text-muted)", fontStyle: "italic" }}>
              — No sync activity yet. Press "Sync Now" to start. —
            </span>
          ) : (
            logEntries.map((entry, i) => (
              <div
                key={i}
                className={`sync-log-entry log-${entry.level}`}
              >
                <span className="log-time">[{entry.time}]</span>
                <span>{entry.message}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Active config summary */}
      <div
        className="text-xs text-muted"
        style={{
          marginTop:    "12px",
          padding:      "10px 12px",
          background:   "var(--bg-raised)",
          borderRadius: "var(--radius-sm)",
          border:       "1px solid var(--border-subtle)",
          lineHeight:   "1.6",
          fontFamily:   "var(--font-mono)",
        }}
      >
        Active config:{" "}
        delay={simConfig.networkDelay / 1000}s{" · "}
        failures={(simConfig.randomFailure ? "ON" : "off")}{" · "}
        partial={(simConfig.partialSync ? "ON" : "off")}{" · "}
        conflicts={(simConfig.simulateConflicts ? "ON" : "off")}{" · "}
        offline={(simConfig.offlineMode ? "ON" : "off")}
      </div>
    </div>
  );
}
