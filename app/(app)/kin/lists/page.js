import { createClient } from "@/lib/supabase/server";
import Header from "@/components/layout/Header";
import ListWidget from "@/components/kin/ListWidget";
import Link from "next/link";

export const metadata = { title: "Lists — Kin" };

export default async function KinListsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", user.id)
    .single();

  const { data: family } = await supabase
    .from("kin_families")
    .select("id")
    .eq("workspace_id", membership.workspace_id)
    .single();

  const { data: lists } = await supabase
    .from("kin_lists")
    .select("id, name, kin_list_items(id, content, checked)")
    .eq("family_id", family?.id)
    .order("created_at");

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
            <span>Lists</span>
          </span>
        }
      />

      <main className="flex-1 p-6">
        <div className="max-w-[640px] mx-auto">
          <div
            className="p-6 rounded-[8px]"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)] mb-5">All lists</h2>
            <ListWidget lists={lists ?? []} familyId={family?.id} />
          </div>
        </div>
      </main>
    </>
  );
}