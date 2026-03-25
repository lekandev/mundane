"use client";

import { useEffect, useRef } from "react";
import { formatRelative } from "@/lib/utils";

const STEP_ICONS = {
  analysis_started:    "◌",
  analysis_complete:   "◉",
  analysis_error:      "✕",
  solving_started:     "◌",
  solving_files_loaded:"▸",
  solution_generated:  "◉",
  solving_skipped:     "◦",
  solving_error:       "✕",
  branch_created:      "⊕",
  changes_committed:   "●",
  pr_opened:           "✓",
};

export default function AnalysisLog({ logs }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  if (!logs?.length) {
    return (
      <p className="text-[13px] font-mono text-[var(--text-dim)] py-4">
        No activity yet.
      </p>
    );
  }

  return (
    <div className="space-y-0">
      {logs.map((log, i) => {
        const isLast  = i === logs.length - 1;
        const isError = log.step.includes("error");
        const icon    = STEP_ICONS[log.step] ?? "·";

        return (
          <div
            key={log.id}
            className="flex gap-3 py-2"
            style={{
              borderBottom: !isLast ? "1px solid var(--border)" : "none",
              animation: `fadeUp 200ms var(--ease-out) both`,
              animationDelay: `${i * 30}ms`,
            }}
          >
            {/* Icon + vertical line */}
            <div className="flex flex-col items-center gap-1 pt-0.5">
              <span
                className="font-mono text-[12px] w-4 text-center flex-shrink-0"
                style={{ color: isError ? "var(--conf-low)" : "var(--accent)" }}
              >
                {icon}
              </span>
              {!isLast && (
                <div className="w-px flex-1 min-h-[8px]" style={{ background: "var(--border)" }} />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2 mb-0.5">
                <span
                  className="text-[11px] font-mono uppercase tracking-[0.06em]"
                  style={{ color: "var(--text-dim)" }}
                >
                  {log.step.replace(/_/g, " ")}
                </span>
                <span className="text-[11px] font-mono text-[var(--text-dim)] flex-shrink-0">
                  {formatRelative(log.created_at)}
                </span>
              </div>
              {log.content && (
                <p
                  className="text-[13px] leading-relaxed"
                  style={{ color: isError ? "var(--conf-low)" : "var(--text-secondary)" }}
                >
                  {log.content}
                </p>
              )}
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
