"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Button from "@/components/ui/Button";
import Header from "@/components/layout/Header";

const STEPS = ["Family", "Platform", "Test", "Done"];

export default function KinConnectPage() {
  const router = useRouter();
  const [step, setStep]             = useState(0);
  const [familyName, setFamilyName] = useState("");
  const [members, setMembers]       = useState([{ name: "" }]);
  const [platform, setPlatform]     = useState("telegram");
  const [familyId, setFamilyId]     = useState(null);
  const [testMsg, setTestMsg]       = useState("");
  const [testReply, setTestReply]   = useState("");
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState("");

  async function createFamily() {
    setLoading(true);
    setError("");
    const supabase = createClient();
    const { data: membership } = await supabase
      .from("workspace_members")
      .select("workspace_id")
      .eq("user_id", (await supabase.auth.getUser()).data.user.id)
      .single();

    const { data: family, error: err } = await supabase
      .from("kin_families")
      .insert({ workspace_id: membership.workspace_id, name: familyName, platform })
      .select()
      .single();

    if (err) { setError(err.message); setLoading(false); return; }

    // Insert members
    const validMembers = members.filter((m) => m.name.trim());
    if (validMembers.length) {
      await supabase.from("kin_members").insert(
        validMembers.map((m) => ({ family_id: family.id, name: m.name.trim() }))
      );
    }

    setFamilyId(family.id);
    setLoading(false);
    setStep(1);
  }

  async function testConnection() {
    if (!testMsg.trim()) return;
    setLoading(true);
    const res = await fetch("/api/kin/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ familyId, message: testMsg }),
    });
    const { reply } = await res.json();
    setTestReply(reply ?? "No response.");
    setLoading(false);
  }

  return (
    <>
      <Header title="Set up Kin" />
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-[480px]">

          {/* Step indicator */}
          <div className="flex items-center gap-1 mb-10">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-1">
                <div
                  className="flex items-center justify-center w-6 h-6 rounded-full text-[11px] font-mono"
                  style={{
                    background: i <= step ? "var(--kin-accent)" : "var(--surface-alt)",
                    color:      i <= step ? "#fff" : "var(--text-dim)",
                    border:     `1px solid ${i <= step ? "var(--kin-accent)" : "var(--border)"}`,
                    transition: "background-color 200ms var(--ease-out)",
                  }}
                >
                  {i < step ? "✓" : i + 1}
                </div>
                <span
                  className="text-[12px] font-medium"
                  style={{ color: i === step ? "var(--text-primary)" : "var(--text-dim)" }}
                >
                  {s}
                </span>
                {i < STEPS.length - 1 && (
                  <div className="w-6 h-px mx-1" style={{ background: "var(--border)" }} />
                )}
              </div>
            ))}
          </div>

          {/* Step 0: Family */}
          {step === 0 && (
            <div className="space-y-5 animate-fade-up">
              <div>
                <h2 className="font-display text-[24px] font-black text-[var(--text-primary)] mb-1">
                  Name your family
                </h2>
                <p className="text-[14px] text-[var(--text-secondary)]">
                  Kin will use this when talking to your group.
                </p>
              </div>

              <FormField
                label="Family name"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                placeholder="The Smiths"
              />

              <div>
                <p className="text-[13px] font-medium text-[var(--text-secondary)] mb-2">Members</p>
                {members.map((m, i) => (
                  <div key={i} className="flex items-center gap-2 mb-2">
                    <FormField
                      value={m.name}
                      onChange={(e) => {
                        const next = [...members];
                        next[i] = { name: e.target.value };
                        setMembers(next);
                      }}
                      placeholder={`Member ${i + 1}`}
                    />
                    {members.length > 1 && (
                      <button
                        onClick={() => setMembers(members.filter((_, j) => j !== i))}
                        className="text-[var(--text-dim)] flex-shrink-0"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => setMembers([...members, { name: "" }])}
                  className="text-[13px] text-[var(--kin-accent)] mt-1"
                  style={{ background: "none", border: "none", cursor: "pointer" }}
                >
                  + Add member
                </button>
              </div>

              {error && <p className="text-[13px]" style={{ color: "var(--conf-low)" }}>{error}</p>}

              <Button
                onClick={createFamily}
                loading={loading}
                disabled={!familyName.trim()}
                className="w-full"
              >
                Continue
              </Button>
            </div>
          )}

          {/* Step 1: Platform */}
          {step === 1 && (
            <div className="space-y-5 animate-fade-up">
              <div>
                <h2 className="font-display text-[24px] font-black text-[var(--text-primary)] mb-1">
                  Choose a platform
                </h2>
                <p className="text-[14px] text-[var(--text-secondary)]">
                  Where should Kin live?
                </p>
              </div>

              {[
                { id: "telegram", label: "Telegram", desc: "Recommended — free, easy setup", badge: "Recommended" },
                { id: "whatsapp", label: "WhatsApp", desc: "Via Twilio — requires account" },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPlatform(p.id)}
                  className="w-full text-left p-4 rounded-[8px]"
                  style={{
                    background: "var(--surface)",
                    border: `1px solid ${platform === p.id ? "var(--kin-accent)" : "var(--border)"}`,
                    transition: "border-color 150ms var(--ease-out)",
                    cursor: "pointer",
                  }}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[14px] font-medium text-[var(--text-primary)]">{p.label}</span>
                    {p.badge && (
                      <span
                        className="text-[10px] font-mono uppercase tracking-[0.08em] px-1.5 py-0.5 rounded-[3px]"
                        style={{
                          background: "color-mix(in srgb, var(--kin-accent) 12%, transparent)",
                          color: "var(--kin-accent)",
                        }}
                      >
                        {p.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[12px] text-[var(--text-secondary)]">{p.desc}</p>
                </button>
              ))}

              {platform === "telegram" && (
                <div
                  className="p-4 rounded-[8px] space-y-2"
                  style={{ background: "var(--surface-alt)", border: "1px solid var(--border)" }}
                >
                  <p className="text-[13px] font-medium text-[var(--text-primary)]">Setup steps</p>
                  <ol className="space-y-1">
                    {[
                      "Create a Telegram group for your family",
                      `Add @${process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME ?? "your_kin_bot"} to the group`,
                      'Send "Hello Kin" to test the connection',
                    ].map((s, i) => (
                      <li key={i} className="flex gap-2 text-[13px] text-[var(--text-secondary)]">
                        <span className="font-mono text-[var(--text-dim)]">{i + 1}.</span>
                        {s}
                      </li>
                    ))}
                  </ol>
                  <a
                    href={`https://t.me/${process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME ?? "your_kin_bot"}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="outlined" size="sm" className="mt-2">
                      Open Telegram
                    </Button>
                  </a>
                </div>
              )}

              <Button onClick={() => setStep(2)} className="w-full">Continue</Button>
            </div>
          )}

          {/* Step 2: Test */}
          {step === 2 && (
            <div className="space-y-5 animate-fade-up">
              <div>
                <h2 className="font-display text-[24px] font-black text-[var(--text-primary)] mb-1">
                  Test Kin
                </h2>
                <p className="text-[14px] text-[var(--text-secondary)]">
                  Send a test message to make sure Kin is responding.
                </p>
              </div>

              <FormField
                label="Message"
                value={testMsg}
                onChange={(e) => setTestMsg(e.target.value)}
                placeholder="Hello Kin! What can you do?"
              />

              <Button onClick={testConnection} loading={loading} disabled={!testMsg.trim()} variant="outlined" className="w-full">
                Send test message
              </Button>

              {testReply && (
                <div
                  className="p-4 rounded-[8px]"
                  style={{
                    background: "color-mix(in srgb, var(--kin-accent) 8%, transparent)",
                    border: "1px solid color-mix(in srgb, var(--kin-accent) 25%, transparent)",
                    animation: "fadeUp 200ms var(--ease-out) both",
                  }}
                >
                  <p className="text-[12px] font-mono text-[var(--kin-accent)] mb-1">Kin replied:</p>
                  <p className="text-[13px] text-[var(--text-secondary)]">{testReply}</p>
                </div>
              )}

              <Button onClick={() => setStep(3)} className="w-full">
                {testReply ? "Looks good →" : "Skip test →"}
              </Button>
            </div>
          )}

          {/* Step 3: Done */}
          {step === 3 && (
            <div className="space-y-5 text-center animate-fade-up">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center text-[24px] mx-auto"
                style={{ background: "color-mix(in srgb, var(--kin-accent) 12%, transparent)" }}
              >
                ✓
              </div>
              <div>
                <h2 className="font-display text-[24px] font-black text-[var(--text-primary)] mb-2">
                  Kin is ready
                </h2>
                <p className="text-[14px] text-[var(--text-secondary)]">
                  Your family agent is live. Start chatting in your group.
                </p>
              </div>
              <Button onClick={() => router.push("/kin")} className="w-full">
                Go to Kin dashboard
              </Button>
            </div>
          )}

        </div>
      </main>
    </>
  );
}

function FormField({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <div>
      {label && (
        <label className="block text-[13px] font-medium text-[var(--text-secondary)] mb-1.5">
          {label}
        </label>
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-[6px] text-[14px]"
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          outline: "none",
          color: "var(--text-primary)",
          transition: "border-color 150ms var(--ease-out)",
        }}
        onFocus={(e) => (e.target.style.borderColor = "var(--kin-accent)")}
        onBlur={(e)  => (e.target.style.borderColor = "var(--border)")}
      />
    </div>
  );
}