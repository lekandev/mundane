import StatusBadge from "@/components/ui/StatusBadge";
import ConfidenceBadge from "./ConfidenceBadge";
import AnalysisLog from "./AnalysisLog";
import DiffViewer from "./DiffViewer";
import { formatDate } from "@/lib/utils";

export default function IssueDetail({ issue, logs }) {
  const solution = issue.solution;

  return (
    <div className="max-w-[860px] mx-auto space-y-6 p-6">
      {/* Header */}
      <div className="animate-fade-up stagger-1">
        <div className="flex items-start gap-3 mb-3">
          <span className="font-mono text-[13px] text-[var(--text-dim)] pt-1">#{issue.number}</span>
          <h1 className="text-[22px] font-semibold text-[var(--text-primary)] leading-snug flex-1">
            {issue.title}
          </h1>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge status={issue.status} />
          {issue.confidence && <ConfidenceBadge confidence={issue.confidence} />}
          {issue.complexity && (
            <span
              className="text-[11px] font-mono px-2 py-0.5 rounded-[4px]"
              style={{ background: "var(--surface-alt)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}
            >
              {issue.complexity}
            </span>
          )}
          <span className="text-[12px] text-[var(--text-dim)] ml-auto font-mono">
            {formatDate(issue.created_at)}
          </span>
        </div>
      </div>

      {/* Issue body */}
      {issue.body && (
        <div
          className="p-5 rounded-[8px] animate-fade-up stagger-2"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <p className="text-[13px] font-mono uppercase tracking-[0.08em] text-[var(--text-dim)] mb-3">
            Issue description
          </p>
          <p className="text-[14px] text-[var(--text-secondary)] leading-[1.65] whitespace-pre-wrap">
            {issue.body}
          </p>
        </div>
      )}

      {/* PR link */}
      {issue.pr_url && (
        <div
          className="p-4 rounded-[8px] flex items-center justify-between animate-fade-up stagger-2"
          style={{
            background: "color-mix(in srgb, var(--status-pr) 8%, transparent)",
            border: "1px solid color-mix(in srgb, var(--status-pr) 25%, transparent)",
          }}
        >
          <span className="text-[14px] font-medium" style={{ color: "var(--status-pr)" }}>
            Pull request #{issue.pr_number} opened
          </span>
          <a
            href={issue.pr_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[13px] font-mono"
            style={{ color: "var(--status-pr)", transition: "opacity 150ms var(--ease-out)" }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.7")}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
          >
            View on GitHub →
          </a>
        </div>
      )}

      {/* Solution explanation */}
      {solution?.explanation && (
        <div
          className="p-5 rounded-[8px] animate-fade-up stagger-3"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <p className="text-[13px] font-mono uppercase tracking-[0.08em] text-[var(--text-dim)] mb-3">
            What changed
          </p>
          <p className="text-[14px] text-[var(--text-secondary)] leading-[1.65]">
            {solution.explanation}
          </p>
          {solution.how_to_test && (
            <>
              <p className="text-[13px] font-mono uppercase tracking-[0.08em] text-[var(--text-dim)] mt-4 mb-2">
                How to test
              </p>
              <p className="text-[14px] text-[var(--text-secondary)] leading-[1.65]">
                {solution.how_to_test}
              </p>
            </>
          )}
        </div>
      )}

      {/* Diff viewer */}
      {solution?.changes?.length > 0 && (
        <div className="animate-fade-up stagger-3">
          <p className="text-[13px] font-mono uppercase tracking-[0.08em] text-[var(--text-dim)] mb-3">
            Changes ({solution.changes.length} file{solution.changes.length > 1 ? "s" : ""})
          </p>
          <DiffViewer changes={solution.changes} />
        </div>
      )}

      {/* Analysis log */}
      <div
        className="p-5 rounded-[8px] animate-fade-up stagger-4"
        style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
      >
        <p className="text-[13px] font-mono uppercase tracking-[0.08em] text-[var(--text-dim)] mb-4">
          Activity log
        </p>
        <AnalysisLog logs={logs} />
      </div>

      {/* Too complex reason */}
      {issue.too_complex && issue.too_complex_reason && (
        <div
          className="p-4 rounded-[8px] animate-fade-up stagger-4"
          style={{
            background: "color-mix(in srgb, var(--conf-low) 8%, transparent)",
            border: "1px solid color-mix(in srgb, var(--conf-low) 25%, transparent)",
          }}
        >
          <p className="text-[13px] font-medium mb-1" style={{ color: "var(--conf-low)" }}>
            Skipped — too complex for automatic resolution
          </p>
          <p className="text-[13px] text-[var(--text-secondary)]">{issue.too_complex_reason}</p>
        </div>
      )}
    </div>
  );
}
