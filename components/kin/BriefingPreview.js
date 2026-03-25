"use client";

import { useState } from "react";

export default function BriefingPreview({ family, briefingText }) {
  const [enabled, setEnabled] = useState(family?.briefing_enabled ?? false);
  const [time, setTime]       = useState(family?.briefing_time?.slice(0, 5) ?? "07:00");
  const [saving, setSaving]   = useState(false);

  async function save() {
    setSaving(true);
    await fetch(`/api/kin/briefing/settings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ familyId: family?.id, enabled, time }),
    });
    setSaving(false);
  }

  return (
    <div className="space-y-4">
      {/* Toggle row */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[14px] font-medium text-[var(--text-primary)]">Morning briefing</p>
          <p className="text-[12px] text-[var(--text-secondary)]">
            Kin sends a daily summary to your group chat
          </p>
        </div>
        <Toggle enabled={enabled} onChange={setEnabled} />
      </div>

      {enabled && (
        <div
          className="space-y-3"
          style={{ animation: "fadeUp 180ms var(--ease-out) both" }}
        >
          {/* Time picker */}
          <div className="flex items-center gap-3">
            <label className="text-[13px] text-[var(--text-secondary)]">Send at</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="px-2 py-1 rounded-[4px] text-[13px] font-mono"
              style={{
                background: "var(--bg)",
                border: "1px solid var(--border)",
                outline: "none",
                color: "var(--text-primary)",
                transition: "border-color 150ms var(--ease-out)",
              }}
              onFocus={(e) => (e.target.style.borderColor = "var(--kin-accent)")}
              onBlur={(e)  => (e.target.style.borderColor = "var(--border)")}
            />
          </div>

          {/* Preview */}
          {briefingText && (
            <div
              className="p-3 rounded-[6px]"
              style={{ background: "var(--surface-alt)", border: "1px solid var(--border)" }}
            >
              <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-[var(--text-dim)] mb-2">
                Preview
              </p>
              <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                {briefingText}
              </p>
            </div>
          )}

          <button
            onClick={save}
            disabled={saving}
            className="text-[12px] font-medium px-3 py-1.5 rounded-[4px]"
            style={{
              background: "var(--kin-accent)",
              color: "#fff",
              border: "none",
              cursor: "pointer",
              opacity: saving ? 0.6 : 1,
              transition: "opacity 150ms var(--ease-out)",
              active: "transform: scale(0.97)",
            }}
          >
            {saving ? "Saving…" : "Save settings"}
          </button>
        </div>
      )}
    </div>
  );
}

function Toggle({ enabled, onChange }) {
  return (
    <button
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      className="relative w-9 h-5 rounded-full cursor-pointer flex-shrink-0"
      style={{
        background: enabled ? "var(--kin-accent)" : "var(--border-bright)",
        border: "none",
        outline: "none",
        transition: "background-color 200ms var(--ease-out)",
      }}
    >
      <span
        className="absolute top-0.5 w-4 h-4 rounded-full bg-white"
        style={{
          left: enabled ? "calc(100% - 18px)" : "2px",
          transition: "left 200ms var(--ease-out)",
          boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
        }}
      />
    </button>
  );
}
