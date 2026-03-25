import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Header from "@/components/layout/Header";
import IssueDetail from "@/components/forge/IssueDetail";
import Link from "next/link";

export async function generateMetadata({ params }) {
  return { title: `Issue #${params.id}` };
}

export default async function IssueDetailPage({ params }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", user.id)
    .single();

  const { data: issue } = await supabase
    .from("forge_issues")
    .select(`*, repos:forge_repos(full_name, owner, name, installation_id)`)
    .eq("id", params.id)
    .eq("workspace_id", membership.workspace_id)
    .single();

  if (!issue) notFound();

  const { data: logs } = await supabase
    .from("forge_analysis_logs")
    .select("*")
    .eq("issue_id", issue.id)
    .order("created_at", { ascending: true });

  return (
    <>
      <Header
        title={
          <span className="flex items-center gap-2">
            <Link
              href="/forge"
              className="text-[var(--text-secondary)]"
              style={{ transition: "color 150ms var(--ease-out)" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text-primary)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-secondary)")}
            >
              Forge
            </Link>
            <span className="text-[var(--text-dim)]">/</span>
            <span className="text-[var(--text-primary)]">#{issue.number}</span>
          </span>
        }
      />
      <main className="flex-1 overflow-y-auto">
        <IssueDetail issue={issue} logs={logs ?? []} />
      </main>
    </>
  );
}