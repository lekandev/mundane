import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { processMessage } from "@/lib/kin/agent";

/**
 * WhatsApp webhook via Twilio.
 * Twilio sends x-www-form-urlencoded POST to this endpoint.
 */
export async function POST(request) {
  // Twilio sends form-encoded data
  const formData = await request.formData();

  const from    = formData.get("From") ?? "";       // "whatsapp:+15551234567"
  const body    = formData.get("Body") ?? "";
  const groupId = formData.get("To")   ?? "";       // The Twilio WhatsApp number
  const name    = formData.get("ProfileName") ?? "Someone";

  if (!body.trim()) return twimlResponse("");

  // Strip "whatsapp:" prefix
  const senderNumber = from.replace("whatsapp:", "");

  const supabase = createServiceClient();

  // Find family by WhatsApp number
  const { data: family } = await supabase
    .from("kin_families")
    .select("id")
    .eq("platform", "whatsapp")
    .single();

  if (!family) return twimlResponse("");

  try {
    const reply = await processMessage({
      familyId:   family.id,
      senderName: name,
      message:    body,
    });

    return twimlResponse(reply);
  } catch (err) {
    console.error("[WhatsApp webhook] error:", err);
    return twimlResponse("Sorry, something went wrong. Please try again.");
  }
}

/** Twilio expects TwiML XML response to reply in the same chat */
function twimlResponse(message) {
  const xml = message
    ? `<?xml version="1.0" encoding="UTF-8"?><Response><Message>${escapeXml(message)}</Message></Response>`
    : `<?xml version="1.0" encoding="UTF-8"?><Response></Response>`;

  return new Response(xml, {
    headers: { "Content-Type": "text/xml" },
  });
}

function escapeXml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Twilio GET verification endpoint */
export async function GET() {
  return NextResponse.json({ ok: true });
}