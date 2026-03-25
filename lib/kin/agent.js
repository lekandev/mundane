import Groq from "groq";
import { createServiceClient } from "@/lib/supabase/server";
import { kinSystemPrompt } from "./prompts";
import { loadMemories, extractAndSaveMemories } from "./memory";
import { TOOL_MAP } from "./tools";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const MODEL = "llama-3.3-70b-versatile";

// Groq tool definitions
const KIN_TOOLS = [
  { type: "function", function: { name: "add_to_list",          description: "Add an item to a named list",                  parameters: { type: "object", properties: { list_name: { type: "string" }, item: { type: "string" } }, required: ["list_name","item"] } } },
  { type: "function", function: { name: "get_list",             description: "Get all items in a named list",                 parameters: { type: "object", properties: { list_name: { type: "string" } }, required: ["list_name"] } } },
  { type: "function", function: { name: "check_off_item",       description: "Mark a list item as done",                     parameters: { type: "object", properties: { list_name: { type: "string" }, item: { type: "string" } }, required: ["list_name","item"] } } },
  { type: "function", function: { name: "get_calendar_events",  description: "Get upcoming calendar events",                 parameters: { type: "object", properties: { days_ahead: { type: "number" } } } } },
  { type: "function", function: { name: "create_calendar_event",description: "Add an event to the family calendar",          parameters: { type: "object", properties: { title: { type: "string" }, date: { type: "string" }, time: { type: "string" }, member: { type: "string" } }, required: ["title","date"] } } },
  { type: "function", function: { name: "log_expense",          description: "Log a shared expense",                         parameters: { type: "object", properties: { description: { type: "string" }, amount: { type: "number" }, currency: { type: "string" }, paid_by: { type: "string" }, split_between: { type: "array", items: { type: "string" } } }, required: ["description","amount","paid_by","split_between"] } } },
  { type: "function", function: { name: "get_expenses",         description: "Get outstanding or settled expenses",          parameters: { type: "object", properties: { settled: { type: "boolean" } } } } },
  { type: "function", function: { name: "settle_expense",       description: "Mark an expense as settled",                   parameters: { type: "object", properties: { expense_id: { type: "string" } }, required: ["expense_id"] } } },
  { type: "function", function: { name: "save_memory",          description: "Remember a long-term fact about the family",   parameters: { type: "object", properties: { fact: { type: "string" }, category: { type: "string" } }, required: ["fact"] } } },
  { type: "function", function: { name: "send_reminder",        description: "Schedule a reminder message",                  parameters: { type: "object", properties: { message: { type: "string" }, time: { type: "string" } }, required: ["message","time"] } } },
];

/**
 * Process an incoming message through the Kin agent.
 * Returns the response string.
 */
export async function processMessage({ familyId, senderName, message }) {
  const supabase = createServiceClient();

  // Load family context
  const { data: family } = await supabase
    .from("kin_families")
    .select("name, platform, kin_members(id, name, telegram_user_id)")
    .eq("id", familyId)
    .single();

  if (!family) throw new Error("Family not found");

  const memories = await loadMemories(familyId);

  const systemPrompt = kinSystemPrompt({
    familyName: family.name,
    platform:   family.platform ?? "Telegram",
    members:    family.kin_members ?? [],
    memories,
  });

  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user",   content: `${senderName}: ${message}` },
  ];

  // Agentic loop — run until no more tool calls
  let response = "";
  let iterations = 0;

  while (iterations < 5) {
    iterations++;

    const completion = await groq.chat.completions.create({
      model:       MODEL,
      messages,
      tools:       KIN_TOOLS,
      tool_choice: "auto",
      temperature: 0.5,
      max_tokens:  1024,
    });

    const choice = completion.choices[0];
    const assistantMsg = choice.message;

    if (assistantMsg.tool_calls?.length) {
      messages.push(assistantMsg);

      // Execute each tool call
      for (const tc of assistantMsg.tool_calls) {
        const fn   = tc.function.name;
        const args = JSON.parse(tc.function.arguments);
        const impl = TOOL_MAP[fn];

        let result = "Tool not found.";
        if (impl) {
          try {
            result = await impl(args, familyId);
          } catch (err) {
            result = `Error: ${err.message}`;
          }
        }

        messages.push({
          role:         "tool",
          tool_call_id: tc.id,
          content:      result,
        });
      }
      // Continue loop to get final text response
      continue;
    }

    response = assistantMsg.content ?? "";
    break;
  }

  // Persist the message + response
  await supabase.from("kin_messages").insert({
    family_id:   familyId,
    sender_name: senderName,
    message,
    response,
    platform:    family.platform ?? "telegram",
  });

  // Fire-and-forget memory extraction
  extractAndSaveMemories(familyId, message, response).catch(() => {});

  return response;
}
