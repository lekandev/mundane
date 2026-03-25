import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const installationId = searchParams.get("installation_id");
  const setupAction    = searchParams.get("setup_action");

  if (!installationId) {
    return NextResponse.redirect(new URL("/forge?error=missing_installation", request.url));
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Get workspace
  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", user.id)
    .single();

  if (!membership) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Link all repos for this installation to the workspace
  const service = createServiceClient();
  await service
    .from("forge_repos")
    .update({ workspace_id: membership.workspace_id })
    .eq("installation_id", Number(installationId))
    .is("workspace_id", null);

  return NextResponse.redirect(new URL("/forge?connected=true", request.url));
}