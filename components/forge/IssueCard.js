import Link from "next/link";
import StatusBadge from "@/components/ui/StatusBadge";
import ConfidenceBadge from "./ConfidenceBadge";
import { formatRelative } from "@/lib/utils";

export default function IssueCard({ issue, index = 0 }) {
  return (
    <Link
      href={`/forge/issue/${issue.id}`}
      className="block"
      style={{ textDecoration: "none" }}
    >
      <div
        className="p-4 rounded-[8px] animate-fade-up"
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          transition: "border-color 150ms var(--ease-out)",
          animationDelay: `${index * 40}ms`,
        }}
        onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--border-bright)")}
        onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
      >
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[12px] font-mono text-[var(--text-dim)] flex-shrink-0">
              #{issue.number}
            </span>
            <span className="text-[14px] font-medium text-[var(--text-primary)] truncate">
              {issue.title}
            </span>
          </div>
          <StatusBadge status={issue.status} className="flex-shrink-0" />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[12px] font-mono text-[var(--text-dim)]">
            {issue.repos?.full_name}
          </span>

          {issue.complexity && (
            <span
              className="text-[11px] font-mono px-1.5 py-0.5 rounded-[3px]"
              style={{
                background: "var(--surface-alt)",
                color: "var(--text-secondary)",
              }}
            >
              {issue.complexity}
            </span>
          )}

          {issue.confidence && (
            <ConfidenceBadge confidence={issue.confidence} />
          )}

          <span className="text-[12px] text-[var(--text-dim)] ml-auto">
            {formatRelative(issue.created_at)}
          </span>
        </div>

        {issue.pr_url && (
          <div className="mt-2 pt-2" style={{ borderTop: "1px solid var(--border)" }}>
            <a
              href={issue.pr_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-[12px] font-mono text-[var(--status-pr)]"
              style={{ transition: "opacity 150ms var(--ease-out)" }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.7")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              PR #{issue.pr_number} →
            </a>
          </div>
        )}
      </div>
    </Link>
  );
}
