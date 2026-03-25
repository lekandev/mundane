"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ListWidget({ lists, familyId }) {
  const [expanded, setExpanded] = useState(null);
  const [newItem, setNewItem]   = useState("");
  const [adding, setAdding]     = useState(false);

  async function addItem(listId) {
    if (!newItem.trim()) return;
    setAdding(true);
    const supabase = createClient();
    await supabase.from("kin_list_items").insert({ list_id: listId, content: newItem.trim() });
    setNewItem("");
    setAdding(false);
  }

  async function toggleItem(itemId, checked) {
    const supabase = createClient();
    await supabase.from("kin_list_items").update({ checked: !checked }).eq("id", itemId);
  }

  if (!lists?.length) {
    return (
      <p className="text-[13px] text-[var(--text-dim)] py-2">
        No lists yet. Ask Kin to create one.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {lists.map((list) => {
        const isOpen     = expanded === list.id;
        const unchecked  = list.items?.filter((i) => !i.checked) ?? [];
        const checkedCnt = list.items?.filter((i) => i.checked).length ?? 0;

        return (
          <div key={list.id}>
            <button
              onClick={() => setExpanded(isOpen ? null : list.id)}
              className="w-full flex items-center justify-between py-2 text-left cursor-pointer"
              style={{
                borderBottom: "1px solid var(--border)",
                transition: "opacity 150ms var(--ease-out)",
              }}
            >
              <span className="text-[14px] font-medium text-[var(--text-primary)]">{list.name}</span>
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-mono text-[var(--text-dim)]">
                  {unchecked.length} item{unchecked.length !== 1 ? "s" : ""}
                </span>
                <svg
                  width="12" height="12" viewBox="0 0 12 12" fill="none"
                  style={{
                    transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 200ms var(--ease-out)",
                    color: "var(--text-dim)",
                  }}
                >
                  <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </button>

            {isOpen && (
              <div
                className="pt-2 pb-3"
                style={{
                  animation: "fadeUp 180ms var(--ease-out) both",
                }}
              >
                {unchecked.map((item) => (
                  <label
                    key={item.id}
                    className="flex items-center gap-2 py-1 cursor-pointer group"
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => toggleItem(item.id, item.checked)}
                      className="accent-[var(--kin-accent)]"
                    />
                    <span className="text-[13px] text-[var(--text-secondary)]">{item.content}</span>
                  </label>
                ))}

                {checkedCnt > 0 && (
                  <p className="text-[11px] text-[var(--text-dim)] mt-1">
                    {checkedCnt} checked off
                  </p>
                )}

                {/* Add item */}
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="text"
                    value={newItem}
                    onChange={(e) => setNewItem(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addItem(list.id)}
                    placeholder="Add item…"
                    className="flex-1 px-2 py-1 rounded-[4px] text-[12px]"
                    style={{
                      background: "var(--bg)",
                      border: "1px solid var(--border)",
                      outline: "none",
                      color: "var(--text-primary)",
                      transition: "border-color 150ms var(--ease-out)",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "var(--kin-accent)")}
                    onBlur={(e)  => (e.target.style.borderColor = "var(--border)")}
                  />
                  <button
                    onClick={() => addItem(list.id)}
                    disabled={adding}
                    className="text-[12px] font-medium px-2 py-1 rounded-[4px]"
                    style={{
                      background: "var(--kin-accent)",
                      color: "#fff",
                      border: "none",
                      cursor: "pointer",
                      opacity: adding ? 0.6 : 1,
                      transition: "opacity 150ms var(--ease-out)",
                    }}
                  >
                    Add
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
