"use client";

import { useState } from "react";

export default function DiffViewer({ changes }) {
  const [activeFile, setActiveFile] = useState(0);

  if (!changes?.length) return null;

  const current = changes[activeFile];

  return (
    <div
      className="rounded-[8px] overflow-hidden"
      style={{ border: "1px solid var(--border)" }}
    >
      {/* File tabs */}
      {changes.length > 1 && (
        <div
          className="flex overflow-x-auto"
          style={{ borderBottom: "1px solid var(--border)", background: "var(--surface-alt)" }}
        >
          {changes.map((c, i) => (
            <button
              key={c.path}
              onClick={() => setActiveFile(i)}
              className="px-4 py-2.5 text-[12px] font-mono whitespace-nowrap flex-shrink-0"
              style={{
                color: i === activeFile ? "var(--text-primary)" : "var(--text-secondary)",
                borderBottom: i === activeFile ? "2px solid var(--accent)" : "2px solid transparent",
                background: "transparent",
                border: "none",
                borderBottom: i === activeFile ? "2px solid var(--accent)" : "2px solid transparent",
                cursor: "pointer",
                transition: "color 150ms var(--ease-out)",
              }}
            >
              {c.path.split("/").pop()}
            </button>
          ))}
        </div>
      )}

      {/* File path */}
      <div
        className="px-4 py-2 flex items-center justify-between"
        style={{ background: "var(--surface-alt)", borderBottom: "1px solid var(--border)" }}
      >
        <span className="text-[12px] font-mono text-[var(--text-secondary)]">{current.path}</span>
        {current.reason && (
          <span className="text-[12px] text-[var(--text-secondary)] italic">{current.reason}</span>
        )}
      </div>

      {/* Diff */}
      <div
        className="overflow-x-auto text-[13px] font-mono leading-[1.7]"
        style={{ background: "var(--surface)" }}
      >
        <DiffLines original={current.original} updated={current.updated} />
      </div>
    </div>
  );
}

function DiffLines({ original, updated }) {
  const origLines    = (original || "").split("\n");
  const updatedLines = (updated  || "").split("\n");

  // Simple unified diff — highlight removed / added lines
  const maxLen = Math.max(origLines.length, updatedLines.length);

  return (
    <table className="w-full border-collapse">
      <tbody>
        {/* Removed lines */}
        {origLines.map((line, i) => {
          const isRemoved = line !== updatedLines[i];
          return (
            <tr key={`rm-${i}`} style={{ background: isRemoved ? "rgba(192,57,43,0.06)" : "transparent" }}>
              <td className="pl-3 pr-2 py-0 text-[11px] text-[var(--text-dim)] select-none w-8 text-right">
                {i + 1}
              </td>
              <td className="pl-1 pr-4 py-0 text-[11px] w-4 select-none" style={{ color: "var(--conf-low)" }}>
                {isRemoved ? "−" : " "}
              </td>
              <td className="pr-4" style={{ color: isRemoved ? "var(--conf-low)" : "var(--text-primary)" }}>
                <pre className="whitespace-pre-wrap break-all">{line}</pre>
              </td>
            </tr>
          );
        })}

        {/* Added lines */}
        {updatedLines.map((line, i) => {
          const isAdded = line !== origLines[i];
          if (!isAdded) return null;
          return (
            <tr key={`add-${i}`} style={{ background: "rgba(45,106,79,0.06)" }}>
              <td className="pl-3 pr-2 py-0 text-[11px] text-[var(--text-dim)] select-none w-8 text-right">
                {i + 1}
              </td>
              <td className="pl-1 pr-4 py-0 text-[11px] w-4 select-none" style={{ color: "var(--conf-high)" }}>
                +
              </td>
              <td className="pr-4" style={{ color: "var(--conf-high)" }}>
                <pre className="whitespace-pre-wrap break-all">{line}</pre>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
