import { NextResponse } from "next/server";
import crypto from "crypto";
import { createServiceClient } from "@/lib/supabase/server";
import { analyzeIssue } from "@/lib/forge/analyzer";
import { solveIssue } from "@/lib/forge/solver";

function verifySignature(body, signature) {
  const hmac = crypto.createHmac("sha256", process.env.GITHUB_APP_WEBHOOK_SECRET);
  const digest = "sha256=" + hmac.update(body).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature));
}

export async function POST(request) {
  const body      = await request.text();
  const signature = request.headers.get("x-hub-signature-256") ?? "";
  const event     = request.headers.get("x-github-event");

  if (!verifySignature(body, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const payload = JSON.parse(body);
  const supabase = createServiceClient();

  // Handle installation
  if (event === "installation" || event === "installation_repositories") {
    const installation = payload.installation;
    const repos = payload.repositories_added ?? payload.repositories ?? [];

    for (const repo of repos) {
      // Find workspace by installation ID stored during OAuth
      // For now, store the repo mapping
      await supabase.from("forge_repos").upsert({
        github_repo_id:  repo.id,
        owner:           repo.full_name.split("/")[0],
        name:            repo.full_name.split("/")[1],
        full_name:       repo.full_name,
        installation_id: installation.id,
        description:     repo.description ?? "",
        // workspace_id must be linked via GitHub OAuth callback
      }, { onConflict: "github_repo_id", ignoreDuplicates: false });
    }
    return NextResponse.json({ ok: true });
  }

  // Handle issue opened
  if (event === "issues" && payload.action === "opened") {
    const gh_issue  = payload.issue;
    const gh_repo   = payload.repository;

    // Find the repo record
    const { data: repo } = await supabase
      .from("forge_repos")
      .select("id, workspace_id, installation_id, description")
      .eq("github_repo_id", gh_repo.id)
      .single();

    if (!repo?.workspace_id) {
      // Repo not yet linked to a workspace — skip
      return NextResponse.json({ ok: true });
    }

    // Insert issue
    const { data: issue } = await supabase
      .from("forge_issues")
      .insert({
        workspace_id:       repo.workspace_id,
        repo_id:            repo.id,
        github_issue_id:    gh_issue.id,
        number:             gh_issue.number,
        title:              gh_issue.title,
        body:               gh_issue.body,
        state:              gh_issue.state,
        status:             "queued",
        github_created_at:  gh_issue.created_at,
      })
      .select()
      .single();

    if (!issue) return NextResponse.json({ ok: true });

    // Analyze async (fire and forget — background task)
    (async () => {
      try {
        const analysis = await analyzeIssue({
          issueId:         issue.id,
          title:           gh_issue.title,
          body:            gh_issue.body,
          repoDescription: repo.description,
        });

        if (analysis.too_complex || analysis.confidence === "low") return;

        await solveIssue({
          issueId:        issue.id,
          title:          gh_issue.title,
          body:           gh_issue.body,
          comments:       [],
          estimatedFiles: analysis.estimated_files ?? [],
          installationId: repo.installation_id,
          owner:          gh_repo.owner.login,
          repo:           gh_repo.name,
          issueNumber:    gh_issue.number,
        });
      } catch (err) {
        console.error("[Forge webhook] error:", err);
      }
    })();

    return NextResponse.json({ ok: true });
  }

  // PR merged — update issue status
  if (event === "pull_request" && payload.action === "closed" && payload.pull_request.merged) {
    const prNumber = payload.pull_request.number;
    await supabase
      .from("forge_issues")
      .update({ status: "merged" })
      .eq("pr_number", prNumber);
  }

  return NextResponse.json({ ok: true });
}