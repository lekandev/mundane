"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Button from "@/components/ui/Button";
import { slugify } from "@/lib/utils";

export default function SignupPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const plan = searchParams.get("plan") || "pro";

  const [email, setEmail]               = useState("");
  const [password, setPassword]         = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();

    // Create auth user
    const { data, error: signUpErr } = await supabase.auth.signUp({ email, password });
    if (signUpErr) { setError(signUpErr.message); setLoading(false); return; }

    // Create workspace
    const slug = slugify(workspaceName) + "-" + Math.random().toString(36).slice(2, 6);
    const { data: ws, error: wsErr } = await supabase
      .from("workspaces")
      .insert({ name: workspaceName, slug, plan: "trial" })
      .select()
      .single();

    if (wsErr) { setError(wsErr.message); setLoading(false); return; }

    // Add user as owner
    await supabase.from("workspace_members").insert({
      workspace_id: ws.id,
      user_id: data.user.id,
      role: "owner",
    });

    router.push("/dashboard");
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
          <p className="text-[14px] text-[var(--text-secondary)] mt-2">
            Create your workspace — 14 days free
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {[
            { label: "Workspace name", value: workspaceName, set: setWorkspaceName, type: "text",     placeholder: "Acme Corp" },
            { label: "Email",          value: email,          set: setEmail,          type: "email",    placeholder: "you@example.com" },
            { label: "Password",       value: password,       set: setPassword,       type: "password", placeholder: "Min. 8 characters" },
          ].map(({ label, value, set, type, placeholder }) => (
            <div key={label}>
              <label className="block text-[13px] font-medium text-[var(--text-secondary)] mb-1.5">
                {label}
              </label>
              <input
                type={type}
                value={value}
                onChange={(e) => set(e.target.value)}
                required
                minLength={type === "password" ? 8 : undefined}
                className="w-full px-3 py-2 rounded-[6px] text-[14px] text-[var(--text-primary)]"
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  outline: "none",
                  transition: "border-color 150ms var(--ease-out)",
                }}
                onFocus={(e) => (e.target.style.borderColor = "var(--text-primary)")}
                onBlur={(e)  => (e.target.style.borderColor = "var(--border)")}
                placeholder={placeholder}
              />
            </div>
          ))}

          {error && <p className="text-[13px] text-[var(--conf-low)]">{error}</p>}

          <Button type="submit" loading={loading} className="w-full mt-2">
            Create workspace
          </Button>
        </form>

        <p className="text-center text-[13px] text-[var(--text-secondary)] mt-6">
          Already have an account?{" "}
          <Link href="/login" style={{ color: "var(--text-primary)" }}>Sign in</Link>
        </p>

        <p className="text-center text-[11px] text-[var(--text-dim)] mt-4 leading-relaxed">
          By creating an account you agree to our{" "}
          <Link href="/terms" style={{ color: "var(--text-secondary)" }}>Terms</Link>
          {" "}and{" "}
          <Link href="/privacy" style={{ color: "var(--text-secondary)" }}>Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
}