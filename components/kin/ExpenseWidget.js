"use client";

import { useState } from "react";
import { formatCurrency } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

export default function ExpenseWidget({ expenses, members }) {
  const [settling, setSettling] = useState(null);

  async function settle(expenseId) {
    setSettling(expenseId);
    await fetch("/api/kin/expenses/settle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expenseId }),
    });
    setSettling(null);
  }

  if (!expenses?.length) {
    return (
      <p className="text-[13px] text-[var(--text-dim)] py-2">
        No outstanding expenses. Ask Kin to log one.
      </p>
    );
  }

  // Calculate balances
  const balances = computeBalances(expenses, members);

  return (
    <div className="space-y-3">
      {/* Balance summary */}
      {balances.length > 0 && (
        <div className="space-y-1 pb-3" style={{ borderBottom: "1px solid var(--border)" }}>
          {balances.map((b, i) => (
            <p key={i} className="text-[13px] text-[var(--text-secondary)]">
              <span className="font-medium text-[var(--text-primary)]">{b.owes}</span>
              {" owes "}
              <span className="font-medium text-[var(--text-primary)]">{b.to}</span>
              {": "}
              <span style={{ color: "var(--conf-medium)" }}>{formatCurrency(b.amount)}</span>
            </p>
          ))}
        </div>
      )}

      {/* Expense list */}
      {expenses.map((exp, i) => (
        <div
          key={exp.id}
          className="flex items-center justify-between gap-2 animate-fade-up"
          style={{ animationDelay: `${i * 40}ms` }}
        >
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-[var(--text-primary)] truncate">
              {exp.description}
            </p>
            <p className="text-[11px] text-[var(--text-dim)]">
              paid by {exp.payer?.name ?? "unknown"}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-[14px] font-semibold" style={{ color: "var(--conf-medium)" }}>
              {formatCurrency(exp.amount, exp.currency)}
            </span>
            <button
              onClick={() => settle(exp.id)}
              disabled={settling === exp.id}
              className="text-[11px] font-mono px-2 py-0.5 rounded-[4px] cursor-pointer"
              style={{
                background: "transparent",
                border: "1px solid var(--border-bright)",
                color: "var(--text-secondary)",
                transition: "border-color 150ms var(--ease-out), color 150ms var(--ease-out)",
                opacity: settling === exp.id ? 0.5 : 1,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--kin-accent)";
                e.currentTarget.style.color       = "var(--kin-accent)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--border-bright)";
                e.currentTarget.style.color       = "var(--text-secondary)";
              }}
            >
              Settle
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function computeBalances(expenses, members) {
  const net = {};
  const name = (id) => members?.find((m) => m.id === id)?.name ?? id;

  for (const exp of expenses) {
    const payerId = exp.paid_by;
    const split   = exp.split_between ?? [];
    if (!split.length) continue;

    const share = exp.amount / split.length;
    for (const memberId of split) {
      if (memberId === payerId) continue;
      const key = `${memberId}→${payerId}`;
      net[key] = (net[key] ?? 0) + share;
    }
  }

  return Object.entries(net)
    .filter(([, amount]) => amount > 0.01)
    .map(([key, amount]) => {
      const [owesId, toId] = key.split("→");
      return { owes: name(owesId), to: name(toId), amount };
    });
}
