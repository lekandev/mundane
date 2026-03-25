import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { processMessage } from "@/lib/kin/agent";

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { familyId, message } = await request.json();

  // Verify user has access to this family
  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", user.id)
    .single();

  const { data: family } = await supabase
    .from("kin_families")
    .select("id")
    .eq("id", familyId)
    .eq("workspace_id", membership.workspace_id)
    .single();

  if (!family) return NextResponse.json({ error: "Not found" }, { status: 404 });

  try {
    const reply = await processMessage({
      familyId,
      senderName: user.email?.split("@")[0] ?? "You",
      message,
    });
    return NextResponse.json({ reply });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}