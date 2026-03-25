import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createCheckout } from "@/lib/polar";

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { plan } = await request.json();
  if (!["pro", "team"].includes(plan)) {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  }

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", user.id)
    .single();

  if (!membership) {
    return NextResponse.json({ error: "No workspace" }, { status: 404 });
  }

  try {
    const url = await createCheckout({
      workspaceId: membership.workspace_id,
      plan,
      successUrl: `${process.env.NEXT_PUBLIC_APP_URL}/settings/billing?success=true`,
    });

    return NextResponse.json({ url });
  } catch (err) {
    console.error("[Billing checkout]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}