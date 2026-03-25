import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { complete } from "@/lib/ai";
import { briefingPrompt } from "@/lib/kin/prompts";
import { sendTelegramMessage } from "@/lib/kin/telegram";

export async function GET(request) {
  // Verify cron secret (Vercel sets Authorization header)
  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const now      = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  // Get families with briefing enabled at this time (±30min window)
  const { data: families } = await supabase
    .from("kin_families")
    .select("id, name, telegram_chat_id, briefing_time, kin_members(id, name)")
    .eq("briefing_enabled", true)
    .not("telegram_chat_id", "is", null);

  if (!families?.length) return NextResponse.json({ sent: 0 });

  let sent = 0;

  for (const family of families) {
    const briefingHour = parseInt(family.briefing_time?.slice(0, 2) ?? "7");
    if (now.getHours() !== briefingHour) continue;

    try {
      const today  = new Date().toISOString().split("T")[0];
      const tmrw   = new Date(Date.now() + 86400000).toISOString().split("T")[0];

      const [{ data: events }, { data: expenses }, { data: lists }] = await Promise.all([
        supabase
          .from("kin_calendar_events")
          .select("*, member:kin_members(name)")
          .eq("family_id", family.id)
          .eq("event_date", today),
        supabase
          .from("kin_expenses")
          .select("*, payer:kin_members!paid_by(name)")
          .eq("family_id", family.id)
          .eq("settled", false),
        supabase
          .from("kin_lists")
          .select("name, kin_list_items(id)")
          .eq("family_id", family.id),
      ]);

      const prompt = briefingPrompt({
        familyName:   family.name,
        members:      family.kin_members,
        todayEvents:  (events ?? []).map((e) => ({ ...e, member_name: e.member?.name })),
        expenses:     (expenses ?? []).map((e) => ({ ...e, paid_by_name: e.payer?.name })),
        lists:        (lists ?? []).map((l) => ({ name: l.name, item_count: l.kin_list_items?.length ?? 0 })),
        memories:     [],
      });

      const briefing = await complete("You are Kin, a warm family assistant.", prompt, { temperature: 0.7, maxTokens: 300 });

      if (family.telegram_chat_id) {
        await sendTelegramMessage(family.telegram_chat_id, `🌅 *Good morning!*\n\n${briefing}`);
        sent++;
      }
    } catch (err) {
      console.error(`[Briefing] error for family ${family.id}:`, err.message);
    }
  }

  return NextResponse.json({ sent });
}

// Also expose POST for manual trigger
export const POST = GET;