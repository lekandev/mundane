import { completeJSON } from "@/lib/ai";
import { ANALYZER_SYSTEM, analyzerPrompt } from "./prompts";
import { createServiceClient } from "@/lib/supabase/server";

/**
 * Analyze a GitHub issue for complexity and AI solvability.
 * Stores analysis in Supabase and returns the result.
 */
export async function analyzeIssue({ issueId, title, body, repoDescription }) {
  const supabase = createServiceClient();

  // Log: starting analysis
  await supabase.from("forge_analysis_logs").insert({
    issue_id: issueId,
    step: "analysis_started",
    content: "Assessing issue complexity and confidence…",
  });

  await supabase
    .from("forge_issues")
    .update({ status: "analyzing" })
    .eq("id", issueId);

  let analysis;
  try {
    analysis = await completeJSON(
      ANALYZER_SYSTEM,
      analyzerPrompt({ title, body, repoDescription }),
      { temperature: 0.2 }
    );
  } catch (err) {
    await supabase.from("forge_analysis_logs").insert({
      issue_id: issueId,
      step: "analysis_error",
      content: err.message,
    });
    throw err;
  }

  // Persist analysis
  await supabase.from("forge_issues").update({
    complexity:        analysis.complexity,
    confidence:        analysis.confidence,
    scope_notes:       analysis.scope_notes,
    too_complex:       analysis.too_complex,
    too_complex_reason: analysis.reason,
    analysis:          analysis,
    status:            analysis.too_complex ? "skipped" : "in_progress",
  }).eq("id", issueId);

  await supabase.from("forge_analysis_logs").insert({
    issue_id: issueId,
    step: "analysis_complete",
    content: `Complexity: ${analysis.complexity} | Confidence: ${analysis.confidence}${analysis.too_complex ? ` | Skipped: ${analysis.reason}` : ""}`,
    metadata: analysis,
  });

  return analysis;
}
