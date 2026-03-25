"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Button from "@/components/ui/Button";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });

    if (err) {
      setError(err.message);
      setLoading(false);
      return;
    }

    router.push(next);
    router.refresh();
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: "var(--bg)" }}
    >
      <div className="w-full max-w-[360px]">
        <div className="mb-8 text-center">
          <Link href="/" className="font-display text-[22px] font-black text-[var(--text-primary)] tracking-tight">
            mundane
          </Link>
          <p className="text-[14px] text-[var(--text-secondary)] mt-2">Sign in to your workspace</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-[13px] font-medium text-[var(--text-secondary)] mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
              className="w-full px-3 py-2 rounded-[6px] text-[14px] text-[var(--text-primary)]"
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                outline: "none",
                transition: "border-color 150ms var(--ease-out)",
              }}
              onFocus={(e) => (e.target.style.borderColor = "var(--text-primary)")}
              onBlur={(e)  => (e.target.style.borderColor = "var(--border)")}
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[var(--text-secondary)] mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-[6px] text-[14px] text-[var(--text-primary)]"
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                outline: "none",
                transition: "border-color 150ms var(--ease-out)",
              }}
              onFocus={(e) => (e.target.style.borderColor = "var(--text-primary)")}
              onBlur={(e)  => (e.target.style.borderColor = "var(--border)")}
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="text-[13px] text-[var(--conf-low)]">{error}</p>
          )}

          <Button type="submit" loading={loading} className="w-full mt-2">
            Sign in
          </Button>
        </form>

        <p className="text-center text-[13px] text-[var(--text-secondary)] mt-6">
          No account?{" "}
          <Link href="/signup" style={{ color: "var(--text-primary)" }}>
            Create one free
          </Link>
        </p>
      </div>
    </div>
  );
}