/**
 * components/DataForm.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Crop data entry form — Phase 1.
 *
 * Key design decisions:
 *   • Only cropName has a visual required indicator, but we don't hard-block
 *     on it. Resilience means accepting incomplete data rather than refusing it.
 *   • The form saves directly to IndexedDB on submit — no network call.
 *   • Auto-populates today's date but allows manual override.
 *   • Autocomplete for common crops reduces friction on mobile keyboards.
 */

import { useState, useRef } from "react";
import { saveCropRecord } from "../lib/storage";

const CROP_SUGGESTIONS = [
  "Wheat", "Rice", "Maize", "Bajra", "Jowar",
  "Cotton", "Sugarcane", "Groundnut", "Mustard",
  "Soybean", "Barley", "Sunflower", "Potato",
  "Tomato", "Onion", "Chickpea", "Lentil",
  "Turmeric", "Ginger", "Chilli",
];

const EMPTY_FORM = {
  cropName:    "",
  yieldAmount: "",
  location:    "",
  notes:       "",
  date:        new Date().toISOString().slice(0, 10),
};

export default function DataForm({ onSaved }) {
  const [form,         setForm]         = useState({ ...EMPTY_FORM });
  const [saving,       setSaving]       = useState(false);
  const [saved,        setSaved]        = useState(false);
  const [suggestions,  setSuggestions]  = useState([]);
  const suggestRef = useRef(null);

  // ── Field change handler ──────────────────────────────────────────────────
  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setSaved(false);

    if (name === "cropName") {
      const q = value.toLowerCase();
      setSuggestions(
        q.length > 0
          ? CROP_SUGGESTIONS.filter((c) => c.toLowerCase().startsWith(q)).slice(0, 6)
          : []
      );
    }
  }

  function selectSuggestion(crop) {
    setForm((prev) => ({ ...prev, cropName: crop }));
    setSuggestions([]);
  }

  // ── Submit ────────────────────────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const record = await saveCropRecord({ ...form });
      setSaved(true);
      setForm({ ...EMPTY_FORM });
      setSuggestions([]);
      // Notify parent to refresh record list
      onSaved?.(record);
      // Auto-clear success flag
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error("[DataForm] Save error:", err);
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    setForm({ ...EMPTY_FORM });
    setSuggestions([]);
    setSaved(false);
  }

  return (
    <div className="card animate-fade-in">
      <div className="card-header">
        <div>
          <div className="card-title">
            <span>✎</span> New Crop Record
          </div>
          <div className="card-subtitle">
            Data is saved locally first — works even without internet
          </div>
        </div>
        {/* Phase indicator */}
        <span
          className="badge badge-synced"
          style={{ fontSize: "0.65rem", letterSpacing: "0.1em" }}
        >
          Phase 1 · Active
        </span>
      </div>

      {/* Success banner */}
      {saved && (
        <div className="alert alert-info mb-16 animate-fade-in">
          <span className="alert-icon">✓</span>
          <span>Record saved locally — marked as <strong>pending sync</strong>. Head to the Sync page to upload.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} onReset={handleReset} noValidate>
        <div className="flex flex-col gap-16">

          {/* Crop Name + autocomplete */}
          <div className="form-group" style={{ position: "relative" }}>
            <label className="form-label form-label-required">Crop Name</label>
            <input
              type="text"
              name="cropName"
              className="form-input"
              placeholder="e.g. Wheat, Rice, Cotton…"
              value={form.cropName}
              onChange={handleChange}
              onBlur={() => setTimeout(() => setSuggestions([]), 150)}
              autoComplete="off"
            />
            {suggestions.length > 0 && (
              <div
                ref={suggestRef}
                style={{
                  position:   "absolute",
                  top:        "100%",
                  left:       0,
                  right:      0,
                  background: "var(--bg-card)",
                  border:     "1px solid var(--border-strong)",
                  borderRadius: "var(--radius-md)",
                  marginTop:  "4px",
                  zIndex:     50,
                  boxShadow:  "var(--shadow-md)",
                  overflow:   "hidden",
                }}
              >
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onMouseDown={() => selectSuggestion(s)}
                    style={{
                      display:     "block",
                      width:       "100%",
                      textAlign:   "left",
                      padding:     "10px 14px",
                      background:  "none",
                      border:      "none",
                      cursor:      "pointer",
                      fontSize:    "0.875rem",
                      color:       "var(--text-primary)",
                      fontFamily:  "var(--font-ui)",
                      transition:  "background 0.12s",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-card-hover)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "none"; }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <p className="form-hint">
              Required — all other fields are optional
            </p>
          </div>

          {/* Yield + Location row */}
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Yield (kg/acre)</label>
              <input
                type="number"
                name="yieldAmount"
                className="form-input"
                placeholder="Optional"
                value={form.yieldAmount}
                onChange={handleChange}
                min="0"
                step="0.1"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Location / Village</label>
              <input
                type="text"
                name="location"
                className="form-input"
                placeholder="Optional"
                value={form.location}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Date */}
          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              type="date"
              name="date"
              className="form-input"
              value={form.date}
              onChange={handleChange}
            />
          </div>

          {/* Notes */}
          <div className="form-group">
            <label className="form-label">Notes / Observations</label>
            <textarea
              name="notes"
              className="form-textarea form-input"
              placeholder="Any partial or incomplete observations are fine — enter what you have…"
              value={form.notes}
              onChange={handleChange}
              rows={3}
            />
            <p className="form-hint">
              Incomplete data is acceptable — the system is designed to handle it
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-12 items-center flex-wrap">
            <button
              type="submit"
              className="btn btn-primary flex-1"
              disabled={saving}
              style={{ minWidth: "140px" }}
            >
              {saving ? (
                <><span className="animate-spin" style={{ display: "inline-block" }}>⟳</span> Saving…</>
              ) : (
                <><span>＋</span> Save Record</>
              )}
            </button>
            <button type="reset" className="btn btn-ghost btn-sm">
              Clear
            </button>
          </div>

        </div>
      </form>
    </div>
  );
}
