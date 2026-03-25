import { createServiceClient } from "@/lib/supabase/server";
import { processMessage } from "./agent";

/**
 * Handle an incoming Telegram webhook update.
 * Called from app/api/kin/telegram/route.js
 */
export async function handleTelegramUpdate(update) {
  const message = update.message ?? update.edited_message;
  if (!message?.text) return;

  const chatId    = message.chat.id;
  const userId    = message.from.id;
  const text      = message.text.trim();
  const firstName = message.from.first_name ?? "Someone";

  // Only respond in group chats
  if (message.chat.type === "private") return;

  // Only respond if message mentions the bot or starts with /kin
  const lc = text.toLowerCase();
  const isAddressed =
    lc.includes("@") === false || // no @mention — respond to all in group
    lc.startsWith("/kin") ||
    lc.includes("kin,") ||
    lc.startsWith("kin ");

  // Find the family by Telegram chat ID
  const supabase = createServiceClient();
  const { data: family } = await supabase
    .from("kin_families")
    .select("id, name")
    .eq("telegram_chat_id", chatId)
    .single();

  if (!family) return; // Chat not registered

  // Map Telegram user to family member (best-effort)
  const { data: member } = await supabase
    .from("kin_members")
    .select("name")
    .eq("family_id", family.id)
    .eq("telegram_user_id", userId)
    .single();

  const senderName = member?.name ?? firstName;

  // Process through Kin agent
  const response = await processMessage({
    familyId:   family.id,
    senderName,
    message:    text,
  });

  if (response) {
    await sendTelegramMessage(chatId, response);
  }
}

/**
 * Send a message to a Telegram chat.
 */
export async function sendTelegramMessage(chatId, text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id:    chatId,
      text,
      parse_mode: "Markdown",
    }),
  });
}

/**
 * Set the Telegram webhook URL via Bot API.
 */
export async function setTelegramWebhook(webhookUrl) {
  const token  = process.env.TELEGRAM_BOT_TOKEN;
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const res    = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: webhookUrl, secret_token: secret }),
  });
  return res.json();
}
