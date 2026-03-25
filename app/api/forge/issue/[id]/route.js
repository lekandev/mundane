import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request, { params }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", user.id)
    .single();

  const { data: issue } = await supabase
    .from("forge_issues")
    .select(`*, repos:forge_repos(full_name)`)
    .eq("id", params.id)
    .eq("workspace_id", membership.workspace_id)
    .single();

  if (!issue) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { data: logs } = await supabase
    .from("forge_analysis_logs")
    .select("*")
    .eq("issue_id", issue.id)
    .order("created_at", { ascending: true });

  return NextResponse.json({ issue, logs });
}