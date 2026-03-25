import { completeJSON } from "@/lib/ai";
import { SOLVER_SYSTEM, solverPrompt } from "./prompts";
import {
  getFileContent,
  getDefaultBranchSha,
  createBranch,
  commitFiles,
  openPullRequest,
} from "./github";
import { createServiceClient } from "@/lib/supabase/server";

/**
 * Attempt to solve a GitHub issue and open a PR.
 * Returns the PR data or throws.
 */
export async function solveIssue({
  issueId,
  title,
  body,
  comments,
  estimatedFiles,
  installationId,
  owner,
  repo,
  issueNumber,
}) {
  const supabase = createServiceClient();

  const log = async (step, content, metadata) => {
    await supabase.from("forge_analysis_logs").insert({
      issue_id: issueId,
      step,
      content,
      metadata,
    });
  };

  await log("solving_started", "Fetching relevant files…");

  // Fetch file contents
  const files = [];
  for (const path of estimatedFiles.slice(0, 8)) {
    try {
      const content = await getFileContent({ installationId, owner, repo, path });
      files.push({ path, content });
    } catch {
      // File might not exist exactly as estimated — skip
    }
  }

  if (!files.length) {
    await log("solving_error", "Could not fetch any of the estimated files.");
    await supabase.from("forge_issues").update({ status: "skipped" }).eq("id", issueId);
    return null;
  }

  await log("solving_files_loaded", `Loaded ${files.length} file(s): ${files.map((f) => f.path).join(", ")}`);

  // Generate solution
  let solution;
  try {
    solution = await completeJSON(
      SOLVER_SYSTEM,
      solverPrompt({ title, body, comments, files }),
      { temperature: 0.2, maxTokens: 6000 }
    );
  } catch (err) {
    await log("solving_error", err.message);
    throw err;
  }

  await log("solution_generated", solution.explanation, { confidence: solution.confidence });

  if (solution.confidence === "low") {
    await log("solving_skipped", `Low confidence: ${solution.confidence_reason}`);
    await supabase.from("forge_issues").update({ status: "skipped", solution }).eq("id", issueId);
    return null;
  }

  // Create branch and commit changes
  const branchName = `forge/fix-issue-${issueNumber}`;
  const { sha, defaultBranch } = await getDefaultBranchSha({ installationId, owner, repo });

  await createBranch({ installationId, owner, repo, branch: branchName, fromSha: sha });
  await log("branch_created", `Created branch: ${branchName}`);

  const changedFiles = solution.changes.map((c) => ({ path: c.path, content: c.updated }));
  await commitFiles({
    installationId,
    owner,
    repo,
    branch: branchName,
    message: `fix: ${title} (closes #${issueNumber})\n\nAutomatic fix by Mundane Forge.`,
    files: changedFiles,
  });
  await log("changes_committed", `Committed ${changedFiles.length} file(s)`);

  // Open PR
  const prBody = `## Summary\n${solution.explanation}\n\n## Changes\n${solution.changes.map((c) => `- **${c.path}**: ${c.reason}`).join("\n")}\n\n## How to test\n${solution.how_to_test}\n\n## Scope\n${solution.what_i_didnt_touch}\n\n---\n_Opened automatically by [Mundane Forge](https://mundane.so). Confidence: ${solution.confidence} — ${solution.confidence_reason}_`;

  const pr = await openPullRequest({
    installationId,
    owner,
    repo,
    title: `fix: ${title}`,
    body: prBody,
    head: branchName,
    base: defaultBranch,
  });

  await supabase.from("forge_issues").update({
    status: "pr_open",
    pr_number: pr.number,
    pr_url: pr.html_url,
    solution,
  }).eq("id", issueId);

  await log("pr_opened", `PR #${pr.number} opened: ${pr.html_url}`, { pr_number: pr.number });

  return pr;
}
