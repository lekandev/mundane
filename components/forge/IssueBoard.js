"use client";

import { useState } from "react";
import IssueCard from "./IssueCard";

const ALL_STATUSES = ["queued", "analyzing", "in_progress", "pr_open", "merged", "skipped", "rejected"];

const FILTERS = [
  { label: "All",         value: "all" },
  { label: "Active",      value: "active" },
  { label: "PR open",     value: "pr_open" },
  { label: "Merged",      value: "merged" },
  { label: "Skipped",     value: "skipped" },
];

export default function IssueBoard({ issues }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = issues.filter((issue) => {
    const matchesSearch = !search ||
      issue.title.toLowerCase().includes(search.toLowerCase()) ||
      String(issue.number).includes(search);

    const matchesFilter =
      filter === "all"    ? true :
      filter === "active" ? ["queued","analyzing","in_progress"].includes(issue.status) :
      issue.status === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        {/* Filter tabs */}
        <div
          className="flex items-center gap-0.5 p-0.5 rounded-[7px]"
          style={{ background: "var(--surface-alt)", border: "1px solid var(--border)" }}
        >
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className="px-3 py-1.5 rounded-[5px] text-[13px] font-medium cursor-pointer"
              style={{
                background:  filter === f.value ? "var(--surface)" : "transparent",
                color:       filter === f.value ? "var(--text-primary)" : "var(--text-secondary)",
                border:      filter === f.value ? "1px solid var(--border)" : "1px solid transparent",
                boxShadow:   filter === f.value ? "0 1px 2px rgba(0,0,0,0.06)" : "none",
                transition:  "background-color 150ms var(--ease-out), color 150ms var(--ease-out)",
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search issues…"
          className="px-3 py-1.5 rounded-[6px] text-[13px] ml-auto"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            outline: "none",
            color: "var(--text-primary)",
            width: 220,
            transition: "border-color 150ms var(--ease-out)",
          }}
          onFocus={(e) => (e.target.style.borderColor = "var(--text-primary)")}
          onBlur={(e)  => (e.target.style.borderColor = "var(--border)")}
        />
      </div>

      {/* Issue list */}
      {filtered.length ? (
        <div className="space-y-2">
          {filtered.map((issue, i) => (
            <IssueCard key={issue.id} issue={issue} index={i} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-[14px] text-[var(--text-secondary)]">
            {search ? "No issues match your search." : "No issues here yet."}
          </p>
        </div>
      )}
    </div>
  );
}
