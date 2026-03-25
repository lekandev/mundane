import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Header from "@/components/layout/Header";
import IssueBoard from "@/components/forge/IssueBoard";
import ForgeStats from "@/components/forge/ForgeStats";
import Button from "@/components/ui/Button";
import Link from "next/link";
import LineCluster from "@/components/ui/LineCluster";

export const metadata = { title: "Forge" };

export default async function ForgePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", user.id)
    .single();

  if (!membership) redirect("/dashboard");

  const { data: issues } = await supabase
    .from("forge_issues")
    .select(`
      id, number, title, status, complexity, confidence,
      pr_number, pr_url, too_complex, created_at,
      repos:forge_repos(full_name)
    `)
    .eq("workspace_id", membership.workspace_id)
    .order("created_at", { ascending: false });

  const { data: repos } = await supabase
    .from("forge_repos")
    .select("id, full_name")
    .eq("workspace_id", membership.workspace_id);

  const hasRepos = repos?.length > 0;

  return (
    <>
      <Header
        title="Forge"
        actions={
          <Link href="/forge/connect">
            <Button size="sm" variant="outlined">+ Connect repo</Button>
          </Link>
        }
      />

      <main className="flex-1 p-6 dot-grid">
        <div className="max-w-[1200px] mx-auto">

          {!hasRepos ? (
            <EmptyState />
          ) : (
            <>
              <ForgeStats issues={issues ?? []} />
              <IssueBoard issues={issues ?? []} />
            </>
          )}

        </div>
      </main>
    </>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="mb-6 opacity-40">
        <LineCluster preset="hero" count={20} color="var(--accent)" className="h-[80px] w-[160px]" />
      </div>
      <h2 className="font-display text-[28px] font-black text-[var(--text-primary)] mb-3">
        No repos connected
      </h2>
      <p className="text-[15px] text-[var(--text-secondary)] mb-8 max-w-[340px]">
        Connect a GitHub repo and Forge will start watching for issues to fix automatically.
      </p>
      <Link href="/forge/connect">
        <Button>Connect a repo</Button>
      </Link>
    </div>
  );
}