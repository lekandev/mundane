import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { expenseId } = await request.json();
  if (!expenseId) return NextResponse.json({ error: "Missing expenseId" }, { status: 400 });

  // Verify workspace access
  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", user.id)
    .single();

  // Check expense belongs to user's workspace via family
  const { data: expense } = await supabase
    .from("kin_expenses")
    .select("id, family:kin_families(workspace_id)")
    .eq("id", expenseId)
    .single();

  if (!expense || expense.family?.workspace_id !== membership?.workspace_id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await supabase
    .from("kin_expenses")
    .update({ settled: true, settled_at: new Date().toISOString() })
    .eq("id", expenseId);

  return NextResponse.json({ ok: true });
}