"use client";

import { useState, useEffect } from "react";
import Header from "@/components/layout/Header";
import Button from "@/components/ui/Button";

export default function WorkspaceSettingsPage() {
  const [workspace, setWs] = useState(null);
  const [name, setName]    = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);

  useEffect(() => {
    fetch("/api/workspace").then((r) => r.json()).then((d) => {
      setWs(d.workspaces);
      setName(d.workspaces?.name ?? "");
    });
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/workspace", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <>
      <Header title="Workspace settings" />
      <main className="flex-1 p-6">
        <div className="max-w-[640px] mx-auto">
          <div
            className="p-6 rounded-[8px]"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)] mb-5">General</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-[var(--text-secondary)] mb-1.5">
                  Workspace name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-[6px] text-[14px]"
                  style={{
                    background: "var(--bg)",
                    border: "1px solid var(--border)",
                    outline: "none",
                    color: "var(--text-primary)",
                    transition: "border-color 150ms var(--ease-out)",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "var(--text-primary)")}
                  onBlur={(e)  => (e.target.style.borderColor = "var(--border)")}
                />
              </div>
              <Button type="submit" loading={saving} size="sm">
                {saved ? "Saved ✓" : "Save changes"}
              </Button>
            </form>
          </div>
        </div>
      </main>
    </>
  );
}