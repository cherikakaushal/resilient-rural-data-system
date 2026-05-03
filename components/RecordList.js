/**
 * components/RecordList.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Displays all locally-stored crop records with their sync status.
 * Supports filtering by status.
 *
 * Each record's status reflects where it is in the sync state machine:
 *   pending → syncing → synced | failed
 *
 * Records with conflictFlag are visually differentiated to surface the
 * fact that a conflict was detected and auto-resolved.
 */

import { useState } from "react";
import { deleteCropRecord } from "../lib/storage";

const STATUS_FILTER_OPTIONS = [
  { value: "all",     label: "All" },
  { value: "pending", label: "Pending" },
  { value: "syncing", label: "Syncing" },
  { value: "synced",  label: "Synced" },
  { value: "failed",  label: "Failed" },
];

const STATUS_META = {
  pending: { badge: "badge-pending", label: "Pending",  icon: "○" },
  syncing: { badge: "badge-syncing", label: "Syncing",  icon: "⟳" },
  synced:  { badge: "badge-synced",  label: "Synced",   icon: "✓" },
  failed:  { badge: "badge-failed",  label: "Failed",   icon: "✗" },
};

function formatDate(str) {
  if (!str) return "—";
  try {
    return new Date(str + "T00:00:00").toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
    });
  } catch {
    return str;
  }
}

function formatTime(ts) {
  if (!ts) return "";
  return new Date(ts).toLocaleTimeString("en-IN", {
    hour: "2-digit", minute: "2-digit", hour12: true,
  });
}

// ── Single Record Row ─────────────────────────────────────────────────────────
function RecordRow({ record, onDeleted }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting,      setDeleting]      = useState(false);

  const meta = STATUS_META[record.syncStatus] || STATUS_META.pending;

  async function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setDeleting(true);
    try {
      await deleteCropRecord(record.id);
      onDeleted?.(record.id);
    } catch (err) {
      console.error("[RecordList] Delete error:", err);
      setDeleting(false);
    }
  }

  return (
    <div
      className={`record-item animate-fade-in ${record.conflictFlag ? "has-conflict" : ""}`}
    >
      {/* Main content */}
      <div>
        <div className="flex items-center gap-8 flex-wrap">
          <span className="record-name">
            {record.cropName || <em style={{ color: "var(--text-muted)" }}>Unnamed crop</em>}
          </span>
          <span className={`badge ${meta.badge}`}>
            <span
              className={`badge-dot ${record.syncStatus === "syncing" ? "animate-spin" : ""}`}
              style={{
                display: "inline-block",
                ...(record.syncStatus === "syncing" ? { background: "none" } : {}),
              }}
            >
              {record.syncStatus === "syncing" ? "⟳" : ""}
            </span>
            {record.syncStatus !== "syncing" && <span className="badge-dot" />}
            {meta.label}
          </span>
          {record.conflictFlag && (
            <span className="badge badge-conflict">⚠ Conflict resolved</span>
          )}
        </div>

        <div className="record-meta">
          {record.yieldAmount && (
            <span className="record-meta-item">
              <span>📊</span> {record.yieldAmount} kg/acre
            </span>
          )}
          {record.location && (
            <span className="record-meta-item">
              <span>📍</span> {record.location}
            </span>
          )}
          <span className="record-meta-item">
            <span>📅</span> {formatDate(record.date)}
          </span>
          <span className="record-meta-item font-mono" style={{ fontSize: "0.72rem" }}>
            v{record.version}
          </span>
        </div>

        {record.notes && (
          <p
            style={{
              fontSize:   "0.78rem",
              color:      "var(--text-muted)",
              marginTop:  "6px",
              fontStyle:  "italic",
              lineHeight: "1.5",
            }}
          >
            {record.notes.length > 120 ? record.notes.slice(0, 120) + "…" : record.notes}
          </p>
        )}

        {record.conflictFlag && (
          <div className="conflict-banner" style={{ marginTop: "8px", padding: "8px 12px" }}>
            <span>⚠</span>
            <span>
              Conflict auto-resolved via <strong>{record.resolvedWith || "last-write-wins"}</strong>
              {record.conflictResolvedAt && ` at ${formatTime(record.conflictResolvedAt)}`}
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-8 items-center">
        {confirmDelete ? (
          <>
            <button
              className="btn btn-danger btn-sm"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "…" : "Confirm"}
            </button>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setConfirmDelete(false)}
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            className="btn btn-ghost btn-sm"
            onClick={handleDelete}
            title="Delete record"
            style={{ color: "var(--text-muted)" }}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function RecordList({ records, onRefresh }) {
  const [filter, setFilter] = useState("all");

  const counts = {
    all:     records.length,
    pending: records.filter((r) => r.syncStatus === "pending").length,
    syncing: records.filter((r) => r.syncStatus === "syncing").length,
    synced:  records.filter((r) => r.syncStatus === "synced").length,
    failed:  records.filter((r) => r.syncStatus === "failed").length,
  };

  const filtered = filter === "all"
    ? records
    : records.filter((r) => r.syncStatus === filter);

  return (
    <div>
      {/* Filter tabs */}
      <div
        className="flex gap-4 flex-wrap mb-16"
        style={{
          background:    "var(--bg-raised)",
          border:        "1px solid var(--border-subtle)",
          borderRadius:  "var(--radius-md)",
          padding:       "6px",
        }}
      >
        {STATUS_FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            className={`btn btn-sm flex-1 ${filter === opt.value ? "btn-primary" : "btn-ghost"}`}
            onClick={() => setFilter(opt.value)}
            style={{ minWidth: "60px" }}
          >
            {opt.label}
            {counts[opt.value] > 0 && (
              <span
                style={{
                  fontSize:         "0.68rem",
                  fontWeight:       "700",
                  background:       filter === opt.value ? "rgba(255,255,255,0.2)" : "var(--bg-card)",
                  borderRadius:     "100px",
                  padding:          "1px 6px",
                  marginLeft:       "2px",
                }}
              >
                {counts[opt.value]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Records */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            {filter === "all" ? "🌱" : "○"}
          </div>
          <div className="empty-state-title">
            {filter === "all"
              ? "No records yet"
              : `No ${filter} records`}
          </div>
          <p style={{ fontSize: "0.85rem" }}>
            {filter === "all"
              ? "Go to Data → add your first crop record"
              : "Records with this status will appear here"}
          </p>
        </div>
      ) : (
        <div className="record-list stagger">
          {filtered.map((record) => (
            <RecordRow
              key={record.id}
              record={record}
              onDeleted={onRefresh}
            />
          ))}
        </div>
      )}

      {/* Refresh link */}
      {records.length > 0 && (
        <div style={{ textAlign: "center", marginTop: "16px" }}>
          <button
            className="btn btn-ghost btn-sm text-muted"
            onClick={onRefresh}
          >
            ↻ Refresh list
          </button>
        </div>
      )}
    </div>
  );
}
