import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { familyId, enabled, time } = await request.json();

  // Verify access
  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", user.id)
    .single();

  const { data: family } = await supabase
    .from("kin_families")
    .select("id")
    .eq("id", familyId)
    .eq("workspace_id", membership?.workspace_id)
    .single();

  if (!family) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await supabase
    .from("kin_families")
    .update({ briefing_enabled: enabled, briefing_time: time })
    .eq("id", familyId);

  return NextResponse.json({ ok: true });
}