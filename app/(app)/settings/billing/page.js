"use client";

import { useState, useEffect } from "react";
import Header from "@/components/layout/Header";
import Button from "@/components/ui/Button";

export default function BillingPage() {
  const [workspace, setWs]     = useState(null);
  const [loading, setLoading]  = useState(false);

  useEffect(() => {
    fetch("/api/workspace").then((r) => r.json()).then((d) => setWs(d.workspaces));
  }, []);

  async function handleUpgrade(plan) {
    setLoading(true);
    const res = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const { url } = await res.json();
    if (url) window.location.href = url;
    setLoading(false);
  }

  const isPro  = workspace?.plan === "pro";
  const isTeam = workspace?.plan === "team";
  const isTrial = !isPro && !isTeam;

  return (
    <>
      <Header title="Billing" />
      <main className="flex-1 p-6">
        <div className="max-w-[640px] mx-auto space-y-6">

          {/* Current plan */}
          <div
            className="p-6 rounded-[8px]"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)] mb-4">Current plan</h2>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[22px] font-bold text-[var(--text-primary)] capitalize">
                  {workspace?.plan ?? "…"}
                </p>
                {isTrial && (
                  <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
                    Trial — upgrade to keep your workspace active
                  </p>
                )}
              </div>
              {isTrial && (
                <span
                  className="text-[11px] font-mono uppercase tracking-[0.08em] px-2 py-0.5 rounded-[4px]"
                  style={{
                    color: "var(--conf-medium)",
                    background: "color-mix(in srgb, var(--conf-medium) 12%, transparent)",
                    border: "1px solid color-mix(in srgb, var(--conf-medium) 30%, transparent)",
                  }}
                >
                  Trial
                </span>
              )}
            </div>
          </div>

          {/* Upgrade options */}
          {!isTeam && (
            <div className="grid md:grid-cols-2 gap-4">
              {!isPro && (
                <PlanCard
                  name="Pro"
                  price="$29/mo"
                  features={["1 repo", "100 issues/mo", "1 Kin group"]}
                  onUpgrade={() => handleUpgrade("pro")}
                  loading={loading}
                />
              )}
              <PlanCard
                name="Team"
                price="$79/mo"
                features={["Unlimited repos", "Unlimited issues", "Unlimited Kin groups"]}
                onUpgrade={() => handleUpgrade("team")}
                loading={loading}
                highlighted
              />
            </div>
          )}

          {(isPro || isTeam) && (
            <p className="text-[13px] text-[var(--text-secondary)]">
              To manage or cancel your subscription, contact{" "}
              <a href="mailto:billing@mundane.so" style={{ color: "var(--text-primary)" }}>
                billing@mundane.so
              </a>.
            </p>
          )}

        </div>
      </main>
    </>
  );
}

function PlanCard({ name, price, features, onUpgrade, loading, highlighted }) {
  return (
    <div
      className="p-5 rounded-[8px]"
      style={{
        background: highlighted ? "var(--text-primary)" : "var(--surface)",
        border: `1px solid ${highlighted ? "var(--text-primary)" : "var(--border)"}`,
      }}
    >
      <p
        className="text-[18px] font-bold mb-0.5"
        style={{ color: highlighted ? "#fff" : "var(--text-primary)" }}
      >
        {name}
      </p>
      <p
        className="text-[13px] mb-4"
        style={{ color: highlighted ? "rgba(255,255,255,0.6)" : "var(--text-secondary)" }}
      >
        {price}
      </p>
      <ul className="space-y-1.5 mb-5">
        {features.map((f) => (
          <li
            key={f}
            className="text-[13px]"
            style={{ color: highlighted ? "rgba(255,255,255,0.8)" : "var(--text-secondary)" }}
          >
            · {f}
          </li>
        ))}
      </ul>
      <Button
        variant={highlighted ? "accent" : "outlined"}
        size="sm"
        className="w-full"
        loading={loading}
        onClick={onUpgrade}
      >
        Upgrade to {name}
      </Button>
    </div>
  );
}