import { NextResponse } from "next/server";
import { handleTelegramUpdate } from "@/lib/kin/telegram";

export async function POST(request) {
  // Verify webhook secret
  const secret = request.headers.get("x-telegram-bot-api-secret-token");
  if (secret !== process.env.TELEGRAM_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const update = await request.json();

  // Handle async — respond 200 immediately
  handleTelegramUpdate(update).catch((err) => {
    console.error("[Telegram webhook] error:", err);
  });

  return NextResponse.json({ ok: true });
}