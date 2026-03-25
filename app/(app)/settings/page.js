"use client";

import { useState, useEffect } from "react";
import Header from "@/components/layout/Header";
import Button from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";

export default function SettingsPage() {
  const [user, setUser]         = useState(null);
  const [workspace, setWs]      = useState(null);
  const [email, setEmail]       = useState("");
  const [saving, setSaving]     = useState(false);
  const [saved, setSaved]       = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setEmail(user?.email ?? "");
    });
    fetch("/api/workspace").then((r) => r.json()).then((d) => setWs(d.workspaces));
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    const supabase = createClient();
    await supabase.auth.updateUser({ email });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <>
      <Header title="Settings" />
      <main className="flex-1 p-6">
        <div className="max-w-[640px] mx-auto space-y-8">

          <Section title="Profile">
            <form onSubmit={handleSave} className="space-y-4">
              <Field label="Email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
              <Button type="submit" loading={saving} size="sm">
                {saved ? "Saved ✓" : "Save changes"}
              </Button>
            </form>
          </Section>

          <Section title="Workspace">
            <div className="space-y-3">
              <Detail label="Name" value={workspace?.name ?? "—"} />
              <Detail label="Plan" value={workspace?.plan ?? "—"} />
              <Detail label="Slug" value={workspace?.slug ?? "—"} mono />
            </div>
          </Section>

        </div>
      </main>
    </>
  );
}

function Section({ title, children }) {
  return (
    <div
      className="p-6 rounded-[8px]"
      style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
    >
      <h2 className="text-[15px] font-semibold text-[var(--text-primary)] mb-5">{title}</h2>
      {children}
    </div>
  );
}

function Field({ label, value, onChange, type = "text" }) {
  return (
    <div>
      <label className="block text-[13px] font-medium text-[var(--text-secondary)] mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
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
  );
}

function Detail({ label, value, mono }) {
  return (
    <div className="flex items-center justify-between py-2" style={{ borderBottom: "1px solid var(--border)" }}>
      <span className="text-[13px] text-[var(--text-secondary)]">{label}</span>
      <span
        className={`text-[13px] ${mono ? "font-mono" : "font-medium"} text-[var(--text-primary)]`}
      >
        {value}
      </span>
    </div>
  );
}