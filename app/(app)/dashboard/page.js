import { createClient } from "@/lib/supabase/server";
import Header from "@/components/layout/Header";
import MetricCard from "@/components/ui/MetricCard";
import Link from "next/link";
import LineCluster from "@/components/ui/LineCluster";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Get workspace
  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id, role, workspaces(id, name, plan)")
    .eq("user_id", user.id)
    .single();

  const workspace = membership?.workspaces;
  const workspaceId = workspace?.id;

  // Forge stats
  const { data: issueStats } = await supabase
    .from("forge_issues")
    .select("status")
    .eq("workspace_id", workspaceId);

  const merged   = issueStats?.filter((i) => i.status === "merged").length   ?? 0;
  const prOpen   = issueStats?.filter((i) => i.status === "pr_open").length  ?? 0;
  const active   = issueStats?.filter((i) => ["queued","analyzing","in_progress"].includes(i.status)).length ?? 0;
  const total    = issueStats?.length ?? 0;

  return (
    <>
      <Header title={workspace?.name ?? "Dashboard"} />

      <main className="flex-1 p-6 dot-grid">
        <div className="max-w-[1200px] mx-auto space-y-8">

          {/* Welcome */}
          <div className="animate-fade-up stagger-1">
            <p className="text-[13px] font-mono text-[var(--text-dim)] uppercase tracking-[0.1em] mb-1">
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </p>
            <h2 className="font-display text-[32px] font-black text-[var(--text-primary)] tracking-tight">
              Good {getTimeOfDay()}.
            </h2>
          </div>

          {/* Forge metrics */}
          <section className="animate-fade-up stagger-2">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <LineCluster preset="card" count={8} color="var(--accent)" className="h-[20px] w-[40px]" />
                <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">Forge</h3>
              </div>
              <Link
                href="/forge"
                className="text-[13px] text-[var(--text-secondary)]"
                style={{ transition: "color 150ms var(--ease-out)" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--accent)")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-secondary)")}
              >
                View board →
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard label="Total issues" value={total}  className="animate-fade-up stagger-1" />
              <MetricCard label="Merged PRs"   value={merged} className="animate-fade-up stagger-2" />
              <MetricCard label="PRs open"     value={prOpen} className="animate-fade-up stagger-3" />
              <MetricCard label="In queue"     value={active} className="animate-fade-up stagger-4" />
            </div>
          </section>

          {/* Quick actions */}
          <section className="animate-fade-up stagger-3">
            <h3 className="text-[14px] font-semibold text-[var(--text-primary)] mb-4">Quick actions</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <QuickAction
                href="/forge/connect"
                label="Connect a repo"
                description="Let Forge start watching your GitHub issues."
                accent="var(--accent)"
              />
              <QuickAction
                href="/kin/connect"
                label="Set up Kin"
                description="Add Kin to your family's Telegram group."
                accent="var(--kin-accent)"
              />
              <QuickAction
                href="/settings/billing"
                label={workspace?.plan === "trial" ? "Upgrade plan" : "Manage billing"}
                description={workspace?.plan === "trial" ? "Your trial ends soon. Upgrade to keep going." : "Manage your subscription."}
                accent="var(--text-dim)"
              />
            </div>
          </section>

        </div>
      </main>
    </>
  );
}

function QuickAction({ href, label, description, accent }) {
  return (
    <Link
      href={href}
      className="block p-5 rounded-[8px] group"
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        transition: "border-color 150ms var(--ease-out)",
        textDecoration: "none",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--border-bright)")}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
    >
      <p className="text-[14px] font-semibold text-[var(--text-primary)] mb-1" style={{ color: accent }}>{label}</p>
      <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">{description}</p>
    </Link>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}