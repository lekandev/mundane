import { createClient } from "@/lib/supabase/server";
import Header from "@/components/layout/Header";
import ExpenseWidget from "@/components/kin/ExpenseWidget";
import Link from "next/link";

export const metadata = { title: "Expenses — Kin" };

export default async function KinExpensesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", user.id)
    .single();

  const { data: family } = await supabase
    .from("kin_families")
    .select("id, kin_members(id, name)")
    .eq("workspace_id", membership.workspace_id)
    .single();

  const { data: expenses } = await supabase
    .from("kin_expenses")
    .select("*, payer:kin_members!paid_by(name)")
    .eq("family_id", family?.id)
    .eq("settled", false)
    .order("created_at", { ascending: false });

  const { data: settled } = await supabase
    .from("kin_expenses")
    .select("*, payer:kin_members!paid_by(name)")
    .eq("family_id", family?.id)
    .eq("settled", true)
    .order("settled_at", { ascending: false })
    .limit(10);

  return (
    <>
      <Header
        title={
          <span className="flex items-center gap-2">
            <Link href="/kin" className="text-[var(--text-secondary)] transition-color hover-text-primary"
              style={{ transition: "color 150ms var(--ease-out)" }}
            >
              Kin
            </Link>
            <span className="text-[var(--text-dim)]">/</span>
            <span>Expenses</span>
          </span>
        }
      />

      <main className="flex-1 p-6">
        <div className="max-w-[640px] mx-auto space-y-5">
          <div
            className="p-6 rounded-[8px]"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)] mb-5">Outstanding</h2>
            <ExpenseWidget expenses={expenses ?? []} members={family?.kin_members} />
          </div>

          {settled?.length > 0 && (
            <div
              className="p-6 rounded-[8px]"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)] mb-5">
                Recently settled
              </h2>
              <div className="space-y-2">
                {settled.map((exp) => (
                  <div key={exp.id} className="flex items-center justify-between text-[13px]">
                    <span className="text-[var(--text-secondary)] line-through">{exp.description}</span>
                    <span className="font-mono text-[var(--text-dim)]">
                      ${exp.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}