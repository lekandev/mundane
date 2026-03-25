import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { verifyWebhook } from "@/lib/polar";

export async function POST(request) {
  const body      = await request.text();
  const signature = request.headers.get("x-polar-signature") ?? "";

  let event;
  try {
    event = verifyWebhook(body, signature);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const { type, data } = event;

  const workspaceId = data.metadata?.workspaceId;
  if (!workspaceId) return NextResponse.json({ ok: true });

  if (type === "subscription.created" || type === "subscription.updated") {
    const plan = data.product?.name?.toLowerCase().includes("team") ? "team" : "pro";
    await supabase
      .from("workspaces")
      .update({ plan, polar_subscription_id: data.id })
      .eq("id", workspaceId);
  }

  if (type === "subscription.canceled" || type === "subscription.revoked") {
    await supabase
      .from("workspaces")
      .update({ plan: "trial" })
      .eq("id", workspaceId);
  }

  return NextResponse.json({ ok: true });
}